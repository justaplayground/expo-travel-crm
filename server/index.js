const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:8081',
  credentials: true
}));
app.use(express.json());

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    // Check if user already exists
    const existingUser = await prisma.profile.findFirst({
      where: { userId: email }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user profile
    const profile = await prisma.profile.create({
      data: {
        userId: email,
        fullName: fullName,
        // Store hashed password in a simple way for this mock
        // In production, you'd have a separate users table
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: profile.id, 
        email: email, 
        fullName: fullName 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      user: {
        id: profile.id,
        email: email,
        full_name: fullName,
        created_at: profile.createdAt,
        updated_at: profile.updatedAt
      },
      access_token: token,
      token_type: 'bearer',
      expires_in: 86400
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // For mock purposes, accept any password for existing users
    // In production, you'd verify the password hash
    const profile = await prisma.profile.findFirst({
      where: { userId: email }
    });

    if (!profile) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: profile.id, 
        email: email, 
        fullName: profile.fullName 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      user: {
        id: profile.id,
        email: email,
        full_name: profile.fullName,
        created_at: profile.createdAt,
        updated_at: profile.updatedAt
      },
      access_token: token,
      token_type: 'bearer',
      expires_in: 86400
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Profile routes
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const profile = await prisma.profile.findFirst({
      where: { userId: req.user.email }
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
  try {
    const { fullName, phone, agencyName } = req.body;

    const profile = await prisma.profile.update({
      where: { userId: req.user.email },
      data: {
        fullName: fullName || undefined,
        phone: phone || undefined,
        agencyName: agencyName || undefined,
      }
    });

    res.json(profile);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clients routes
app.get('/api/clients', authenticateToken, async (req, res) => {
  try {
    const clients = await prisma.client.findMany({
      where: { agentId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json(clients);
  } catch (error) {
    console.error('Clients fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/clients', authenticateToken, async (req, res) => {
  try {
    const { fullName, email, phone, status, tags, notes, preferences } = req.body;

    const client = await prisma.client.create({
      data: {
        agentId: req.user.id,
        fullName,
        email: email || null,
        phone: phone || null,
        status: status || 'lead',
        tags: tags || [],
        notes: notes || '',
        preferences: preferences || {}
      }
    });

    res.json(client);
  } catch (error) {
    console.error('Client creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/clients/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, phone, status, tags, notes, preferences } = req.body;

    const client = await prisma.client.update({
      where: { 
        id: id,
        agentId: req.user.id // Ensure user can only update their own clients
      },
      data: {
        fullName: fullName || undefined,
        email: email || undefined,
        phone: phone || undefined,
        status: status || undefined,
        tags: tags || undefined,
        notes: notes || undefined,
        preferences: preferences || undefined,
      }
    });

    res.json(client);
  } catch (error) {
    console.error('Client update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/clients/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.client.delete({
      where: { 
        id: id,
        agentId: req.user.id // Ensure user can only delete their own clients
      }
    });

    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Client deletion error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Destinations routes
app.get('/api/destinations', authenticateToken, async (req, res) => {
  try {
    const destinations = await prisma.destination.findMany({
      orderBy: { name: 'asc' }
    });

    res.json(destinations);
  } catch (error) {
    console.error('Destinations fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Bookings routes
app.get('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { agentId: req.user.id },
      include: {
        client: {
          select: { fullName: true }
        },
        destination: {
          select: { name: true, country: true }
        }
      },
      orderBy: { tripStartDate: 'desc' }
    });

    // Transform the data to match the expected format
    const transformedBookings = bookings.map(booking => ({
      ...booking,
      clients: { full_name: booking.client.fullName },
      destinations: booking.destination ? {
        name: booking.destination.name,
        country: booking.destination.country
      } : null
    }));

    res.json(transformedBookings);
  } catch (error) {
    console.error('Bookings fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const {
      clientId,
      destinationId,
      status,
      bookingReference,
      tripStartDate,
      tripEndDate,
      totalAmount,
      depositAmount,
      notes
    } = req.body;

    const booking = await prisma.booking.create({
      data: {
        agentId: req.user.id,
        clientId,
        destinationId: destinationId || null,
        status: status || 'inquiry',
        bookingReference: bookingReference || null,
        tripStartDate: tripStartDate ? new Date(tripStartDate) : null,
        tripEndDate: tripEndDate ? new Date(tripEndDate) : null,
        totalAmount: totalAmount || 0,
        depositAmount: depositAmount || 0,
        notes: notes || ''
      }
    });

    res.json(booking);
  } catch (error) {
    console.error('Booking creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Commissions routes
app.get('/api/commissions', authenticateToken, async (req, res) => {
  try {
    const commissions = await prisma.commission.findMany({
      where: { agentId: req.user.id },
      include: {
        booking: {
          select: {
            bookingReference: true,
            client: {
              select: { fullName: true }
            }
          }
        }
      },
      orderBy: { expectedDate: 'desc' }
    });

    // Transform the data to match the expected format
    const transformedCommissions = commissions.map(commission => ({
      ...commission,
      bookings: commission.booking ? {
        booking_reference: commission.booking.bookingReference,
        clients: { full_name: commission.booking.client.fullName }
      } : null
    }));

    res.json(transformedCommissions);
  } catch (error) {
    console.error('Commissions fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/commissions', authenticateToken, async (req, res) => {
  try {
    const {
      bookingId,
      amount,
      commissionRate,
      status,
      expectedDate,
      receivedDate,
      notes
    } = req.body;

    const commission = await prisma.commission.create({
      data: {
        agentId: req.user.id,
        bookingId: bookingId || null,
        amount: amount || 0,
        commissionRate: commissionRate || 0,
        status: status || 'pending',
        expectedDate: expectedDate ? new Date(expectedDate) : null,
        receivedDate: receivedDate ? new Date(receivedDate) : null,
        notes: notes || ''
      }
    });

    res.json(commission);
  } catch (error) {
    console.error('Commission creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Tasks routes
app.get('/api/tasks', authenticateToken, async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      where: { agentId: req.user.id },
      include: {
        client: {
          select: { fullName: true }
        }
      },
      orderBy: { dueDate: 'desc' }
    });

    res.json(tasks);
  } catch (error) {
    console.error('Tasks fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/tasks', authenticateToken, async (req, res) => {
  try {
    const {
      clientId,
      title,
      description,
      dueDate,
      priority,
      status
    } = req.body;

    const task = await prisma.task.create({
      data: {
        agentId: req.user.id,
        clientId: clientId || null,
        title,
        description: description || '',
        dueDate: dueDate ? new Date(dueDate) : null,
        priority: priority || 'medium',
        status: status || 'pending'
      }
    });

    res.json(task);
  } catch (error) {
    console.error('Task creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Dashboard stats route
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const agentId = req.user.id;

    const [clientsCount, activeBookingsCount, pendingCommissions, pendingTasksCount] = await Promise.all([
      prisma.client.count({
        where: { agentId }
      }),
      prisma.booking.count({
        where: { 
          agentId,
          status: { in: ['inquiry', 'confirmed'] }
        }
      }),
      prisma.commission.aggregate({
        where: { 
          agentId,
          status: 'pending'
        },
        _sum: { amount: true }
      }),
      prisma.task.count({
        where: { 
          agentId,
          status: 'pending'
        }
      })
    ]);

    const pendingCommissionsTotal = pendingCommissions._sum.amount || 0;

    res.json({
      totalClients: clientsCount,
      activeBookings: activeBookingsCount,
      pendingCommissions: pendingCommissionsTotal,
      pendingTasks: pendingTasksCount,
      monthlyRevenue: pendingCommissionsTotal
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Mock server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  await prisma.$disconnect();
  process.exit(0);
});
