"use client";

import { useState } from "react";
import { type Booking, type DoctorId, type Outcome, type SlotTime, book, changeStatus, datesForBooking, doctorById, doctors, formatDate, isTaken, statusLabels, timeZone, times } from "../../lib/bookings";
import { updateBookings, useBookings } from "../../lib/booking-store";
import { type Specialty } from "../../lib/routing";

const timestamp = new Intl.DateTimeFormat("en-IN", { timeZone, dateStyle: "medium", timeStyle: "short" });

export function AppointmentWorkspace({ partner = false, specialty }: { partner?: boolean; specialty?: Specialty }) {
  const bookings = useBookings();
  const list = specialty ? doctors.filter((doctor) => doctor.specialty === specialty) : doctors;
  const [doctorId, setDoctorId] = useState<DoctorId>(list[0].id);
  const [date, setDate] = useState("");
  const [feedback, setFeedback] = useState("");

  const dates = datesForBooking(new Date());
  const chosenDate = dates.includes(date) ? date : dates[0];

  async function apply(update: (current: Booking[]) => Outcome, success: string) {
    const result = await updateBookings(update);
    setFeedback(result.ok ? success : result.reason);
  }

  function reserve(time: SlotTime) {
    return apply(
      (current) => book(current, { doctorId, date: chosenDate, time }, new Date(), crypto.randomUUID()),
      "Demo appointment booked.",
    );
  }

  return (
    <>
      {!partner && <section className="panel slot-panel" aria-label="Book a demo slot">
        <h2>Book a demo slot</h2>
        <div className="booking-controls">
          <label>Clinic<select value={doctorId} onChange={(event) => setDoctorId(event.target.value as DoctorId)}>
            {list.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}
          </select></label>
          <label>Date, India time<select value={chosenDate} onChange={(event) => setDate(event.target.value)}>
            {dates.map((day) => <option key={day} value={day}>{formatDate(day)}</option>)}
          </select></label>
        </div>
        <div className="actions" aria-label="Available times">
          {times.map((time) => {
            const taken = isTaken(bookings, doctorId, chosenDate, time);
            return <button className="button secondary" key={time} disabled={taken} onClick={() => reserve(time)}>
              {time} {taken ? "· Taken" : "· Book"}
            </button>;
          })}
        </div>
      </section>}
      <p aria-live="polite" className="booking-feedback">{feedback}</p>
      <section aria-label={partner ? "Partner appointments" : "Saved appointments"}>
        <h2>{partner ? "Appointment queue" : "Saved appointments"}</h2>
        {bookings.length ? <ul className="appointment-list">
          {bookings.slice().reverse().map((booking) => <li className="panel appointment" key={booking.id}>
            <div className="appointment-top">
              <div><h3>{doctorById(booking.doctorId)?.name}</h3><p className="muted">{formatDate(booking.date)} at {booking.time} IST</p></div>
              <span className="pill">{statusLabels[booking.status]}</span>
            </div>
            <div className="actions">
              {booking.status === "booked" && partner && <button type="button" className="button primary"
                onClick={() => apply((current) => changeStatus(current, booking.id, "checked-in", new Date()), "Appointment checked in.")}>Check in</button>}
              {booking.status === "checked-in" && partner && <button type="button" className="button primary"
                onClick={() => apply((current) => changeStatus(current, booking.id, "completed", new Date()), "Appointment completed.")}>Complete visit</button>}
              {booking.status === "booked" && !partner && <button type="button" className="button secondary"
                onClick={() => apply((current) => changeStatus(current, booking.id, "cancelled", new Date()), "Demo appointment cancelled.")}>Cancel booking</button>}
            </div>
            {partner && <ol className="history" aria-label="Appointment history">{booking.history.map((event, index) =>
              <li key={index}>{statusLabels[event.status]} <time dateTime={event.at}>{timestamp.format(new Date(event.at))} IST</time></li>)}</ol>}
          </li>)}
        </ul> : <p className="muted">No demo appointments in this browser yet.</p>}
      </section>
    </>
  );
}
