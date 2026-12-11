import { Router } from 'express';
import { prisma } from '../db.js';
import { asyncHandler } from '../middleware/error.js';

export const museumsRouter = Router();

museumsRouter.get('/', asyncHandler(async (req, res) => {
  const museums = await prisma.museum.findMany({
    orderBy: { title: 'asc' },
    include: { _count: { select: { exhibitions: true } } }
  });
  res.json({
    items: museums.map((m) => ({
      id: m.id, title: m.title, city: m.city, address: m.address, image: m.image,
      exhibitionsCount: m._count.exhibitions
    }))
  });
}));
