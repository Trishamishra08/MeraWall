/** Move a lead along its lifecycle until the admin panel exists: npm run lead:status -- MW-1001 CONTACTED ["reason"] */
import { LEAD_STATUS } from '@merawall/shared';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { changeLeadStatus } from '../src/modules/leads/lead.service.js';

const [leadId, status, reason] = process.argv.slice(2);
if (!leadId || !LEAD_STATUS[status]) {
  console.error(`Usage: npm run lead:status -- <LEAD_ID> <STATUS> ["reason"]\nStatuses: ${Object.keys(LEAD_STATUS).join(', ')}`);
  process.exit(1);
}
await connectDb();
try {
  const lead = await changeLeadStatus(leadId, status, { by: 'cli', reason });
  console.log(`${lead.leadId} is now ${lead.status}`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await disconnectDb();
}
