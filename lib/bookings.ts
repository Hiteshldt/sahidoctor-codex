import type { Specialty } from "./routing";

export const doctors = [
  { id: "gp", name: "Sample General Clinic", specialty: "general", setting: "General medicine · Demo" },
  { id: "skin", name: "Sample Skin Clinic", specialty: "skin", setting: "Dermatology · Demo" },
  { id: "ent", name: "Sample ENT Clinic", specialty: "ent", setting: "Ear, nose and throat · Demo" },
  { id: "dental", name: "Sample Dental Clinic", specialty: "dental", setting: "Dental care · Demo" },
  { id: "eye", name: "Sample Eye Clinic", specialty: "eye", setting: "Eye care · Demo" },
] as const satisfies ReadonlyArray<{ id: string; name: string; specialty: Specialty; setting: string }>;

export type DoctorId = (typeof doctors)[number]["id"];
export const times = ["09:30", "11:00", "15:30"] as const;
export type SlotTime = (typeof times)[number];
export type Status = "booked" | "checked-in" | "completed" | "cancelled";
export const statusLabels: Record<Status, string> = {
  booked: "Booked",
  "checked-in": "Checked in",
  completed: "Completed",
  cancelled: "Cancelled",
};
export type Booking = {
  id: string;
  doctorId: DoctorId;
  date: string;
  time: SlotTime;
  status: Status;
  history: { status: Status; at: string }[];
};
export type Outcome = { ok: true; bookings: Booking[] } | { ok: false; reason: string };

export const timeZone = "Asia/Kolkata";
const indianDate = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
const dateLabel = new Intl.DateTimeFormat("en-IN", { timeZone, weekday: "short", month: "short", day: "numeric" });

export function datesForBooking(now: Date) {
  const parts = indianDate.formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  const midnight = Date.UTC(Number(part("year")), Number(part("month")) - 1, Number(part("day")));
  return [1, 2, 3].map((days) => new Date(midnight + days * 86_400_000).toISOString().slice(0, 10));
}

export function formatDate(date: string) {
  return dateLabel.format(new Date(date + "T12:00:00+05:30"));
}

export function doctorById(id: DoctorId) {
  return doctors.find((doctor) => doctor.id === id);
}

export function isTaken(bookings: Booking[], doctorId: DoctorId, date: string, time: SlotTime) {
  return bookings.some((booking) => booking.doctorId === doctorId && booking.date === date &&
    booking.time === time && booking.status !== "cancelled");
}

export function book(
  bookings: Booking[],
  slot: { doctorId: DoctorId; date: string; time: SlotTime },
  now: Date,
  id: string,
): Outcome {
  if (!doctorById(slot.doctorId) || !datesForBooking(now).includes(slot.date) || !times.includes(slot.time)) {
    return { ok: false, reason: "That slot is outside the current demo schedule." };
  }
  if (isTaken(bookings, slot.doctorId, slot.date, slot.time) || bookings.some((booking) => booking.id === id)) {
    return { ok: false, reason: "That slot is already taken." };
  }
  return { ok: true, bookings: [...bookings, { ...slot, id, status: "booked", history: [{ status: "booked", at: now.toISOString() }] }] };
}

const transitions: Record<Status, readonly Status[]> = {
  booked: ["checked-in", "cancelled"],
  "checked-in": ["completed"],
  completed: [],
  cancelled: [],
};

export function changeStatus(bookings: Booking[], id: string, status: Status, now: Date): Outcome {
  const booking = bookings.find((item) => item.id === id);
  if (!booking || !transitions[booking.status].includes(status)) {
    return { ok: false, reason: "This appointment cannot move to that status." };
  }
  return {
    ok: true,
    bookings: bookings.map((item) => item.id === id
      ? { ...item, status, history: [...item.history, { status, at: now.toISOString() }] }
      : item),
  };
}

export function groupAppointments(bookings: readonly Booking[]) {
  const active: Booking[] = [];
  const history: Booking[] = [];
  for (const booking of bookings) {
    const isActive = booking.status === "booked" || booking.status === "checked-in";
    (isActive ? active : history).push(booking);
  }
  active.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  history.sort((a, b) => (b.history.at(-1)?.at ?? "").localeCompare(a.history.at(-1)?.at ?? ""));
  return { active, history };
}
