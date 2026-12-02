import { AppointmentWorkspace } from "../components/appointment-workspace";
import { SiteFrame } from "../components/site-frame";

export default function Partner() {
  return <SiteFrame active="partner">
    <section className="intro subpage">
      <p className="eyebrow">Clinic workspace</p><h1>Partner portal</h1>
      <p>Check in demo visits, complete appointments, and see each change in the history.</p>
    </section>
    <AppointmentWorkspace partner />
  </SiteFrame>;
}
