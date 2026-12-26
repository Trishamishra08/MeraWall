import { PUBLIC_STATUSES } from '@merawall/shared';
import { nextNumber } from '../../core/counter.js';
import { badRequest } from '../../core/errors.js';
import { Lead } from '../leads/lead.model.js';
import { platform } from '../platform/platform.js';
import { Enquiry } from './enquiry.model.js';

/** Stored for the Admin Panel, which lists and answers them. */
export async function createEnquiry(input) {
  if (input.wallId && !(await Lead.exists({ leadId: input.wallId, status: { $in: PUBLIC_STATUSES }, published: { $ne: false } }))) {
    throw badRequest('This wall is no longer listed');
  }
  const enquiry = await Enquiry.create({ ...input, enquiryId: `ENQ-${await nextNumber('enquiry')}` });
  await platform.enquiryReceived(enquiry).catch((err) => console.error('Enquiry alert failed', enquiry.enquiryId, err));
  return { enquiryId: enquiry.enquiryId };
}
