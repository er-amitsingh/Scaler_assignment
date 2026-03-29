const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.booking.deleteMany();
  await prisma.dateOverride.deleteMany();
  await prisma.availabilityRule.deleteMany();
  await prisma.availabilitySchedule.deleteMany();
  await prisma.eventType.deleteMany();
  await prisma.user.deleteMany();

  // Create default user
  const user = await prisma.user.create({
    data: {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      timezone: 'America/New_York',
    },
  });
  console.log('Created user:', user.name);

  // Create availability schedule
  const schedule = await prisma.availabilitySchedule.create({
    data: {
      userId: user.id,
      name: 'Working Hours',
      timezone: 'America/New_York',
      isDefault: true,
      rules: {
        create: [
          { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 2, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 3, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 4, startTime: '09:00', endTime: '17:00' },
          { dayOfWeek: 5, startTime: '09:00', endTime: '17:00' },
        ],
      },
    },
  });
  console.log('Created availability schedule:', schedule.name);

  // Create event types
  const eventTypes = await Promise.all([
    prisma.eventType.create({
      data: {
        userId: user.id,
        name: '30 Minute Meeting',
        slug: '30-minute-meeting',
        description: 'A quick 30-minute catch-up or discussion.',
        duration: 30,
        color: '#0069ff',
      },
    }),
    prisma.eventType.create({
      data: {
        userId: user.id,
        name: '60 Minute Meeting',
        slug: '60-minute-meeting',
        description: 'A detailed one-hour meeting for in-depth discussions.',
        duration: 60,
        color: '#7b2ff7',
      },
    }),
    prisma.eventType.create({
      data: {
        userId: user.id,
        name: '15 Minute Chat',
        slug: '15-minute-chat',
        description: 'A brief 15-minute introductory call.',
        duration: 15,
        color: '#ff6b00',
      },
    }),
  ]);
  console.log('Created event types:', eventTypes.map((e) => e.name).join(', '));

  // Create sample bookings
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const formatDate = (d) => d.toISOString().split('T')[0];

  // Ensure booking dates fall on weekdays
  const getNextWeekday = (d) => {
    const date = new Date(d);
    while (date.getDay() === 0 || date.getDay() === 6) {
      date.setDate(date.getDate() + 1);
    }
    return date;
  };

  const bookingDate1 = getNextWeekday(tomorrow);
  const bookingDate2 = getNextWeekday(dayAfter);

  const bookings = await Promise.all([
    prisma.booking.create({
      data: {
        eventTypeId: eventTypes[0].id,
        inviteeName: 'Alice Smith',
        inviteeEmail: 'alice@example.com',
        date: formatDate(bookingDate1),
        startTime: '10:00',
        endTime: '10:30',
        timezone: 'America/New_York',
      },
    }),
    prisma.booking.create({
      data: {
        eventTypeId: eventTypes[1].id,
        inviteeName: 'Bob Johnson',
        inviteeEmail: 'bob@example.com',
        date: formatDate(bookingDate2),
        startTime: '14:00',
        endTime: '15:00',
        timezone: 'America/New_York',
      },
    }),
    prisma.booking.create({
      data: {
        eventTypeId: eventTypes[2].id,
        inviteeName: 'Carol Williams',
        inviteeEmail: 'carol@example.com',
        date: formatDate(yesterday),
        startTime: '11:00',
        endTime: '11:15',
        timezone: 'America/New_York',
      },
    }),
  ]);
  console.log('Created bookings:', bookings.length);

  console.log('\nSeed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
