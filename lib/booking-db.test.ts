import "fake-indexeddb/auto";
import { expect, it } from "vitest";
import { readAppointments, transactAppointments } from "./booking-db";
import { book } from "./bookings";

it("serializes competing updates and commits exactly one reservation", async () => {
  const now = new Date("2026-12-02T12:00:00Z");
  const slot = { doctorId: "skin", date: "2026-12-03", time: "09:30" } as const;
  const results = await Promise.all([
    transactAppointments((value) => book(value, slot, now, "a")),
    transactAppointments((value) => book(value, slot, now, "b")),
  ]);
  expect(results.filter((result) => result.ok)).toHaveLength(1);
  expect(await readAppointments()).toHaveLength(1);
});
