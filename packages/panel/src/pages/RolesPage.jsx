import { Check, Minus } from 'lucide-react';
import { PERMISSION_LABEL, ROLE_POLICY, SCOPE_LABEL, STAFF_ROLE_LABEL } from '@merawall/shared';
import { Card } from '@merawall/ui';
import { Page } from '../ui/parts.jsx';

export function RolesPage() {
  const roles = Object.keys(ROLE_POLICY);
  return (
    <Page title="Roles" text="What each role can do. Give someone a role on the Staff page.">
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="bg-cream-deep"><tr><th scope="col" className="px-3 py-2.5 font-medium text-ink-soft">Permission</th>{roles.map((r) => <th key={r} scope="col" className="px-3 py-2.5 text-center">{STAFF_ROLE_LABEL[r]}</th>)}</tr></thead>
          <tbody className="divide-y divide-cream-line">
            <tr className="bg-[#FFF8EA]"><th scope="row" className="px-3 py-2.5">Which records</th>{roles.map((r) => <td key={r} className="px-3 text-center font-medium">{SCOPE_LABEL[ROLE_POLICY[r].scope]}</td>)}</tr>
            {Object.entries(PERMISSION_LABEL).map(([p, label]) => (
              <tr key={p}><th scope="row" className="px-3 py-2.5 font-normal">{label}</th>{roles.map((r) => { const yes = ROLE_POLICY[r].permissions.includes(p); const Icon = yes ? Check : Minus; return <td key={r} className="px-3"><Icon size={16} className={`mx-auto ${yes ? 'text-[#3F8A1C]' : 'text-[#CDBFB9]'}`} aria-label={yes ? 'Yes' : 'No'} /></td>; })}</tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Page>
  );
}
