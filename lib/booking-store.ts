"use client";

import { useSyncExternalStore } from "react";
import { readAppointments, transactAppointments } from "./booking-db";
import type { Booking, Outcome } from "./bookings";

const empty: Booking[] = [];
let snapshot = empty;
let channel: BroadcastChannel | undefined;
const listeners = new Set<() => void>();

function publish(bookings: Booking[]) {
  snapshot = bookings;
  listeners.forEach((notify) => notify());
}

async function refresh() {
  try {
    publish(await readAppointments());
  } catch {
    // Updating a booking reports persistence errors in the workspace.
  }
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  if (listeners.size === 1) {
    if (typeof BroadcastChannel === "function") {
      channel = new BroadcastChannel("sahidoctor-codex:appointments");
      channel.onmessage = refresh;
    }
    window.addEventListener("focus", refresh);
    void refresh();
  }
  return () => {
    listeners.delete(notify);
    if (listeners.size === 0) {
      window.removeEventListener("focus", refresh);
      channel?.close();
      channel = undefined;
    }
  };
}

export function useBookings() {
  return useSyncExternalStore(subscribe, () => snapshot, () => empty);
}

export async function updateBookings(update: (current: Booking[]) => Outcome): Promise<Outcome> {
  try {
    const result = await transactAppointments(update);
    if (result.ok) {
      publish(result.bookings);
      channel?.postMessage("updated");
    }
    return result;
  } catch {
    return { ok: false, reason: "This browser could not save the demo appointment." };
  }
}
