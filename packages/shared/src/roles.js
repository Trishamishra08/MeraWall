/** Who can sign in, and what each staff role may do. Owners/advertisers are separate audiences. */
export const AUDIENCE = Object.freeze({ OWNER: 'owner', ADVERTISER: 'advertiser', STAFF: 'staff' });

export const STAFF_ROLE = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  BRANCH_MANAGER: 'BRANCH_MANAGER',
  FIELD_EXECUTIVE: 'FIELD_EXECUTIVE',
});

export const PERMISSION = Object.freeze({
  SETTINGS_MANAGE: 'settings:manage',
  BRANCH_MANAGE: 'branch:manage',
  STAFF_MANAGE: 'staff:manage',
  CMS_MANAGE: 'cms:manage',
  LEAD_READ: 'lead:read',
  LEAD_EDIT: 'lead:edit',
  LEAD_ASSIGN: 'lead:assign',
  LEAD_VERIFY: 'lead:verify',
  LEAD_APPROVE: 'lead:approve',
  INVENTORY_MANAGE: 'inventory:manage',
  ADVERTISER_MANAGE: 'advertiser:manage',
  PAYMENT_MANAGE: 'payment:manage',
  ENQUIRY_MANAGE: 'enquiry:manage',
  BOOKING_MANAGE: 'booking:manage',
  REPORT_READ: 'report:read',
  ACTIVITY_READ: 'activity:read',
});

const P = PERMISSION;

/** `scope` limits which records the permissions apply to. */
/** One panel for each role: its API area, which is also its web address, and its name. */
export const PANELS = Object.freeze({
  'super-admin': 'Super Admin Panel', admin: 'Admin Panel', 'branch-manager': 'Branch Manager Panel', 'field-executive': 'Field Executive Panel',
});

export const ROLE_POLICY = Object.freeze({
  SUPER_ADMIN: { panel: 'super-admin', scope: 'ALL', permissions: Object.values(P) },
  ADMIN: {
    panel: 'admin',
    scope: 'ALL',
    permissions: Object.values(P).filter((p) => ![P.SETTINGS_MANAGE, P.BRANCH_MANAGE].includes(p)),
  },
  BRANCH_MANAGER: {
    panel: 'branch-manager',
    scope: 'BRANCH',
    permissions: [P.LEAD_READ, P.LEAD_EDIT, P.LEAD_ASSIGN, P.LEAD_VERIFY, P.LEAD_APPROVE, P.INVENTORY_MANAGE, P.ENQUIRY_MANAGE, P.BOOKING_MANAGE, P.REPORT_READ],
  },
  FIELD_EXECUTIVE: { panel: 'field-executive', scope: 'ASSIGNED', permissions: [P.LEAD_READ, P.LEAD_VERIFY] },
});

export const STAFF_ROLE_LABEL = Object.freeze({
  SUPER_ADMIN: 'Super Admin', ADMIN: 'Admin', BRANCH_MANAGER: 'Branch Manager', FIELD_EXECUTIVE: 'Field Executive',
});

export const PERMISSION_LABEL = Object.freeze({
  [P.LEAD_READ]: 'See wall leads', [P.LEAD_VERIFY]: 'Contact owners and report site visits', [P.LEAD_EDIT]: 'Edit wall and owner details',
  [P.LEAD_ASSIGN]: 'Assign leads to field executives', [P.LEAD_APPROVE]: 'Approve, reject and complete agreements',
  [P.INVENTORY_MANAGE]: 'Publish and unpublish walls', [P.ENQUIRY_MANAGE]: 'Answer enquiries', [P.BOOKING_MANAGE]: 'Send prices and manage bookings',
  [P.REPORT_READ]: 'Reports and export', [P.ADVERTISER_MANAGE]: 'Manage advertisers', [P.PAYMENT_MANAGE]: 'Record payments',
  [P.STAFF_MANAGE]: 'Manage staff', [P.CMS_MANAGE]: 'Edit the website', [P.ACTIVITY_READ]: 'See activity history',
  [P.BRANCH_MANAGE]: 'Manage branches', [P.SETTINGS_MANAGE]: 'Change system settings',
});

export const SCOPE_LABEL = Object.freeze({ ALL: 'All records', BRANCH: 'Own branch', ASSIGNED: 'Assigned to them' });

/** Which staff a person may add or change: an Admin never creates another Admin. */
export const manageableRoles = (role) =>
  ({ SUPER_ADMIN: Object.keys(STAFF_ROLE), ADMIN: ['BRANCH_MANAGER', 'FIELD_EXECUTIVE'] })[role] ?? [];

/** Permission needed to move a lead to a status. Booked and Ad Active come only from bookings. */
export const STATUS_PERMISSION = Object.freeze({
  CONTACTED: P.LEAD_VERIFY, SITE_VISIT_PENDING: P.LEAD_VERIFY, UNDER_VERIFICATION: P.LEAD_VERIFY,
  APPROVED: P.LEAD_APPROVE, AGREEMENT_PENDING: P.LEAD_APPROVE, AVAILABLE: P.LEAD_APPROVE, REJECTED: P.LEAD_APPROVE,
});

export const can = (role, permission) => Boolean(ROLE_POLICY[role]?.permissions.includes(permission));
