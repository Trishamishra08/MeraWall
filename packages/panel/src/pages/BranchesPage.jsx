import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { branchSchema } from '@merawall/shared';
import { send, useApi, useForm } from '@merawall/client';
import { Button, StatusBadge, TextInput } from '@merawall/ui';
import { Check, Loaded, Modal, Page, Panel, Problem, Rows } from '../ui/parts.jsx';

const names = (text) => [...new Set(text.split(',').map((s) => s.trim()).filter(Boolean))];

function BranchForm({ branch, onDone }) {
  const f = useForm({ name: branch?.name ?? '', city: branch?.city ?? '', districts: branch?.districts.join(', ') ?? '', active: branch?.active ?? true });
  const [errors, setErrors] = useState({});
  const submit = f.submit(async (v) => {
    const body = { ...v, districts: names(v.districts) };
    const checked = branchSchema.safeParse(body);
    setErrors(checked.success ? {} : Object.fromEntries(checked.error.issues.map((i) => [i.path[0], i.message])));
    if (checked.success) onDone(await send(branch ? `/branches/${branch.branchId}` : '/branches', checked.data, branch ? 'PUT' : 'POST'));
  });
  const bind = (key) => ({ ...f.bind(key), error: errors[key] ?? f.errors[key] });
  return (
    <form noValidate className="space-y-3" onSubmit={submit}>
      <TextInput label="Branch name" {...bind('name')} /><TextInput label="City" {...bind('city')} />
      <TextInput label="Districts" multiline rows={2} {...bind('districts')} hint="Separate with commas. New walls in these districts come to this branch by themselves." />
      {branch && <Check label="Branch is open" hint="A closed branch receives no new walls." checked={f.values.active} onChange={(active) => f.set({ active })} />}
      <Problem>{f.error}</Problem>
      <Button type="submit" className="w-full" loading={f.busy}>{branch ? 'Save changes' : 'Add branch'}</Button>
    </form>
  );
}

export function BranchesPage() {
  const branches = useApi('~/branches');
  const [open, setOpen] = useState(null);
  return (
    <Page title="Branches" text="Each branch looks after the walls in its districts." action={<Button onClick={() => setOpen('new')}><Plus size={16} aria-hidden="true" />Add branch</Button>}>
      <Loaded from={branches}>
        {(all) => (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {all.map((b) => (
              <Panel key={b.branchId} title={b.name} action={<Button variant="ghost" className="!min-h-8" aria-label={`Edit ${b.name}`} onClick={() => setOpen(b)}><Pencil size={14} aria-hidden="true" />Edit</Button>}>
                <Rows rows={[['City', b.city], ['Districts', b.districts.join(', ')], ['Manager', b.managers.join(', ') || 'Not set'], ['Field executives', b.executives], ['Walls', b.walls], ['Status', <StatusBadge key="s" tone={b.active ? 'success' : 'danger'}>{b.active ? 'Open' : 'Closed'}</StatusBadge>]]} />
              </Panel>
            ))}
            {all.length === 0 && <p className="text-sm text-ink-soft">No branches yet. Add the first one.</p>}
          </div>
        )}
      </Loaded>
      {open && <Modal title={open === 'new' ? 'Add branch' : `Edit ${open.name}`} onClose={() => setOpen(null)}><BranchForm branch={open === 'new' ? null : open} onDone={() => { setOpen(null); branches.reload(); }} /></Modal>}
    </Page>
  );
}
