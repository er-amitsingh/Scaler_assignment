const express = require('express');
const prisma = require('../prisma');
const router = express.Router();

const DEFAULT_USER_ID = 1;

// Get available time slots for a date and event type
router.get('/available-slots', async (req, res) => {
  try {
    const { eventTypeId, date } = req.query;
    if (!eventTypeId || !date) {
      return res.status(400).json({ error: 'eventTypeId and date are required' });
    }

    const eventType = await prisma.eventType.findUnique({
      where: { id: parseInt(eventTypeId) },
    });
    if (!eventType) return res.status(404).json({ error: 'Event type not found' });

    // Get the user's default availability schedule
    const schedule = await prisma.availabilitySchedule.findFirst({
      where: { userId: eventType.userId, isDefault: true },
      include: { rules: true, dateOverrides: true },
    });
    if (!schedule) return res.json([]);

    // Check for date override
    const dateOverride = schedule.dateOverrides.find((o) => o.date === date);
    let startTime, endTime;

    if (dateOverride) {
      if (!dateOverride.startTime || !dateOverride.endTime) {
        return res.json([]); // Day is marked unavailable
      }
      startTime = dateOverride.startTime;
      endTime = dateOverride.endTime;
    } else {
      // Get day of week (0=Sunday)
      const dayOfWeek = new Date(date + 'T00:00:00').getDay();
      const rule = schedule.rules.find((r) => r.dayOfWeek === dayOfWeek);
      if (!rule) return res.json([]); // No availability for this day
      startTime = rule.startTime;
      endTime = rule.endTime;
    }

    // Generate slots
    const slots = generateTimeSlots(startTime, endTime, eventType.duration);

    // Get existing bookings for this date
    const existingBookings = await prisma.booking.findMany({
      where: {
        eventTypeId: parseInt(eventTypeId),
        date,
        status: 'scheduled',
      },
      select: { startTime: true },
    });
    const bookedTimes = new Set(existingBookings.map((b) => b.startTime));

    // Filter out booked slots
    const availableSlots = slots.filter((slot) => !bookedTimes.has(slot.startTime));

    res.json(availableSlots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch available slots' });
  }
});

// Create a booking
router.post('/', async (req, res) => {
  try {
    const { eventTypeId, inviteeName, inviteeEmail, date, startTime, endTime, timezone } = req.body;

    if (!eventTypeId || !inviteeName || !inviteeEmail || !date || !startTime || !endTime) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check for double booking
    const existing = await prisma.booking.findFirst({
      where: {
        eventTypeId: parseInt(eventTypeId),
        date,
        startTime,
        status: 'scheduled',
      },
    });
    if (existing) {
      return res.status(409).json({ error: 'This time slot is already booked' });
    }

    const booking = await prisma.booking.create({
      data: {
        eventTypeId: parseInt(eventTypeId),
        inviteeName,
        inviteeEmail,
        date,
        startTime,
        endTime,
        timezone: timezone || 'America/New_York',
      },
      include: {
        eventType: {
          include: { user: { select: { name: true, email: true } } },
        },
      },
    });
    res.status(201).json(booking);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'This time slot is already booked' });
    }
    console.error(error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Get all meetings (upcoming + past)
router.get('/meetings', async (req, res) => {
  try {
    const { status } = req.query;
    const today = new Date().toISOString().split('T')[0];

    const bookings = await prisma.booking.findMany({
      where: {
        eventType: { userId: DEFAULT_USER_ID },
        ...(status === 'upcoming' && {
          date: { gte: today },
          status: 'scheduled',
        }),
        ...(status === 'past' && {
          OR: [
            { date: { lt: today } },
            { status: 'cancelled' },
          ],
        }),
      },
      include: {
        eventType: { select: { name: true, duration: true, color: true, slug: true } },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
    res.json(bookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch meetings' });
  }
});

// Get single booking
router.get('/:id', async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        eventType: {
          include: { user: { select: { name: true, email: true } } },
        },
      },
    });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// Cancel a booking
router.patch('/:id/cancel', async (req, res) => {
  try {
    const booking = await prisma.booking.update({
      where: { id: parseInt(req.params.id) },
      data: { status: 'cancelled', cancelledAt: new Date() },
      include: {
        eventType: { select: { name: true, duration: true, color: true } },
      },
    });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

// Helper: Generate time slots
function generateTimeSlots(startTime, endTime, durationMinutes) {
  const slots = [];
  let [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);

  const startTotal = startHour * 60 + startMin;
  const endTotal = endHour * 60 + endMin;

  for (let time = startTotal; time + durationMinutes <= endTotal; time += durationMinutes) {
    const slotStartHour = Math.floor(time / 60);
    const slotStartMin = time % 60;
    const slotEndTime = time + durationMinutes;
    const slotEndHour = Math.floor(slotEndTime / 60);
    const slotEndMin = slotEndTime % 60;

    slots.push({
      startTime: `${String(slotStartHour).padStart(2, '0')}:${String(slotStartMin).padStart(2, '0')}`,
      endTime: `${String(slotEndHour).padStart(2, '0')}:${String(slotEndMin).padStart(2, '0')}`,
    });
  }
  return slots;
}

module.exports = router;
