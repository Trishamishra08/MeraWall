import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STAFF_ROLE_LABEL, manageableRoles, newStaffSchema, staffSchema } from '@merawall/shared';
import { send, useApi, useForm, useSession } from '@merawall/client';
import { Button, StatusBadge, TextInput } from '@merawall/ui';
import { Check, DataTable, Loaded, Modal, Page, Problem, Select } from '../ui/parts.jsx';

function StaffForm({ person, branches, onDone }) {
  const { user } = useSession();
  const f = useForm({ name: person?.name ?? '', email: person?.email ?? '', mobile: person?.mobile ?? '', password: '', role: person?.role ?? '', branchId: person?.branchId ?? '', active: person?.active ?? true }, person ? staffSchema : newStaffSchema);
  const self = person?.staffId === user.staffId;
  const inBranch = ['BRANCH_MANAGER', 'FIELD_EXECUTIVE'].includes(f.values.role);
  return (
    <form noValidate className="space-y-3" onSubmit={f.submit(async (v) => onDone(await send(person ? `/staff/${person.staffId}` : '/staff', v, person ? 'PUT' : 'POST')))}>
      <TextInput label="Name" {...f.bind('name')} />
      <TextInput label="Email" type="email" autoComplete="off" disabled={self} {...f.bind('email')} hint={self ? undefined : 'They sign in with this email'} />
      {self
        ? <p className="text-xs text-ink-soft">Change your own email and password in <Link to="/account" className="font-semibold text-brand">My Account</Link>.</p>
        : <TextInput label={person ? 'New password (optional)' : 'Password'} type="password" autoComplete="new-password" {...f.bind('password')} hint={person ? 'Leave empty to keep the present one. A new email or password signs them out.' : 'At least 8 characters. They can change it in My Account.'} />}
      <TextInput label="Mobile number (optional)" prefix="+91" type="tel" {...f.bind('mobile')} />
      <Select label="Role" all="Choose a role" value={f.values.role} error={f.errors.role} onChange={(e) => f.set({ role: e.target.value })} options={manageableRoles(user.role).map((r) => ({ value: r, label: STAFF_ROLE_LABEL[r] }))} />
      {inBranch && <Select label="Branch" all="Choose a branch" value={f.values.branchId} error={f.errors.branchId} onChange={(e) => f.set({ branchId: e.target.value })} options={branches.filter((b) => b.active).map((b) => ({ value: b.branchId, label: b.name }))} />}
      {person && <Check label="Can sign in" hint="Switching this off signs them out at once and frees their leads." checked={f.values.active} onChange={(active) => f.set({ active })} />}
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>{person ? 'Save changes' : 'Add staff member'}</Button>
    </form>
  );
}

export function StaffPage() {
  const staff = useApi('~/staff');
  const branches = useApi('~/branches');
  const [open, setOpen] = useState(null);
  const place = (s) => branches.data?.find((b) => b.branchId === s.branchId)?.name ?? '';
  const columns = [
    { label: 'Name', text: (s) => s.name, cell: (s) => <strong className="font-semibold">{s.name}</strong> }, { label: 'Role', text: (s) => STAFF_ROLE_LABEL[s.role], cell: (s) => STAFF_ROLE_LABEL[s.role] },
    { label: 'Branch', text: place, cell: (s) => place(s) || 'All' }, { label: 'Email', text: (s) => s.email, cell: (s) => s.email }, { label: 'Mobile', text: (s) => s.mobile, cell: (s) => s.mobile || '-' }, { label: 'Leads', text: (s) => s.assigned, cell: (s) => (s.role === 'FIELD_EXECUTIVE' ? s.assigned : '-') },
    { label: 'Account', text: (s) => (s.active ? 'Active' : 'Off'), cell: (s) => <StatusBadge tone={s.active ? 'success' : 'danger'}>{s.active ? 'Active' : 'Off'}</StatusBadge> },
    { label: 'Action', text: () => '', cell: (s) => (s.editable ? <Button variant="outline" className="!min-h-8 !px-2.5 text-xs" onClick={() => setOpen(s)}>Edit</Button> : '-') },
  ];
  return (
    <Page title="Staff" text="Who can sign in to the panels, with which role." action={branches.data && <Button onClick={() => setOpen('new')}><Plus size={16} aria-hidden="true" />Add staff</Button>}>
      <Loaded from={staff}>{(all) => <DataTable columns={columns} rows={all.map((s) => ({ ...s, key: s.staffId }))} empty="No staff yet." search="Search name, role or email" />}</Loaded>
      {open && <Modal title={open === 'new' ? 'Add staff' : open.name} onClose={() => setOpen(null)}><StaffForm person={open === 'new' ? null : open} branches={branches.data} onDone={() => { setOpen(null); staff.reload(); }} /></Modal>}
    </Page>
  );
}
