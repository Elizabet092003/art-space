import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { badRequest, notFound } from '../errors.js';
import { parse } from '../validate.js';
import { asyncHandler } from '../middleware/error.js';
import { optionalAuth } from '../middleware/auth.js';

export const ordersRouter = Router();

const schema = z.object({
  email: z.string().email('Некорректный адрес почты'),
  items: z.array(z.object({ sessionId: z.string().min(1), quantity: z.coerce.number().int().min(1).max(6) })).min(1, 'Корзина пуста')
});

const code = () => 'AS-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Date.now().toString().slice(-4);

ordersRouter.post('/', optionalAuth, asyncHandler(async (req, res) => {
  const data = parse(schema, req.body);
  const created = [];

  for (const item of data.items) {
    const session = await prisma.session.findUnique({ where: { id: item.sessionId }, include: { exhibition: true } });
    if (!session) throw notFound('Сеанс не найден');
    if (session.seatsLeft < item.quantity) throw badRequest('На этот сеанс не хватает мест', [{ field: 'items', message: 'Доступно: ' + session.seatsLeft }]);

    const ticket = await prisma.ticket.create({
      data: {
        code: code(),
        email: data.email.toLowerCase(),
        userId: req.user ? req.user.id : null,
        sessionId: session.id,
        quantity: item.quantity,
        total: session.price * item.quantity
      },
      include: { session: { include: { exhibition: { include: { museum: true } } } } }
    });
    await prisma.session.update({ where: { id: session.id }, data: { seatsLeft: { decrement: item.quantity } } });
    created.push(ticket);
  }

  res.status(201).json({
    orderId: 'ord_' + Date.now(),
    total: created.reduce((s, t) => s + t.total, 0),
    tickets: created.map((t) => ({
      id: t.id, code: t.code, quantity: t.quantity, total: t.total,
      session: { startsAt: t.session.startsAt, exhibition: { title: t.session.exhibition.title } }
    }))
  });
}));
