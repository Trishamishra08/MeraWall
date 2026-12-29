import {
  Activity, BadgeCheck, BarChart3, Building2, CalendarCheck, ClipboardList, FileX2, Globe, IndianRupee, Inbox, LayoutDashboard, Layers, MessageSquare, Settings, ShieldCheck, Store, UserCog, Users,
} from 'lucide-react';
import { PERMISSION as P, can } from '@merawall/shared';

const NAV = [
  { group: '', items: [{ to: '/', icon: LayoutDashboard, label: 'Dashboard', need: P.LEAD_READ }] },
  {
    group: 'Walls',
    items: [
      { to: '/leads/new', icon: Inbox, label: 'New Wall Leads', need: P.LEAD_ASSIGN },
      { to: '/leads', icon: ClipboardList, label: 'All Wall Leads', need: P.LEAD_READ, field: 'My Visits' },
      { to: '/leads/verified', icon: BadgeCheck, label: 'Verified Walls', need: P.LEAD_APPROVE },
      { to: '/leads/rejected', icon: FileX2, label: 'Rejected Leads', need: P.LEAD_APPROVE },
      { to: '/inventory', icon: Layers, label: 'Wall Inventory', need: P.INVENTORY_MANAGE },
      { to: '/owners', icon: Users, label: 'Owners', need: P.LEAD_EDIT },
    ],
  },
  {
    group: 'Advertising',
    items: [
      { to: '/bookings', icon: CalendarCheck, label: 'Bookings', need: P.LEAD_READ, field: 'Ads to Post' },
      { to: '/enquiries', icon: MessageSquare, label: 'Enquiries', need: P.ENQUIRY_MANAGE },
      { to: '/advertisers', icon: Store, label: 'Advertisers', need: P.ADVERTISER_MANAGE },
      { to: '/payments', icon: IndianRupee, label: 'Payments', need: P.PAYMENT_MANAGE },
    ],
  },
  {
    group: 'Management',
    items: [
      { to: '/staff', icon: UserCog, label: 'Staff', need: P.STAFF_MANAGE },
      { to: '/branches', icon: Building2, label: 'Branches', need: P.BRANCH_MANAGE },
      { to: '/roles', icon: ShieldCheck, label: 'Roles', need: P.STAFF_MANAGE },
      { to: '/reports', icon: BarChart3, label: 'Reports', need: P.REPORT_READ },
      { to: '/activity', icon: Activity, label: 'Activity History', need: P.ACTIVITY_READ },
      { to: '/website', icon: Globe, label: 'Website and Apps', need: P.CMS_MANAGE },
      { to: '/settings', icon: Settings, label: 'Settings', need: P.SETTINGS_MANAGE },
    ],
  },
];

export const navFor = (role) =>
  NAV.map((g) => ({ ...g, items: g.items.filter((i) => can(role, i.need)).map((i) => (role === 'FIELD_EXECUTIVE' && i.field ? { ...i, label: i.field } : i)) })).filter((g) => g.items.length);
