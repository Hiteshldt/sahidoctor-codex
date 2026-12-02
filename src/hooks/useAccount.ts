'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Booking, UserAccount } from '@/types';
import { BOOKINGS_KEY, ownBookings, readBookings, USER_KEY } from '@/lib/store';

/**
 * Demo account + bookings, persisted in localStorage.
 * (Prototype: a production build would use phone-OTP auth and a bookings API.)
 */

export function useAccount() {
  const [user, setUser] = useState<UserAccount | null>(null);
  /** every booking on this device (clinic walk-ins included) — slots are taken by all of them */
  const [allBookings, setBookings] = useState<Booking[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem(USER_KEY);
      const b = localStorage.getItem(BOOKINGS_KEY);
      if (u) setUser(JSON.parse(u));
      if (b) setBookings(JSON.parse(b));
    } catch {
      /* corrupted storage — start fresh */
    }
    setReady(true);
    // the clinic admin panel (another tab) can mark visits done / cancel them
    const onStorage = (e: StorageEvent) => {
      if (e.key === BOOKINGS_KEY) setBookings(readBookings());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback((u: UserAccount) => {
    setUser(u);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(USER_KEY);
  }, []);

  const saveBookings = (next: Booking[]) => {
    setBookings(next);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  };

  const addBooking = useCallback((b: Booking) => {
    setBookings((prev) => {
      const next = [b, ...prev];
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const cancelBooking = useCallback(
    (id: string) => saveBookings(allBookings.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const } : b))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allBookings],
  );

  /** what the patient app shows */
  const bookings = useMemo(() => ownBookings(allBookings, user), [allBookings, user]);

  return { user, bookings, allBookings, ready, login, logout, addBooking, cancelBooking };
}
