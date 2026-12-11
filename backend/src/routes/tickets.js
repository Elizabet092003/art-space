import { Router } from 'express';
import { prisma } from '../db.js';
import { forbidden, notFound } from '../errors.js';
import { asyncHandler } from '../middleware/error.js';
import { requireAuth } from '../middleware/auth.js';

export const ticketsRouter = Router();

ticketsRouter.get('/', requireAuth, asyncHandler(async (req, res) => {
  const items = await prisma.ticket.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: { session: { include: { exhibition: { include: { museum: true } } } } }
  });
  res.json({
    items: items.map((t) => ({
      id: t.id, code: t.code, status: t.status, quantity: t.quantity, total: t.total, createdAt: t.createdAt,
      session: {
        startsAt: t.session.startsAt, hall: t.session.hall,
        exhibition: { title: t.session.exhibition.title, museum: { title: t.session.exhibition.museum.title } }
      }
    }))
  });
}));

ticketsRouter.patch('/:id/cancel', requireAuth, asyncHandler(async (req, res) => {
  const ticket = await prisma.ticket.findUnique({ where: { id: req.params.id } });
  if (!ticket) throw notFound('Билет не найден');
  if (ticket.userId !== req.user.id) throw forbidden('Это не ваш билет');
  if (ticket.status !== 'ACTIVE') throw forbidden('Билет уже отменён');
  const updated = await prisma.ticket.update({ where: { id: ticket.id }, data: { status: 'CANCELLED' } });
  res.json({ ticket: { id: updated.id, status: updated.status } });
}));
