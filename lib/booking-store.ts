"use client";

import { useSyncExternalStore } from "react";
import { type Booking, type Outcome, doctorById, statusLabels, times } from "./bookings";

const key = "sahidoctor-codex:bookings:v1";
const changed = "sahidoctor-bookings-changed";

function subscribe(notify: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) notify();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(changed, notify);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changed, notify);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}

function isBooking(booking: Booking | null) {
  return booking && typeof booking.id === "string" && doctorById(booking.doctorId) &&
    typeof booking.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(booking.date) &&
    Number.isFinite(Date.parse(booking.date)) && times.includes(booking.time) &&
    Object.hasOwn(statusLabels, booking.status) && Array.isArray(booking.history) &&
    booking.history.every((event) => event && Object.hasOwn(statusLabels, event.status) && Number.isFinite(Date.parse(event.at)));
}

function parseBookingList(value: string): Booking[] {
  try {
    const list = JSON.parse(value);
    return Array.isArray(list) ? list.filter(isBooking) : [];
  } catch {
    return [];
  }
}

export function useBookings() {
  return parseBookingList(useSyncExternalStore(subscribe, getSnapshot, () => "[]"));
}

export async function updateBookings(update: (current: Booking[]) => Outcome): Promise<Outcome> {
  function apply(): Outcome {
    const result = update(parseBookingList(localStorage.getItem(key) ?? "[]"));
    if (result.ok) {
      localStorage.setItem(key, JSON.stringify(result.bookings));
      window.dispatchEvent(new Event(changed));
    }
    return result;
  }

  try {
    if (navigator.locks) return await navigator.locks.request(key, apply);
    return apply();
  } catch {
    return { ok: false, reason: "This browser could not save the demo appointment." };
  }
}
