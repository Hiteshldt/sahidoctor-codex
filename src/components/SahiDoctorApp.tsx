'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGES, type AnalysisResult, type Booking, type Doctor, type HealthInfo, type Language, type Specialist } from '@/types';
import { detectRedFlags, emergencyMessage } from '@/lib/redFlagDetector';
import { SPEECH_LANG, speakText, t } from '@/lib/i18n';
import { META } from '@/lib/languages';
import { useSpeechSynthesis, voiceQuality } from '@/hooks/useSpeechSynthesis';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { useConversation } from '@/hooks/useConversation';
import { QUICK, quickLabel } from '@/lib/quickProblems';
import { useAnalyze } from '@/hooks/useAnalyze';
import HomeScreen from './HomeScreen';
import EmergencyScreen from './EmergencyScreen';
import ResultScreen from './ResultScreen';
import OPDBrief from './OPDBrief';
import ConversationPanel from './ConversationPanel';
import { DemoSheet, LanguageSheet, SettingsSheet } from './Sheets';
import DoctorsScreen, { DEFAULT_DOCTOR_FILTERS, type DoctorFilters } from './DoctorsScreen';
import DesktopHeader from './DesktopHeader';
import DoctorProfile from './DoctorProfile';
import CheckoutScreen from './CheckoutScreen';
import BookingSuccess from './BookingSuccess';
import BookingsScreen from './BookingsScreen';
import ProfileScreen from './ProfileScreen';
import LoginSheet from './LoginSheet';
import TabBar, { type Tab } from './TabBar';
import VoiceDock from './VoiceDock';
import { useAccount } from '@/hooks/useAccount';
import { useAdminSync } from '@/hooks/useAdminSync';
import Logo from './Logo';
import { normaliseSpecialist } from '@/lib/specialties';
import { Icon, IconButton, LayoutContext, TopBar, SosButton } from './ui';
import SiteFooter from './SiteFooter';

type Screen = 'home' | 'result' | 'brief' | 'emergency' | 'doctors' | 'bookings' | 'profile' | 'doctor' | 'checkout' | 'success';
const TAB_SCREENS: Screen[] = ['home', 'doctors', 'bookings', 'profile'];
type Message = { text: string; tone: 'info' | 'warn' | 'error' } | null;
type SheetName = 'lang' | 'demo' | 'settings' | null;

interface EmergencyState {
  text: string;
  speak: string;
  reasonEn?: string;
  mentalHealth: boolean;
}

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
}

export default function SahiDoctorApp() {
  const [lang, setLang] = useState<Language>('english');
  const [screen, setScreen] = useState<Screen>('home');
  const [sheet, setSheet] = useState<SheetName>(null);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [emergency, setEmergency] = useState<EmergencyState | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  /** Home's own talk button is on screen → the desktop dock stays out of the way. */
  const [heroInView, setHeroInView] = useState(true);
  const [installEvt, setInstallEvt] = useState<InstallPrompt | null>(null);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [doctorBack, setDoctorBack] = useState<Screen>('doctors');
  const [slot, setSlot] = useState<{ date: string; time: string } | null>(null);
  const [lastBooking, setLastBooking] = useState<Booking | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const afterLogin = useRef<(() => void) | null>(null);
  const account = useAccount();
  const adminVersion = useAdminSync();
  const [doctorsBack, setDoctorsBack] = useState<Screen>('home');
  const [doctorFilters, setDoctorFilters] = useState<DoctorFilters>(DEFAULT_DOCTOR_FILTERS);

  const tts = useSpeechSynthesis(health?.tts === 'sarvam');
  const voice = useVoiceInput(!!health?.stt);
  const { analyze } = useAnalyze();

  // ── boot: saved language, engine health, PWA ──────────────────
  useEffect(() => {
    const saved = localStorage.getItem('sd-lang') as Language | null;
    if (saved && (LANGUAGES as readonly string[]).includes(saved)) setLang(saved);
    fetch('/api/health')
      .then((r) => r.json())
      .then((h: HealthInfo) => setHealth(h))
      .catch(() => setHealth({ llm: null, stt: null, tts: null }));
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvt(e as InstallPrompt);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  useEffect(() => {
    document.documentElement.lang = META[lang].tts.slice(0, 2);
  }, [lang]);

  const say = useCallback((text: string, l: Language = lang) => tts.speak(text, SPEECH_LANG[l]), [lang, tts]);

  const changeLang = (l: Language) => {
    setLang(l);
    if (l === 'english') setDoctorFilters((filters) => filters.myLang ? { ...filters, myLang: false } : filters);
    localStorage.setItem('sd-lang', l);
    setSheet(null);
    setMessage(null);
    if (chatOpen) return; // never talk over the conversation (the mic may be open)
    tts.speak(`${speakText('hello', l).replace(/[^\p{L}\p{M}\s]/gu, '')} ${speakText('headline', l)}`, SPEECH_LANG[l]);
  };

  const reset = () => {
    tts.stop();
    voice.cancel();
    setScreen('home');
    setResult(null);
    setEmergency(null);
    setMessage(null);
  };

  // ── emergency ─────────────────────────────────────────────────
  const showEmergency = useCallback(
    (text: string | null) => {
      const check = text ? detectRedFlags(text) : { is_emergency: true, category: null, matched: [] };
      const msg = emergencyMessage(check.is_emergency ? check : { is_emergency: true, category: null, matched: [] }, lang);
      setEmergency({ text: msg.text, speak: msg.speak, reasonEn: text ? msg.reason_en : undefined, mentalHealth: check.category === 'mental_health' });
      setScreen('emergency');
      say(msg.speak);
    },
    [lang, say],
  );

  // ── conversation: talk to SahiDoctor (hands-free, language follows the patient) ──
  const persistLang = useCallback((l: Language) => {
    setLang(l);
    localStorage.setItem('sd-lang', l);
  }, []);

  const conv = useConversation({
    lang,
    setLang: persistLang,
    analyze,
    tts,
    voice,
    onEmergency: (text) => {
      setChatOpen(false);
      showEmergency(text);
    },
    onResult: (r) => setResult(r),
  });

  /** Open a fresh conversation: hands-free from a mic button, or seeded with a typed / demo / quick-problem message. */
  const openChat = (opts: { listen?: boolean; text?: string } = {}) => {
    tts.stop();
    tts.unlock();
    setSheet(null);
    setMessage(null);
    setChatOpen(true);
    conv.start({ text: opts.text, listen: opts.listen && !!voice.mode });
  };
  const closeChat = () => {
    conv.end();
    setChatOpen(false);
  };
  const leaveChatTo = (r: AnalysisResult, to: 'result' | 'brief') => {
    setResult(r);
    closeChat();
    setScreen(to);
  };
  const runDemo = (text: string) => openChat({ text });

  const install = async () => {
    await installEvt?.prompt();
    setInstallEvt(null);
  };

  /** Booking needs an account; talking and browsing work logged out. */
  const requireLogin = (fn: () => void) => {
    if (account.user) return fn();
    afterLogin.current = fn;
    setLoginOpen(true);
  };

  const openDoctor = (d: Doctor) => {
    setDoctor(d);
    setDoctorBack(screen);
    setScreen('doctor');
  };

  const openDoctors = (from: Screen, cat: Specialist | 'all', q = '') => {
    setDoctorsBack(from);
    setDoctorFilters({ ...DEFAULT_DOCTOR_FILTERS, cat, q });
    setScreen('doctors');
  };

  const goTab = (tab: Tab) => {
    tts.stop();
    setMessage(null);
    if (tab === 'doctors' && screen !== 'doctors') return openDoctors('home', 'all');
    setScreen(tab);
  };

  const bookedKeys = account.allBookings.filter((b) => b.status !== 'cancelled').map((b) => `${b.doctorId}|${b.date}|${b.time}`);
  const reasonText = result ? (result.symptoms_local?.length ? result.symptoms_local : result.symptoms).join(', ') : undefined;

  // ── chrome ────────────────────────────────────────────────────
  const langChip = (
    <button
      onClick={() => setSheet('lang')}
      className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-line bg-white pl-2.5 pr-2 text-[13px] font-semibold active:scale-95"
      aria-label="Change language"
    >
      <Icon name="globe" className="hidden h-4 w-4 text-brand min-[350px]:block" />
      <span className="max-w-[72px] truncate">{META[lang].native}</span>
      <Icon name="down" className="h-4 w-4 text-muted" />
    </button>
  );
  const back = (to: Screen) => <IconButton icon="back" label="Back" onClick={() => (to === 'home' ? reset() : setScreen(to))} />;
  const logo = (
    <div className="flex items-center gap-2">
      <Logo size={34} />
      <span className="text-[18px] font-bold tracking-tight">
        Sahi<span className="text-brand">Doctor</span>
      </span>
    </div>
  );
  // mobile top bar: logo on tab screens, back arrow inside a flow. Desktop shows the web header + a back row.
  const bar: Partial<Record<Screen, { back?: Screen; title?: string }>> = {
    home: {},
    result: { back: 'home' },
    brief: { back: 'result', title: t('brief', lang) },
    doctors: doctorsBack === 'home' ? {} : { back: doctorsBack },
    bookings: {},
    profile: {},
    doctor: { back: doctorBack },
    checkout: { back: 'doctor', title: t('checkout', lang) },
    success: {},
  };
  const top = bar[screen];
  const immersive = screen === 'emergency';
  const showNavigation = TAB_SCREENS.includes(screen);
  const upcomingBadge = account.bookings.filter((b) => b.status === 'confirmed' && b.date >= new Date().toISOString().slice(0, 10)).length || undefined;
  /** Content width per screen on desktop: browse pages go wide, step-by-step flows stay a readable column. */
  const width = TAB_SCREENS.includes(screen) || screen === 'doctor' ? 'max-w-6xl' : 'max-w-2xl';
  const footer = (
    <SiteFooter
      lang={lang}
      onTab={goTab}
      onTalk={() => openChat({ listen: true })}
      onSpecialty={(s) => openDoctors('home', s)}
      onEmergency={() => showEmergency(null)}
      onLanguage={changeLang}
    />
  );

  return (
    <div className="fixed inset-0 bg-white">
      <div className="relative mx-auto flex h-dvh w-full flex-col overflow-hidden">
        <div className={immersive ? 'hidden' : 'contents'}>
          <DesktopHeader
            lang={lang}
            active={TAB_SCREENS.includes(screen) ? (screen as Tab) : screen === 'doctor' ? 'doctors' : null}
            user={account.user}
            badge={upcomingBadge}
            searchQuery={doctorFilters.q}
            onTab={goTab}
            onLang={() => setSheet('lang')}
            onLogin={() => setLoginOpen(true)}
            onSearch={(q) => openDoctors('home', 'all', q)}
            onEmergency={() => showEmergency(null)}
          />
        </div>
        {top && (
          <div className="lg:hidden">
            <TopBar left={top.back ? back(top.back) : logo} title={top.title} right={<>{!top.back && <SosButton onClick={() => showEmergency(null)} />}{langChip}</>} />
          </div>
        )}
        {top?.back && (
          <div className={`app-gutter mx-auto hidden w-full ${width} shrink-0 items-center gap-2 pt-4 lg:flex`}>
            <button onClick={() => (top.back === 'home' ? reset() : setScreen(top.back!))} className="-ml-1.5 inline-flex h-9 items-center gap-1 rounded-lg px-1.5 text-[14px] font-semibold text-muted hover:bg-canvas hover:text-ink">
              <Icon name="back" className="h-4 w-4" /> Back
            </button>
            {top.title && <><span className="text-line">/</span><h1 className="text-[14px] font-semibold text-ink">{top.title}</h1></>}
          </div>
        )}

        <LayoutContext.Provider value={{ width, footer: showNavigation ? footer : null }}>
        <main key={screen} className="screen-in flex min-h-0 w-full flex-1 flex-col">
          {screen === 'home' && (
            <HomeScreen
              lang={lang}
              message={message}
              canInstall={!!installEvt}
              bookings={account.bookings}
              onTalk={() => openChat({ listen: true })}
              onHeroInView={setHeroInView}
              onDemo={() => setSheet('demo')}
              onQuick={(phrase) => openChat({ text: phrase })}
              onSpecialty={(cat) => openDoctors('home', cat)}
              onEmergency={() => showEmergency(null)}
              onInstall={install}
              onBookings={() => setScreen('bookings')}
            />
          )}

          {screen === 'result' && result && (
            <ResultScreen
              lang={lang}
              result={result}
              speaking={tts.speaking}
              onReplay={() => say(`${result.reason_speak ?? result.reason_local} ${speakText('disclaimer', lang)}`)}
              onBrief={() => setScreen('brief')}
              onReset={reset}
              onOpenDoctor={openDoctor}
              onSeeAll={() => openDoctors('result', normaliseSpecialist(result.specialist))}
            />
          )}

          {screen === 'doctors' && <DoctorsScreen key={adminVersion} lang={lang} filters={doctorFilters} onFilters={setDoctorFilters} onOpen={openDoctor} />}

          {screen === 'doctor' && doctor && (
            <DoctorProfile
              d={doctor}
              lang={lang}
              bookedKeys={bookedKeys}
              onBook={(date, time) =>
                requireLogin(() => {
                  setSlot({ date, time });
                  setScreen('checkout');
                })
              }
            />
          )}

          {screen === 'checkout' && doctor && slot && account.user && (
            <CheckoutScreen
              d={doctor}
              lang={lang}
              date={slot.date}
              time={slot.time}
              user={account.user}
              reason={reasonText}
              onPaid={(b) => {
                account.addBooking(b);
                setLastBooking(b);
                setScreen('success');
              }}
            />
          )}

          {screen === 'success' && lastBooking && doctor && (
            <BookingSuccess b={lastBooking} d={doctor} lang={lang} onBookings={() => setScreen('bookings')} onDone={reset} />
          )}

          {screen === 'bookings' && (
            <BookingsScreen lang={lang} bookings={account.bookings} onCancel={account.cancelBooking} onTalk={() => openChat({ listen: true })} />
          )}

          {screen === 'profile' && (
            <ProfileScreen
              lang={lang}
              user={account.user}
              bookings={account.bookings}
              onLogin={() => setLoginOpen(true)}
              onLogout={account.logout}
              onLanguage={() => setSheet('lang')}
              onSettings={() => setSheet('settings')}
              onBookings={() => setScreen('bookings')}
              onEmergency={() => showEmergency(null)}
            />
          )}

          {screen === 'brief' && result && <OPDBrief lang={lang} result={result} />}

        </main>
        </LayoutContext.Provider>

        {screen === 'emergency' && emergency && (
          <EmergencyScreen
            lang={lang}
            text={emergency.text}
            reasonEn={emergency.reasonEn}
            mentalHealth={emergency.mentalHealth}
            onReplay={() => say(emergency.speak)}
            onClose={reset}
          />
        )}

        {showNavigation && (
          <>
            <TabBar lang={lang} active={screen as Tab} onTab={goTab} onVoice={() => openChat({ listen: true })} voiceOpen={chatOpen} badge={upcomingBadge} />
            <VoiceDock lang={lang} show={!(screen === 'home' && heroInView)} open={chatOpen} onTalk={() => openChat({ listen: true })} />
          </>
        )}

        <LoginSheet
          open={loginOpen}
          lang={lang}
          onClose={() => {
            setLoginOpen(false);
            afterLogin.current = null;
          }}
          onLogin={(u) => {
            account.login(u);
            setLoginOpen(false);
            const next = afterLogin.current;
            afterLogin.current = null;
            if (next) setTimeout(next, 150);
          }}
        />
        {chatOpen && (
          <ConversationPanel
            lang={lang}
            turns={conv.turns}
            phase={conv.phase}
            handsFree={conv.handsFree}
            interim={voice.interim}
            level={voice.level}
            canSpeak={!!voice.mode}
            suggestions={QUICK.slice(0, 6).map((q) => quickLabel(q, lang))}
            onMic={() => {
              tts.unlock();
              conv.toggleMic();
            }}
            onSend={conv.send}
            onClose={closeChat}
            onLanguage={() => setSheet('lang')}
            onStartOver={() => conv.start()}
            onSeeDoctors={(r) => leaveChatTo(r, 'result')}
            onBrief={(r) => leaveChatTo(r, 'brief')}
          />
        )}
        <LanguageSheet open={sheet === 'lang'} lang={lang} onPick={changeLang} onClose={() => setSheet(null)} onSettings={() => setSheet('settings')} />
        <DemoSheet open={sheet === 'demo'} lang={lang} onPick={runDemo} onClose={() => setSheet(null)} />
        <SettingsSheet
          open={sheet === 'settings'}
          onClose={() => setSheet(null)}
          lang={lang}
          health={health}
          sttMode={voice.mode}
          preferred={voice.preferred}
          onChoose={voice.choose}
          browserSupported={voice.browserSupported}
          serverAvailable={voice.serverAvailable}
          voiceName={tts.voiceFor(SPEECH_LANG[lang])?.name ?? null}
          voices={tts.voiceOptions(SPEECH_LANG[lang]).map((v) => ({ name: v.name, natural: voiceQuality(v) >= 3 }))}
          onPickVoice={(name) => {
            tts.chooseVoice(SPEECH_LANG[lang], name);
            tts.speak(`${speakText('hello', lang).replace(/[^\p{L}\p{M}\s]/gu, '')} ${speakText('headline', lang)}`, SPEECH_LANG[lang]);
          }}
        />
      </div>
    </div>
  );
}

