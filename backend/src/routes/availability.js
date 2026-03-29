const express = require('express');
const prisma = require('../prisma');
const router = express.Router();

const DEFAULT_USER_ID = 1;

// Get all availability schedules
router.get('/', async (req, res) => {
  try {
    const schedules = await prisma.availabilitySchedule.findMany({
      where: { userId: DEFAULT_USER_ID },
      include: {
        rules: { orderBy: { dayOfWeek: 'asc' } },
        dateOverrides: true,
      },
    });
    res.json(schedules);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
});

// Get default schedule
router.get('/default', async (req, res) => {
  try {
    const schedule = await prisma.availabilitySchedule.findFirst({
      where: { userId: DEFAULT_USER_ID, isDefault: true },
      include: {
        rules: { orderBy: { dayOfWeek: 'asc' } },
        dateOverrides: true,
      },
    });
    if (!schedule) return res.status(404).json({ error: 'No default schedule found' });
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
});

// Get availability for a specific user (public, for booking page)
router.get('/user/:userId', async (req, res) => {
  try {
    const schedule = await prisma.availabilitySchedule.findFirst({
      where: { userId: parseInt(req.params.userId), isDefault: true },
      include: {
        rules: { orderBy: { dayOfWeek: 'asc' } },
        dateOverrides: true,
      },
    });
    if (!schedule) return res.status(404).json({ error: 'No schedule found' });
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch availability' });
  }
});

// Update availability schedule (rules)
router.put('/:id', async (req, res) => {
  try {
    const { name, timezone, rules } = req.body;
    const scheduleId = parseInt(req.params.id);

    // Update schedule metadata
    await prisma.availabilitySchedule.update({
      where: { id: scheduleId },
      data: {
        ...(name !== undefined && { name }),
        ...(timezone !== undefined && { timezone }),
      },
    });

    // Replace rules if provided
    if (rules) {
      await prisma.availabilityRule.deleteMany({ where: { scheduleId } });
      await prisma.availabilityRule.createMany({
        data: rules.map((rule) => ({
          scheduleId,
          dayOfWeek: rule.dayOfWeek,
          startTime: rule.startTime,
          endTime: rule.endTime,
        })),
      });
    }

    const updated = await prisma.availabilitySchedule.findUnique({
      where: { id: scheduleId },
      include: {
        rules: { orderBy: { dayOfWeek: 'asc' } },
        dateOverrides: true,
      },
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update availability' });
  }
});

// Add date override
router.post('/:id/overrides', async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;
    const scheduleId = parseInt(req.params.id);

    // Remove existing override for the date
    await prisma.dateOverride.deleteMany({
      where: { scheduleId, date },
    });

    const override = await prisma.dateOverride.create({
      data: { scheduleId, date, startTime: startTime || null, endTime: endTime || null },
    });
    res.status(201).json(override);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add date override' });
  }
});

// Delete date override
router.delete('/overrides/:id', async (req, res) => {
  try {
    await prisma.dateOverride.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Override deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete override' });
  }
});

module.exports = router;
