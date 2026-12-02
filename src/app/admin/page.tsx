import { redirect } from 'next/navigation';

/** Old admin URL → the partner portal (clinic admins sign in there). */
export default function AdminRedirect() {
  redirect('/partner');
}
