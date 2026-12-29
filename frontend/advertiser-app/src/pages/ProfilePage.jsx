import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { PageHeader, useSession } from '@merawall/client';
import { Button } from '@merawall/ui';
import { ProfileForm } from '../ProfileForm.jsx';

export function ProfilePage() {
  const { signOut } = useSession();
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHeader title="Profile" />
      <div className="space-y-4 px-4 pt-3">
        <ProfileForm button="Save" onSaved={() => setSaved(true)} />
        <p role="status" className="text-center text-xs font-medium text-[#2C5A12] empty:hidden">{saved && 'Profile saved'}</p>
        <Button variant="outline" className="w-full" onClick={signOut}><LogOut size={18} aria-hidden="true" /> Sign out</Button>
      </div>
    </>
  );
}
