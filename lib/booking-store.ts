"use client";

import { useSyncExternalStore } from "react";
import { readAppointments, transactAppointments } from "./booking-db";
import type { Booking, Outcome } from "./bookings";

type Snapshot = { bookings: Booking[]; status: "loading" | "ready" | "unavailable" };

const initial: Snapshot = { bookings: [], status: "loading" };
let snapshot = initial;
let channel: BroadcastChannel | undefined;
const listeners = new Set<() => void>();

function publish(next: Snapshot) {
  snapshot = next;
  listeners.forEach((notify) => notify());
}

async function refresh() {
  try {
    publish({ bookings: await readAppointments(), status: "ready" });
  } catch {
    publish({ ...snapshot, status: "unavailable" });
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
  return useSyncExternalStore(subscribe, () => snapshot, () => initial);
}

export async function updateBookings(update: (current: Booking[]) => Outcome): Promise<Outcome> {
  try {
    const result = await transactAppointments(update);
    if (result.ok) {
      publish({ bookings: result.bookings, status: "ready" });
      channel?.postMessage("updated");
    }
    return result;
  } catch {
    return { ok: false, reason: "This browser could not save the demo appointment." };
  }
}
