'use client';

import { useEffect, useState } from 'react';
import { ADMIN_EVENT, ADMIN_KEY, applyAdmin, loadAdmin } from '@/lib/store';

/**
 * Applies clinic-admin changes (edited/added/hidden doctors, blocked slots) to the
 * patient app on load and whenever the admin panel saves — even from another tab.
 * Returns a version number that bumps on every change, to re-render lists.
 */
export function useAdminSync(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const sync = () => {
      applyAdmin(loadAdmin());
      setVersion((v) => v + 1);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === ADMIN_KEY || e.key === null) sync();
    };
    sync();
    window.addEventListener('storage', onStorage);
    window.addEventListener(ADMIN_EVENT, sync);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(ADMIN_EVENT, sync);
    };
  }, []);
  return version;
}
