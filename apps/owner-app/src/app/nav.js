import { BadgeCheck, Home, LayoutGrid, Plus, User } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export function useNav() {
  const { pathname, search } = useLocation();
  // Both lists are the same page, so the filter in the address decides which one is lit.
  const approved = pathname === '/walls' && new URLSearchParams(search).get('show') === 'APPROVED';
  return [
    { to: '/', icon: Home, label: 'Home', active: pathname === '/' },
    { to: '/walls', icon: LayoutGrid, label: 'My Walls', active: pathname.startsWith('/walls') && !approved },
    { to: '/walls/new', icon: Plus, label: 'Add Wall' },
    { to: '/walls?show=APPROVED', icon: BadgeCheck, label: 'Approved', active: approved },
    { to: '/profile', icon: User, label: 'Profile', active: pathname === '/profile' },
  ];
}
