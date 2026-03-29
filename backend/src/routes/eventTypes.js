const express = require('express');
const prisma = require('../prisma');
const router = express.Router();

const DEFAULT_USER_ID = 1;

// Get all event types
router.get('/', async (req, res) => {
  try {
    const eventTypes = await prisma.eventType.findMany({
      where: { userId: DEFAULT_USER_ID },
      orderBy: { createdAt: 'desc' },
    });
    res.json(eventTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch event types' });
  }
});

// Get single event type by id
router.get('/:id', async (req, res) => {
  try {
    const eventType = await prisma.eventType.findUnique({
      where: { id: parseInt(req.params.id) },
    });
    if (!eventType) return res.status(404).json({ error: 'Event type not found' });
    res.json(eventType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch event type' });
  }
});

// Get event type by slug (public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const eventType = await prisma.eventType.findUnique({
      where: { slug: req.params.slug },
      include: { user: { select: { name: true, email: true, timezone: true } } },
    });
    if (!eventType) return res.status(404).json({ error: 'Event type not found' });
    res.json(eventType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch event type' });
  }
});

// Create event type
router.post('/', async (req, res) => {
  try {
    const { name, slug, description, duration, color } = req.body;

    if (!name || !slug || !duration) {
      return res.status(400).json({ error: 'Name, slug, and duration are required' });
    }

    const existing = await prisma.eventType.findUnique({ where: { slug } });
    if (existing) {
      return res.status(400).json({ error: 'Slug already exists' });
    }

    const eventType = await prisma.eventType.create({
      data: {
        userId: DEFAULT_USER_ID,
        name,
        slug: slug.toLowerCase().replace(/\s+/g, '-'),
        description: description || null,
        duration: parseInt(duration),
        color: color || '#0069ff',
      },
    });
    res.status(201).json(eventType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event type' });
  }
});

// Update event type
router.put('/:id', async (req, res) => {
  try {
    const { name, slug, description, duration, color, isActive } = req.body;

    const eventType = await prisma.eventType.update({
      where: { id: parseInt(req.params.id) },
      data: {
        ...(name !== undefined && { name }),
        ...(slug !== undefined && { slug: slug.toLowerCase().replace(/\s+/g, '-') }),
        ...(description !== undefined && { description }),
        ...(duration !== undefined && { duration: parseInt(duration) }),
        ...(color !== undefined && { color }),
        ...(isActive !== undefined && { isActive }),
      },
    });
    res.json(eventType);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Slug already exists' });
    }
    res.status(500).json({ error: 'Failed to update event type' });
  }
});

// Delete event type
router.delete('/:id', async (req, res) => {
  try {
    await prisma.eventType.delete({
      where: { id: parseInt(req.params.id) },
    });
    res.json({ message: 'Event type deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event type' });
  }
});

module.exports = router;
