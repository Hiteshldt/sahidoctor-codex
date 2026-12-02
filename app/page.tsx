import { PatientFlow } from "./components/patient-flow";
import { SiteFrame } from "./components/site-frame";
import { languages } from "../lib/routing";
import { hasProvider } from "../lib/provider";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <SiteFrame active="care">
      <section className="care-hero">
        <div className="hero-copy">
          <p className="eyebrow">Care navigation for India</p>
          <h1>Find care in<br className="hero-break" /> your language.</h1>
          <p>Describe a symptom in your own words, explore a care category, and try a demo appointment.</p>
        </div>
        <aside className="language-card" aria-label="Supported languages">
          <div className="language-card-top">
            <div className="signal" aria-hidden="true"><i /><i /><i /><i /><i /></div>
            <h2>Type or speak in five languages</h2>
          </div>
          <ul className="language-chips">{Object.values(languages).map((lang) =>
            <li key={lang.name} lang={lang.speech}>{lang.name}</li>)}</ul>
        </aside>
      </section>
      <PatientFlow providerEnabled={hasProvider()} />
      <p className="scope-note">Routing covers a limited set of sample phrases and cannot assess whether you are safe.</p>
    </SiteFrame>
  );
}
