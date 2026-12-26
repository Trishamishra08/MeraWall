import { Router } from 'express';
import { Payment } from './payment.model.js';

const sum = (list, status) => list.filter((p) => p.status === status).reduce((t, p) => t + p.amount, 0);

export function ownerPaymentRoutes() {
  const router = Router();
  router.get('/', async (req, res) => {
    const list = await Payment.find({ owner: req.userId }).sort({ createdAt: -1 });
    res.json({
      paid: sum(list, 'PAID'),
      pending: sum(list, 'PENDING'),
      items: list.map((p) => ({
        id: p.id, leadId: p.leadId, amount: p.amount, periodLabel: p.periodLabel, status: p.status, paidAt: p.paidAt ?? null,
      })),
    });
  });
  return router;
}
