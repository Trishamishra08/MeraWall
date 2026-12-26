import { PERMISSION as P, ownerPaymentSchema, referenceSchema } from '@merawall/shared';
import { monthLabel, parse, refuse } from './core.js';
import { addOwnerPayment, ownerRent } from './leads.js';

export function paymentRoutes(ctx) {
  const { store } = ctx;
  async function list() {
    const [payments, invoices, leads, advertisers] = await Promise.all([store.find('payments', {}), store.find('invoices', {}), store.find('leads', {}), store.find('advertisers', {})]);
    const leadBy = new Map(leads.map((l) => [l.leadId, l]));
    const advertiserBy = new Map(advertisers.map((a) => [a.advertiserId, a]));
    return {
      owner: payments.map((p) => ({
        id: p.id, leadId: p.leadId, name: leadBy.get(p.leadId)?.contact.name ?? '', mobile: leadBy.get(p.leadId)?.contact.mobile ?? '',
        amount: p.amount, periodLabel: p.periodLabel, status: p.status, paidAt: p.paidAt ?? null, reference: p.reference ?? '', createdAt: p.createdAt,
      })),
      advertiser: invoices.map((i) => ({
        id: i.invoiceId, bookingId: i.bookingId, leadId: i.leadId, name: advertiserBy.get(i.advertiserId)?.company ?? '', mobile: advertiserBy.get(i.advertiserId)?.mobile ?? '',
        amount: i.amount, status: i.status, paidAt: i.paidAt ?? null, reference: i.reference ?? '', createdAt: i.createdAt,
      })),
      walls: leads.filter((l) => l.agreement).map((l) => ({ leadId: l.leadId, owner: l.contact.name, rent: ownerRent(l) })),
    };
  }
  return [
    ['GET', '/payments', P.PAYMENT_MANAGE, list],
    ['POST', '/payments', P.PAYMENT_MANAGE, async ({ actor, body }) => {
      const v = parse(ownerPaymentSchema, body);
      const lead = await store.one('leads', { leadId: v.leadId });
      if (!lead?.agreement) refuse(400, 'Choose a wall with a completed agreement', { leadId: 'No agreement for this wall' });
      const periodLabel = monthLabel(`${v.month}-15`);
      if (!(await addOwnerPayment(ctx, lead, { periodLabel, amount: v.amount }))) refuse(409, `Rent for ${periodLabel} is already recorded for this wall`);
      await ctx.log(actor, 'Added owner rent', v.leadId, `${periodLabel}, ₹${v.amount}`);
      return list();
    }],
    ['POST', '/payments/:id/paid', P.PAYMENT_MANAGE, async ({ actor, params, body }) => {
      const { reference } = parse(referenceSchema, body);
      const paid = await store.update('payments', { id: params.id, status: 'PENDING' }, { set: { status: 'PAID', paidAt: ctx.now(), reference } });
      if (!paid) refuse(409, 'This payment is already recorded');
      await ctx.notifyOwner(paid.ownerId, { type: 'PAYMENT_PAID', title: 'Payment sent', body: `Rent for ${paid.leadId} (${paid.periodLabel}) has been paid.`, paymentId: paid.id });
      await ctx.log(actor, 'Paid owner rent', paid.leadId, `${paid.periodLabel}, ₹${paid.amount}`);
      return list();
    }],
    ['POST', '/invoices/:id/paid', P.PAYMENT_MANAGE, async ({ actor, params, body }) => {
      const { reference } = parse(referenceSchema, body);
      const paid = await store.update('invoices', { invoiceId: params.id, status: 'PENDING' }, { set: { status: 'PAID', paidAt: ctx.now(), reference } });
      if (!paid) refuse(409, 'This invoice is not waiting for payment');
      const lead = await store.one('leads', { leadId: paid.leadId });
      await ctx.alert([`advertiser:${paid.advertiserId}`], { type: 'PAYMENT_PAID', title: 'Payment received', body: `Thank you. We received your payment for ${paid.leadId}.`, link: `/bookings/${paid.bookingId}` });
      await ctx.alert((await ctx.staffFor(lead)).filter((s) => s !== `staff:${actor.staffId}`), { type: 'AD_TO_POST', title: 'Advertisement to post', body: `Payment is received for ${paid.leadId}. The advertisement can go up.`, link: `/bookings/${paid.bookingId}` });
      await ctx.log(actor, 'Received advertiser payment', params.id, `₹${paid.amount}`);
      return list();
    }],
    ['POST', '/invoices/:id/refunded', P.PAYMENT_MANAGE, async ({ actor, params, body }) => {
      const { reference } = parse(referenceSchema, body);
      const done = await store.update('invoices', { invoiceId: params.id, status: 'REFUND_DUE' }, { set: { status: 'CANCELLED', reference } });
      if (!done) refuse(409, 'No refund is due on this invoice');
      await ctx.log(actor, 'Refunded advertiser', params.id, `₹${done.amount}`);
      return list();
    }],
  ];
}
