import { PatientFlow } from "./components/patient-flow";
import { SiteFrame } from "./components/site-frame";
import { hasProvider } from "../lib/provider";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <SiteFrame active="care">
      <section className="intro">
        <p className="eyebrow">Multilingual care navigation</p>
        <h1>Find care in<br className="hero-break" /> your language.</h1>
        <p>Describe a symptom to explore a care category and try a demo booking.</p>
      </section>
      <PatientFlow providerEnabled={hasProvider()} />
      <p className="scope-note">Routing covers a limited set of sample phrases and cannot assess whether you are safe.</p>
    </SiteFrame>
  );
}
