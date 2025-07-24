import { Storage } from './storage';
import { v4 as uuidv4 } from 'uuid';

export class DemoDataSeeder {
  constructor(private storage: Storage) {}

  async seedAllData() {
    console.log('Starting demo data seeding...');
    
    // Clear existing data
    await this.clearExistingData();
    
    // Seed data in order
    await this.seedUsers();
    await this.seedWeddings();
    await this.seedEvents();
    await this.seedGuests();
    await this.seedVendors();
    await this.seedTasks();
    await this.seedFiles();
    await this.seedLeads();
    await this.seedPnLEntries();
    await this.seedSecurityAlerts();
    await this.seedScreenshotLogs();
    await this.seedClientActivity();
    
    console.log('Demo data seeding completed!');
  }

  private async clearExistingData() {
    // Note: In a real implementation, this would clear database tables
    console.log('Clearing existing demo data...');
  }

  private async seedUsers() {
    const users = [
      {
        id: uuidv4(),
        name: 'Pankhury Sharma',
        email: 'pankhury@psplweddings.com',
        role: 'admin',
        password: 'admin123',
        assignedEvents: [],
        permissions: {},
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      },
      {
        id: uuidv4(),
        name: 'Arjun Patel',
        email: 'arjun@psplweddings.com',
        role: 'planner',
        password: 'planner123',
        assignedEvents: ['wedding-1', 'wedding-2'],
        permissions: {},
        createdAt: new Date().toISOString(),
        lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
      },
      {
        id: uuidv4(),
        name: 'Priya Singh',
        email: 'priya@psplweddings.com',
        role: 'finance',
        password: 'finance123',
        assignedEvents: [],
        permissions: {},
        createdAt: new Date().toISOString(),
        lastLogin: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1 day ago
      },
      {
        id: uuidv4(),
        name: 'Rahul Kumar',
        email: 'rahul@psplweddings.com',
        role: 'viewer',
        password: 'viewer123',
        assignedEvents: [],
        permissions: {},
        createdAt: new Date().toISOString(),
        lastLogin: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString() // 2 days ago
      },
      {
        id: uuidv4(),
        name: 'Bhavya Sharma',
        email: 'bhavya@example.com',
        role: 'client',
        password: '123456',
        assignedEvents: ['wedding-1'],
        permissions: {},
        createdAt: new Date().toISOString(),
        lastLogin: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() // 6 hours ago
      },
      {
        id: uuidv4(),
        name: 'Ravi Mehta',
        email: 'ravi@example.com',
        role: 'client',
        password: '123456',
        assignedEvents: ['wedding-2'],
        permissions: {},
        createdAt: new Date().toISOString(),
        lastLogin: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString() // 12 hours ago
      }
    ];

    console.log(`Seeding ${users.length} users...`);
    // In real implementation: await this.storage.createUsers(users);
  }

  private async seedWeddings() {
    const weddings = [
      {
        id: 'wedding-1',
        clientId: 'bhavya-id',
        plannerId: 'arjun-id',
        groomName: 'Arjun Sharma',
        brideName: 'Bhavya Patel',
        weddingDate: '2025-12-15',
        venue: 'Taj Palace, Udaipur',
        guestCount: 350,
        budget: 2500000,
        status: 'planning',
        createdAt: new Date().toISOString(),
        notes: 'Luxury destination wedding with traditional Rajasthani themes'
      },
      {
        id: 'wedding-2',
        clientId: 'ravi-id',
        plannerId: 'arjun-id',
        groomName: 'Ravi Mehta',
        brideName: 'Sanya Gupta',
        weddingDate: '2026-02-20',
        venue: 'Goa Marriott Resort',
        guestCount: 200,
        budget: 1800000,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        notes: 'Beach wedding with Indo-Western fusion elements'
      }
    ];

    console.log(`Seeding ${weddings.length} weddings...`);
    // In real implementation: await this.storage.createWeddings(weddings);
  }

  private async seedEvents() {
    const events = [
      // Wedding 1 Events
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        name: 'Haldi Ceremony',
        date: '2025-12-13',
        time: '10:00',
        venue: 'Taj Palace Garden',
        description: 'Traditional turmeric ceremony',
        status: 'planned'
      },
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        name: 'Mehendi & Sangeet',
        date: '2025-12-14',
        time: '17:00',
        venue: 'Taj Palace Ballroom',
        description: 'Henna ceremony followed by musical evening',
        status: 'planned'
      },
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        name: 'Wedding Ceremony',
        date: '2025-12-15',
        time: '18:00',
        venue: 'Taj Palace Courtyard',
        description: 'Main wedding ceremony with fire rituals',
        status: 'planned'
      },
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        name: 'Reception',
        date: '2025-12-15',
        time: '20:00',
        venue: 'Taj Palace Grand Hall',
        description: 'Grand reception dinner',
        status: 'planned'
      }
    ];

    console.log(`Seeding ${events.length} events...`);
    // In real implementation: await this.storage.createEvents(events);
  }

  private async seedGuests() {
    const guests = [];
    const guestNames = [
      'Amit Sharma', 'Pooja Patel', 'Vikram Singh', 'Neha Gupta',
      'Rajesh Kumar', 'Anjali Mehta', 'Suresh Agarwal', 'Kavita Jain',
      'Manoj Verma', 'Sunita Kapoor', 'Deepak Malhotra', 'Richa Sinha'
    ];

    for (let i = 0; i < guestNames.length; i++) {
      guests.push({
        id: uuidv4(),
        weddingId: 'wedding-1',
        name: guestNames[i],
        email: `${guestNames[i].toLowerCase().replace(' ', '.')}@example.com`,
        phone: `+91-98765${String(43210 + i).padStart(5, '0')}`,
        category: i < 6 ? 'family' : 'friend',
        rsvpStatus: ['confirmed', 'pending', 'declined'][i % 3] as 'confirmed' | 'pending' | 'declined',
        dietaryRequirements: i % 3 === 0 ? 'vegetarian' : i % 3 === 1 ? 'non-vegetarian' : 'vegan',
        familySize: Math.floor(Math.random() * 4) + 1,
        accommodation: i < 8 ? 'required' : 'not_required',
        createdAt: new Date().toISOString()
      });
    }

    console.log(`Seeding ${guests.length} guests...`);
    // In real implementation: await this.storage.createGuests(guests);
  }

  private async seedVendors() {
    const vendors = [
      {
        id: uuidv4(),
        name: 'Royal Caterers Udaipur',
        category: 'catering',
        contact: 'chef@royalcaterers.com',
        phone: '+91-98765-12345',
        rating: 4.8,
        priceRange: 'premium',
        location: 'Udaipur, Rajasthan',
        services: ['Traditional Rajasthani cuisine', 'Live cooking stations', 'Dessert counter'],
        status: 'preferred',
        notes: 'Excellent for destination weddings'
      },
      {
        id: uuidv4(),
        name: 'Lens & Light Photography',
        category: 'photography',
        contact: 'bookings@lenslight.com',
        phone: '+91-98765-23456',
        rating: 4.9,
        priceRange: 'premium',
        location: 'Mumbai, Maharashtra',
        services: ['Wedding photography', 'Cinematic videos', 'Drone shots'],
        status: 'confirmed',
        notes: 'Award-winning wedding photographers'
      },
      {
        id: uuidv4(),
        name: 'Floral Dreams Decor',
        category: 'decoration',
        contact: 'design@floraldreams.com',
        phone: '+91-98765-34567',
        rating: 4.7,
        priceRange: 'premium',
        location: 'Delhi, NCR',
        services: ['Floral arrangements', 'Stage decoration', 'Lighting design'],
        status: 'pending',
        notes: 'Specializes in royal themes'
      }
    ];

    console.log(`Seeding ${vendors.length} vendors...`);
    // In real implementation: await this.storage.createVendors(vendors);
  }

  private async seedTasks() {
    const tasks = [
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        title: 'Finalize catering menu',
        description: 'Review and approve the final menu with Royal Caterers',
        assignedTo: 'arjun-id',
        priority: 'high' as const,
        status: 'pending' as const,
        dueDate: '2025-08-15',
        category: 'catering',
        createdAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        title: 'Book photographer for pre-wedding shoot',
        description: 'Schedule and confirm pre-wedding photography session',
        assignedTo: 'arjun-id',
        priority: 'medium' as const,
        status: 'in_progress' as const,
        dueDate: '2025-08-20',
        category: 'photography',
        createdAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        title: 'Send RSVP reminders',
        description: 'Follow up with guests who haven\'t responded to RSVP',
        assignedTo: 'priya-id',
        priority: 'high' as const,
        status: 'pending' as const,
        dueDate: '2025-08-10',
        category: 'guest_management',
        createdAt: new Date().toISOString()
      }
    ];

    console.log(`Seeding ${tasks.length} tasks...`);
    // In real implementation: await this.storage.createTasks(tasks);
  }

  private async seedFiles() {
    const files = [
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        name: 'Venue Contract - Taj Palace.pdf',
        type: 'contract',
        size: 524288, // 512KB
        uploadedBy: 'arjun-id',
        uploadedAt: new Date().toISOString(),
        url: '/uploads/venue-contract-taj-palace.pdf'
      },
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        name: 'Catering Menu Options.pdf',
        type: 'menu',
        size: 1048576, // 1MB
        uploadedBy: 'arjun-id',
        uploadedAt: new Date().toISOString(),
        url: '/uploads/catering-menu-options.pdf'
      },
      {
        id: uuidv4(),
        weddingId: 'wedding-1',
        name: 'Guest List Final.xlsx',
        type: 'guest_list',
        size: 32768, // 32KB
        uploadedBy: 'priya-id',
        uploadedAt: new Date().toISOString(),
        url: '/uploads/guest-list-final.xlsx'
      }
    ];

    console.log(`Seeding ${files.length} files...`);
    // In real implementation: await this.storage.createFiles(files);
  }

  private async seedLeads() {
    const leads = [
      {
        id: uuidv4(),
        contactName: 'Amit & Priya Sharma',
        email: 'amit.priya@example.com',
        phone: '+91-98765-11111',
        weddingDate: '2026-03-15',
        venue: 'Jaipur, Rajasthan',
        guestCount: 400,
        budget: 3000000,
        source: 'referral',
        stage: 'proposal_sent' as const,
        priority: 'high' as const,
        assignedTo: 'arjun-id',
        lastContact: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        followUpDate: '2025-08-05',
        notes: 'Luxury destination wedding, very interested in our premium package',
        createdAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        contactName: 'Rahul & Sanya Gupta',
        email: 'rahul.sanya@example.com',
        phone: '+91-98765-22222',
        weddingDate: '2026-01-20',
        venue: 'Goa',
        guestCount: 250,
        budget: 2000000,
        source: 'website',
        stage: 'call_booked' as const,
        priority: 'medium' as const,
        assignedTo: 'arjun-id',
        lastContact: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        followUpDate: '2025-08-08',
        notes: 'Beach wedding concept, budget conscious',
        createdAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        contactName: 'Vikram & Neha Patel',
        email: 'vikram.neha@example.com',
        phone: '+91-98765-33333',
        weddingDate: '2026-05-10',
        venue: 'Udaipur, Rajasthan',
        guestCount: 500,
        budget: 4000000,
        source: 'social_media',
        stage: 'new' as const,
        priority: 'high' as const,
        assignedTo: 'arjun-id',
        lastContact: new Date().toISOString(),
        followUpDate: '2025-08-02',
        notes: 'Royal wedding theme, very high budget, immediate follow-up required',
        createdAt: new Date().toISOString()
      }
    ];

    console.log(`Seeding ${leads.length} leads...`);
    // In real implementation: await this.storage.createLeads(leads);
  }

  private async seedPnLEntries() {
    const pnlEntries = [
      {
        id: uuidv4(),
        leadId: 'lead-1',
        description: 'Wedding planning services - Amit & Priya Sharma',
        amount: 300000,
        type: 'revenue' as const,
        category: 'planning_fee',
        date: '2025-07-01',
        status: 'confirmed' as const,
        createdAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        leadId: 'lead-1',
        description: 'Vendor coordination costs',
        amount: -50000,
        type: 'expense' as const,
        category: 'operational',
        date: '2025-07-05',
        status: 'confirmed' as const,
        createdAt: new Date().toISOString()
      },
      {
        id: uuidv4(),
        leadId: 'lead-2',
        description: 'Beach wedding planning - Rahul & Sanya',
        amount: 200000,
        type: 'revenue' as const,
        category: 'planning_fee',
        date: '2025-07-15',
        status: 'pending' as const,
        createdAt: new Date().toISOString()
      }
    ];

    console.log(`Seeding ${pnlEntries.length} P&L entries...`);
    // In real implementation: await this.storage.createPnLEntries(pnlEntries);
  }

  private async seedSecurityAlerts() {
    const alerts = [
      {
        id: uuidv4(),
        userId: 'rahul-id',
        alertType: 'suspicious_activity',
        severity: 'medium' as const,
        message: 'Multiple failed login attempts detected',
        resolved: false,
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
        resolvedAt: null,
        resolvedBy: null
      },
      {
        id: uuidv4(),
        userId: 'priya-id',
        alertType: 'unusual_access_pattern',
        severity: 'low' as const,
        message: 'User accessed system outside normal hours',
        resolved: true,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        resolvedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
        resolvedBy: 'pankhury-id'
      }
    ];

    console.log(`Seeding ${alerts.length} security alerts...`);
    // In real implementation: await this.storage.createSecurityAlerts(alerts);
  }

  private async seedScreenshotLogs() {
    const screenshots = [
      {
        id: uuidv4(),
        userId: 'rahul-id',
        userName: 'Rahul Kumar',
        screenName: 'Dashboard - Leads Management',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        triggerType: 'auto' as const,
        aiFlag: 'clean' as const,
        reviewed: true,
        reviewedBy: 'pankhury-id',
        notes: 'Standard work activity detected'
      },
      {
        id: uuidv4(),
        userId: 'priya-id',
        userName: 'Priya Singh',
        screenName: 'Financial Dashboard',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
        triggerType: 'manual' as const,
        aiFlag: 'moderate' as const,
        reviewed: false,
        reviewedBy: null,
        notes: null
      },
      {
        id: uuidv4(),
        userId: 'arjun-id',
        userName: 'Arjun Patel',
        screenName: 'Client Portal Access',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
        triggerType: 'alert' as const,
        aiFlag: 'red_flag' as const,
        reviewed: false,
        reviewedBy: null,
        notes: null
      }
    ];

    console.log(`Seeding ${screenshots.length} screenshot logs...`);
    // In real implementation: await this.storage.createScreenshotLogs(screenshots);
  }

  private async seedClientActivity() {
    const activities = [
      {
        id: uuidv4(),
        userId: 'bhavya-id',
        action: 'login',
        pageUrl: '/client/dashboard',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
        metadata: { userAgent: 'Mozilla/5.0...', ipAddress: '192.168.1.100' }
      },
      {
        id: uuidv4(),
        userId: 'bhavya-id',
        action: 'rsvp_update',
        pageUrl: '/client/rsvp',
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45 minutes ago
        metadata: { guestCount: 8, dietaryPreferences: 'vegetarian' }
      },
      {
        id: uuidv4(),
        userId: 'ravi-id',
        action: 'document_upload',
        pageUrl: '/client/documents',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        metadata: { fileName: 'guest-list.xlsx', fileSize: 45678 }
      }
    ];

    console.log(`Seeding ${activities.length} client activities...`);
    // In real implementation: await this.storage.createClientActivities(activities);
  }
}

export default DemoDataSeeder;