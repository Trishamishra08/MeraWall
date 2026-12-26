import { Router } from 'express';
import { listNotifications, markAllRead } from './notification.service.js';

export function notificationRoutes() {
  const router = Router();
  router.get('/', async (req, res) => res.json(await listNotifications(req.userId)));
  router.post('/read', async (req, res) => {
    await markAllRead(req.userId);
    res.status(204).end();
  });
  return router;
}
