"use client";

import { useState } from "react";
import { type Booking, type DoctorId, type Outcome, type SlotTime, type Status, book, changeStatus, datesForBooking, doctorById, doctors, formatDate, groupAppointments, isTaken, statusLabels, timeZone, times } from "../../lib/bookings";
import { updateBookings, useBookings } from "../../lib/booking-store";
import { type Specialty } from "../../lib/routing";

const timestamp = new Intl.DateTimeFormat("en-IN", { timeZone, dateStyle: "medium", timeStyle: "short" });

export function AppointmentWorkspace({ partner = false, specialty }: { partner?: boolean; specialty?: Specialty }) {
  const { bookings, status: storageStatus } = useBookings();
  const clinics = specialty ? doctors.filter((doctor) => doctor.specialty === specialty) : doctors;
  const [doctorId, setDoctorId] = useState<DoctorId>(clinics[0].id);
  const [date, setDate] = useState("");
  const [view, setView] = useState<"active" | "history">("active");
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean }>();
  const [saving, setSaving] = useState(false);

  const dates = datesForBooking(new Date());
  const chosenDate = dates.includes(date) ? date : dates[0];
  const grouped = groupAppointments(bookings);

  async function apply(update: (current: Booking[]) => Outcome, success: string) {
    setSaving(true);
    const result = await updateBookings(update);
    setSaving(false);
    setFeedback({ text: result.ok ? success : result.reason, ok: result.ok });
  }

  async function reserve(time: SlotTime) {
    await apply(
      (current) => book(current, { doctorId, date: chosenDate, time }, new Date(), crypto.randomUUID()),
      "Demo appointment booked.",
    );
  }

  function transition(id: string, status: Status, success: string) {
    return apply((current) => changeStatus(current, id, status, new Date()), success);
  }

  return (
    <div className={partner ? "appointment-workspace partner-workspace" : "appointment-workspace"}>
      {!partner && <section className="panel slot-panel" aria-labelledby="booking-title">
        <p className="eyebrow">Demo directory</p>
        <h2 id="booking-title">Book a demo slot</h2>
        <div className="booking-controls">
          <label>Clinic<select value={doctorId} onChange={(event) => setDoctorId(event.target.value as DoctorId)}>
            {clinics.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}
          </select></label>
          <label>Date, India time<select value={chosenDate} onChange={(event) => setDate(event.target.value)}>
            {dates.map((day) => <option key={day} value={day}>{formatDate(day)}</option>)}
          </select></label>
        </div>
        <div className="slot-grid" role="group" aria-label="Available times">
          {times.map((time) => {
            const taken = isTaken(bookings, doctorId, chosenDate, time);
            return <button className="button secondary slot-button" key={time}
              disabled={taken || saving || storageStatus !== "ready"} onClick={() => reserve(time)}>
              <strong>{time}</strong><span>{taken ? "Taken" : "Book slot"}</span>
            </button>;
          })}
        </div>
        <p className="form-note">Demo appointments are saved in this browser.</p>
      </section>}
      <section className="panel queue-panel" aria-labelledby="queue-title">
        <div className="queue-heading">
          <div><p className="eyebrow">{partner ? "Clinic queue" : "Your bookings"}</p>
            <h2 id="queue-title">{partner ? "Appointment queue" : "Saved appointments"}</h2></div>
          <div className="view-switch" aria-label="Appointment view" role="group">
            <button type="button" aria-pressed={view === "active"} onClick={() => setView("active")}>Active <span>{grouped.active.length}</span></button>
            <button type="button" aria-pressed={view === "history"} onClick={() => setView("history")}>History <span>{grouped.history.length}</span></button>
          </div>
        </div>
        <p role="status" className={feedback?.ok === false ? "booking-feedback error" : "booking-feedback"}>{feedback?.text}</p>
        {storageStatus === "loading" ? <p className="queue-empty">Loading appointments…</p>
          : storageStatus === "unavailable" ? <p className="queue-empty">Browser storage is unavailable. Try another browser profile to use demo appointments.</p>
          : grouped[view].length ? <ul className="appointment-list">
            {grouped[view].map((booking) => <li className="appointment" key={booking.id}>
              <div className="appointment-top">
                <div><h3>{doctorById(booking.doctorId)?.name}</h3><p className="muted">{formatDate(booking.date)} at {booking.time} IST</p></div>
                <span className={"pill pill-" + booking.status}>{statusLabels[booking.status]}</span>
              </div>
              {booking.status === "booked" && partner && <button type="button" disabled={saving} className="button primary appointment-action"
                onClick={() => transition(booking.id, "checked-in", "Appointment checked in.")}>Check in</button>}
              {booking.status === "checked-in" && partner && <button type="button" disabled={saving} className="button primary appointment-action"
                onClick={() => transition(booking.id, "completed", "Appointment completed. You can find it in History.")}>Complete visit</button>}
              {booking.status === "booked" && !partner && <button type="button" disabled={saving} className="button secondary appointment-action"
                onClick={() => transition(booking.id, "cancelled", "Demo appointment cancelled. The slot is available again.")}>Cancel booking</button>}
              {partner && <ol className="history" aria-label="Appointment history">{booking.history.map((event, index) =>
                <li key={index}>{statusLabels[event.status]} <time dateTime={event.at}>{timestamp.format(new Date(event.at))} IST</time></li>)}</ol>}
            </li>)}
          </ul> : <p className="queue-empty">{view === "active" ? "No active appointments." : "Completed and cancelled visits will appear here."}</p>}
      </section>
    </div>
  );
}
