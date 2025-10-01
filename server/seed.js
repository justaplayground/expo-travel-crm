const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create sample destinations
  const destinations = await Promise.all([
    prisma.destination.upsert({
      where: { id: 'paris' },
      update: {},
      create: {
        id: 'paris',
        name: 'Paris',
        country: 'France',
        description: 'The City of Light',
        popular: true
      }
    }),
    prisma.destination.upsert({
      where: { id: 'london' },
      update: {},
      create: {
        id: 'london',
        name: 'London',
        country: 'United Kingdom',
        description: 'Historic capital of England',
        popular: true
      }
    }),
    prisma.destination.upsert({
      where: { id: 'tokyo' },
      update: {},
      create: {
        id: 'tokyo',
        name: 'Tokyo',
        country: 'Japan',
        description: 'Modern metropolis with ancient traditions',
        popular: true
      }
    }),
    prisma.destination.upsert({
      where: { id: 'bali' },
      update: {},
      create: {
        id: 'bali',
        name: 'Bali',
        country: 'Indonesia',
        description: 'Tropical paradise island',
        popular: true
      }
    }),
    prisma.destination.upsert({
      where: { id: 'dubai' },
      update: {},
      create: {
        id: 'dubai',
        name: 'Dubai',
        country: 'United Arab Emirates',
        description: 'Ultra-modern city in the desert',
        popular: true
      }
    })
  ]);

  console.log('✅ Destinations created');

  // Create sample agent profile
  const agentProfile = await prisma.profile.upsert({
    where: { userId: 'admin@local.dev' },
    update: {},
    create: {
      userId: 'admin@local.dev',
      fullName: 'Local Admin',
      phone: '+1 (555) 123-4567',
      agencyName: 'Travel Dreams Agency'
    }
  });

  console.log('✅ Agent profile created');

  // Create sample clients
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        agentId: agentProfile.id,
        fullName: 'John Smith',
        email: 'john.smith@email.com',
        phone: '+1 (555) 111-2222',
        status: 'active',
        tags: ['VIP', 'Business'],
        notes: 'Prefers luxury accommodations',
        preferences: {
          accommodation: 'luxury',
          activities: ['sightseeing', 'fine dining']
        }
      }
    }),
    prisma.client.create({
      data: {
        agentId: agentProfile.id,
        fullName: 'Sarah Johnson',
        email: 'sarah.j@email.com',
        phone: '+1 (555) 333-4444',
        status: 'lead',
        tags: ['Family', 'Budget'],
        notes: 'Looking for family-friendly destinations',
        preferences: {
          accommodation: 'mid-range',
          activities: ['family activities', 'beaches']
        }
      }
    }),
    prisma.client.create({
      data: {
        agentId: agentProfile.id,
        fullName: 'Mike Wilson',
        email: 'mike.wilson@email.com',
        phone: '+1 (555) 555-6666',
        status: 'active',
        tags: ['Adventure', 'Solo'],
        notes: 'Adventure seeker, loves outdoor activities',
        preferences: {
          accommodation: 'budget',
          activities: ['hiking', 'adventure sports']
        }
      }
    }),
    prisma.client.create({
      data: {
        agentId: agentProfile.id,
        fullName: 'Emily Davis',
        email: 'emily.davis@email.com',
        phone: '+1 (555) 777-8888',
        status: 'inactive',
        tags: ['Romance', 'Luxury'],
        notes: 'Honeymoon specialist',
        preferences: {
          accommodation: 'luxury',
          activities: ['romantic dinners', 'spa treatments']
        }
      }
    })
  ]);

  console.log('✅ Clients created');

  // Create sample bookings
  const bookings = await Promise.all([
    prisma.booking.create({
      data: {
        agentId: agentProfile.id,
        clientId: clients[0].id,
        destinationId: destinations[0].id, // Paris
        status: 'confirmed',
        bookingReference: 'BK001',
        tripStartDate: new Date('2024-06-15'),
        tripEndDate: new Date('2024-06-22'),
        totalAmount: 3500.00,
        depositAmount: 1000.00,
        notes: 'Luxury Paris package with 5-star hotel'
      }
    }),
    prisma.booking.create({
      data: {
        agentId: agentProfile.id,
        clientId: clients[1].id,
        destinationId: destinations[3].id, // Bali
        status: 'inquiry',
        bookingReference: 'BK002',
        tripStartDate: new Date('2024-07-10'),
        tripEndDate: new Date('2024-07-20'),
        totalAmount: 2800.00,
        depositAmount: 500.00,
        notes: 'Family vacation package'
      }
    }),
    prisma.booking.create({
      data: {
        agentId: agentProfile.id,
        clientId: clients[2].id,
        destinationId: destinations[2].id, // Tokyo
        status: 'completed',
        bookingReference: 'BK003',
        tripStartDate: new Date('2024-03-01'),
        tripEndDate: new Date('2024-03-10'),
        totalAmount: 2200.00,
        depositAmount: 2200.00,
        notes: 'Adventure tour completed successfully'
      }
    })
  ]);

  console.log('✅ Bookings created');

  // Create sample commissions
  const commissions = await Promise.all([
    prisma.commission.create({
      data: {
        agentId: agentProfile.id,
        bookingId: bookings[0].id,
        amount: 350.00,
        commissionRate: 10.0,
        status: 'pending',
        expectedDate: new Date('2024-07-01'),
        notes: 'Paris booking commission'
      }
    }),
    prisma.commission.create({
      data: {
        agentId: agentProfile.id,
        bookingId: bookings[1].id,
        amount: 280.00,
        commissionRate: 10.0,
        status: 'pending',
        expectedDate: new Date('2024-08-01'),
        notes: 'Bali booking commission'
      }
    }),
    prisma.commission.create({
      data: {
        agentId: agentProfile.id,
        bookingId: bookings[2].id,
        amount: 220.00,
        commissionRate: 10.0,
        status: 'received',
        expectedDate: new Date('2024-04-01'),
        receivedDate: new Date('2024-04-05'),
        notes: 'Tokyo booking commission - received'
      }
    })
  ]);

  console.log('✅ Commissions created');

  // Create sample tasks
  const tasks = await Promise.all([
    prisma.task.create({
      data: {
        agentId: agentProfile.id,
        clientId: clients[0].id,
        title: 'Follow up on Paris booking',
        description: 'Check if client needs any additional services for their Paris trip',
        dueDate: new Date('2024-05-15'),
        priority: 'high',
        status: 'pending'
      }
    }),
    prisma.task.create({
      data: {
        agentId: agentProfile.id,
        clientId: clients[1].id,
        title: 'Send Bali itinerary',
        description: 'Prepare and send detailed itinerary for family vacation',
        dueDate: new Date('2024-06-01'),
        priority: 'medium',
        status: 'pending'
      }
    }),
    prisma.task.create({
      data: {
        agentId: agentProfile.id,
        title: 'Update commission tracking',
        description: 'Review and update commission tracking spreadsheet',
        dueDate: new Date('2024-04-30'),
        priority: 'low',
        status: 'completed',
        completedAt: new Date('2024-04-25')
      }
    })
  ]);

  console.log('✅ Tasks created');

  // Create sample interactions
  const interactions = await Promise.all([
    prisma.interaction.create({
      data: {
        agentId: agentProfile.id,
        clientId: clients[0].id,
        type: 'call',
        subject: 'Initial consultation',
        notes: 'Discussed travel preferences and budget. Client interested in luxury European destinations.',
        interactionDate: new Date('2024-01-15')
      }
    }),
    prisma.interaction.create({
      data: {
        agentId: agentProfile.id,
        clientId: clients[1].id,
        type: 'email',
        subject: 'Bali package inquiry',
        notes: 'Client inquired about family-friendly Bali packages. Sent initial proposal.',
        interactionDate: new Date('2024-02-20')
      }
    }),
    prisma.interaction.create({
      data: {
        agentId: agentProfile.id,
        clientId: clients[2].id,
        type: 'meeting',
        subject: 'Trip planning meeting',
        notes: 'In-person meeting to plan adventure activities in Tokyo. Client very excited about the trip.',
        interactionDate: new Date('2024-02-10')
      }
    })
  ]);

  console.log('✅ Interactions created');

  console.log('🎉 Database seeding completed successfully!');
  console.log(`📊 Created:`);
  console.log(`   - ${destinations.length} destinations`);
  console.log(`   - 1 agent profile`);
  console.log(`   - ${clients.length} clients`);
  console.log(`   - ${bookings.length} bookings`);
  console.log(`   - ${commissions.length} commissions`);
  console.log(`   - ${tasks.length} tasks`);
  console.log(`   - ${interactions.length} interactions`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
