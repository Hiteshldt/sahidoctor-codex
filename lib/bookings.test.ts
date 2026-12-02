import { describe, expect, it } from "vitest";
import { book, changeStatus, datesForBooking, groupAppointments, isTaken, type Outcome } from "./bookings";

const now = new Date("2026-12-02T19:00:00Z");
const slot = { doctorId: "gp", date: "2026-12-04", time: "09:30" } as const;

function successful(result: Outcome) {
  if (!result.ok) throw new Error(result.reason);
  return result.bookings;
}

describe("demo appointments", () => {
  it("uses the calendar day in India across UTC midnight and year boundaries", () => {
    expect(datesForBooking(now)).toEqual(["2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(datesForBooking(new Date("2026-12-31T18:30:00Z"))[0]).toBe("2027-01-02");
  });

  it("rejects out-of-window dates and duplicate slot requests", () => {
    const appointments = successful(book([], slot, now, "id-a"));
    expect(isTaken(appointments, slot.doctorId, slot.date, slot.time)).toBe(true);
    expect(book(appointments, slot, now, "id-b")).toMatchObject({ ok: false });
    expect(book(appointments, { ...slot, date: "2026-12-03" }, now, "id-b")).toMatchObject({ ok: false });
    expect(book(appointments, { ...slot, doctorId: "skin" }, now, "id-b").ok).toBe(true);
  });

  it("cancels and releases a slot exactly once", () => {
    const appointments = successful(book([], slot, now, "id-a"));
    const cancelled = successful(changeStatus(appointments, "id-a", "cancelled", now));
    expect(appointments[0].status).toBe("booked");
    expect(cancelled[0].history.map((event) => event.status)).toEqual(["booked", "cancelled"]);
    expect(isTaken(cancelled, slot.doctorId, slot.date, slot.time)).toBe(false);
    expect(book(cancelled, slot, now, "id-b").ok).toBe(true);
    expect(changeStatus(cancelled, "id-a", "cancelled", now).ok).toBe(false);
  });

  it("enforces transitions and records each valid partner action", () => {
    const appointments = successful(book([], slot, now, "id-a"));
    expect(changeStatus(appointments, "id-a", "completed", now).ok).toBe(false);
    expect(changeStatus(appointments, "missing", "checked-in", now).ok).toBe(false);
    const checked = successful(changeStatus(appointments, "id-a", "checked-in", now));
    expect(changeStatus(checked, "id-a", "cancelled", now).ok).toBe(false);
    const completed = successful(changeStatus(checked, "id-a", "completed", now));
    expect(completed[0].history.map((event) => event.status)).toEqual(["booked", "checked-in", "completed"]);
    expect(isTaken(completed, slot.doctorId, slot.date, slot.time)).toBe(true);
  });
});

it("orders active visits by slot and puts the latest closed visits first in history", () => {
  let bookings = successful(book([], { ...slot, time: "15:30" }, now, "later"));
  bookings = successful(book(bookings, slot, now, "earlier"));
  bookings = successful(book(bookings, { ...slot, doctorId: "eye" }, now, "closed-a"));
  bookings = successful(book(bookings, { ...slot, doctorId: "ent" }, now, "closed-b"));
  bookings = successful(changeStatus(bookings, "closed-a", "cancelled", now));
  bookings = successful(changeStatus(bookings, "closed-b", "cancelled", new Date(now.getTime() + 1000)));
  const { active, history } = groupAppointments(bookings);
  expect(active.map(({ id }) => id)).toEqual(["earlier", "later"]);
  expect(history.map(({ id }) => id)).toEqual(["closed-b", "closed-a"]);
  expect(bookings[0].id).toBe("later");
});
