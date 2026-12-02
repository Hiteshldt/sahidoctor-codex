'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Booking, BookingStatus } from '@/types';
import { ADMIN_EVENT, ADMIN_KEY, applyAdmin, BOOKINGS_KEY, EMPTY_ADMIN, loadAdmin, readBookings, resetAdmin, saveAdmin, writeBookings, type AdminData } from '@/lib/store';

/**
 * Shared state for every partner workspace: admin overlay (doctors, hours, blocked
 * slots) + all bookings, kept in sync with the patient app (same browser) and a toast.
 */
export function usePartnerData() {
  const [data, setData] = useState<AdminData>(EMPTY_ADMIN);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const reload = useCallback(() => {
    const a = loadAdmin();
    applyAdmin(a);
    setData(a);
    setBookings(readBookings());
  }, []);

  useEffect(() => {
    reload();
    const onStorage = (e: StorageEvent) => {
      if (e.key === ADMIN_KEY || e.key === BOOKINGS_KEY || e.key === null) reload();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(ADMIN_EVENT, reload);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(ADMIN_EVENT, reload);
    };
  }, [reload]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const update = (a: AdminData, msg?: string) => {
    saveAdmin(a);
    setData(a);
    if (msg) setToast(msg);
  };

  const writeAll = (next: Booking[], msg?: string) => {
    writeBookings(next);
    setBookings(next);
    if (msg) setToast(msg);
  };

  const setStatus = (id: string, status: BookingStatus, msg: string) => writeAll(bookings.map((b) => (b.id === id ? { ...b, status } : b)), msg);
  const addBooking = (b: Booking, msg: string) => writeAll([b, ...bookings], msg);

  const reset = () => {
    resetAdmin();
    reload();
    setToast('Demo directory restored');
  };

  return { data, bookings, toast, setToast, update, setStatus, addBooking, reset };
}
