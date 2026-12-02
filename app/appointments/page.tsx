import { AppointmentWorkspace } from "../components/appointment-workspace";
import { SiteFrame } from "../components/site-frame";
import { isSpecialty } from "../../lib/routing";
import Link from "next/link";

export default async function Appointments({ searchParams }: { searchParams: Promise<{ specialty?: string | string[] }> }) {
  const { specialty } = await searchParams;
  const filter = isSpecialty(specialty) ? specialty : undefined;
  return <SiteFrame active="appointments">
    <section className="intro subpage">
      <p className="eyebrow">Demo directory</p><h1>Appointments</h1>
      <p>Choose a sample clinic and time. This creates a demo record in this browser.</p>
      {filter && <Link className="text-button browse-link" href="/appointments">See all sample clinics</Link>}
    </section>
    <AppointmentWorkspace key={filter ?? "all"} specialty={filter} />
  </SiteFrame>;
}
