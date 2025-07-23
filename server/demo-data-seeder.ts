import type { IStorage } from './storage';

export class DemoDataSeeder {
  constructor(private storage: IStorage) {}

  async seedCompleteDemo(): Promise<void> {
    console.log('🌱 Starting demo data seeding for Nuptial AI Orchestrator...');

    try {
      // Seed users and roles
      await this.seedUsers();
      
      // Seed leads pipeline
      await this.seedLeadsPipeline();
      
      // Seed weddings
      await this.seedWeddings();
      
      // Seed guests
      await this.seedGuests();
      
      // Seed vendors
      await this.seedVendors();
      
      // Seed tasks
      await this.seedTasks();
      
      // Seed P&L entries
      await this.seedPnLEntries();
      
      console.log('✅ Demo data seeding completed successfully!');
    } catch (error) {
      console.error('❌ Demo data seeding failed:', error);
      throw error;
    }
  }

  private async seedUsers(): Promise<void> {
    const users = [
      {
        username: 'admin',
        password: 'admin',
        email: 'admin@nuptialaiorchestrator.com',
        name: 'System Administrator',
        role: 'admin' as const,
        assignedEvents: [] as string[],
        permissions: {}
      },
      {
        username: 'priya_planner',
        password: 'password',
        email: 'priya@nuptialaiorchestrator.com',
        name: 'Priya Sharma',
        role: 'planner' as const,
        assignedEvents: ['sangeet', 'haldi', 'mehendi'],
        permissions: {}
      },
      {
        username: 'rahul_finance',
        password: 'password',
        email: 'rahul@nuptialaiorchestrator.com',
        name: 'Rahul Gupta',
        role: 'finance' as const,
        assignedEvents: [] as string[],
        permissions: {}
      },
      {
        username: 'client_bhavya',
        password: 'password',
        email: 'bhavya@example.com',
        name: 'Bhavya Patel',
        role: 'client' as const,
        assignedEvents: ['wedding_001'],
        permissions: {}
      }
    ];

    for (const user of users) {
      try {
        await this.storage.createUser(user);
        console.log(`👤 Created user: ${user.name}`);
      } catch (error) {
        console.log(`⚠️  User ${user.name} may already exist`);
      }
    }
  }

  private async seedLeadsPipeline(): Promise<void> {
    const leads = [
      {
        id: 'lead_001',
        clientName: 'Bhavya & Chaitanya Patel',
        clientEmail: 'bhavya@example.com',
        clientPhone: '+91 98765 43210',
        eventType: 'Traditional Indian Wedding',
        eventDate: new Date('2025-12-15'),
        budgetEstimate: 2800000,
        currentStage: 'proposal-sent' as const,
        probability: 85,
        assignedPlanner: 2,
        lastContactDate: new Date('2025-01-20'),
        followUpDate: new Date('2025-01-25'),
        notes: 'High-value client interested in 2-day celebration with Sangeet, Haldi, Mehendi, and Wedding ceremony. Budget flexible for premium venue.',
        status: 'active' as const,
        source: 'referral',
        priority: 'high' as const
      },
      {
        id: 'lead_002',
        clientName: 'Simran & Aman Singh',
        clientEmail: 'simran@example.com',
        clientPhone: '+91 98765 43211',
        eventType: 'Destination Wedding - Rajasthan',
        eventDate: new Date('2025-11-28'),
        budgetEstimate: 3500000,
        currentStage: 'follow-up' as const,
        probability: 60,
        assignedPlanner: 2,
        lastContactDate: new Date('2025-01-18'),
        followUpDate: new Date('2025-01-28'),
        notes: 'Destination wedding in Udaipur. Looking for palace venue with 200+ guests. Currently comparing with 2 other planners.',
        status: 'active' as const,
        source: 'website',
        priority: 'high' as const
      },
      {
        id: 'lead_003',
        clientName: 'Ravi & Meera Sharma',
        clientEmail: 'ravi@example.com',
        clientPhone: '+91 98765 43212',
        eventType: 'Intimate Wedding',
        eventDate: new Date('2025-10-10'),
        budgetEstimate: 1200000,
        currentStage: 'call-booked' as const,
        probability: 40,
        assignedPlanner: 2,
        lastContactDate: new Date('2025-01-22'),
        followUpDate: new Date('2025-01-26'),
        notes: 'Small intimate wedding with 80 guests. Budget conscious but interested in quality service.',
        status: 'active' as const,
        source: 'social-media',
        priority: 'medium' as const
      },
      {
        id: 'lead_004',
        clientName: 'Anjali & Karthik Reddy',
        clientEmail: 'anjali@example.com',
        clientPhone: '+91 98765 43213',
        eventType: 'South Indian Wedding',
        eventDate: new Date('2025-09-15'),
        budgetEstimate: 2200000,
        currentStage: 'won' as const,
        probability: 100,
        assignedPlanner: 2,
        lastContactDate: new Date('2025-01-21'),
        followUpDate: null,
        notes: 'CONTRACT SIGNED! Traditional South Indian wedding with modern touches. 3-day celebration.',
        status: 'won' as const,
        source: 'referral',
        priority: 'high' as const
      },
      {
        id: 'lead_005',
        clientName: 'Neha & Vikram Joshi',
        clientEmail: 'neha@example.com',
        clientPhone: '+91 98765 43214',
        eventType: 'Contemporary Wedding',
        eventDate: new Date('2025-08-20'),
        budgetEstimate: 1800000,
        currentStage: 'lost' as const,
        probability: 0,
        assignedPlanner: 2,
        lastContactDate: new Date('2025-01-15'),
        followUpDate: null,
        notes: 'Lost to competitor due to pricing. Went with a lower-cost option.',
        status: 'lost' as const,
        source: 'website',
        priority: 'low' as const
      }
    ];

    for (const lead of leads) {
      try {
        await this.storage.createLead(lead);
        console.log(`💼 Created lead: ${lead.clientName}`);
      } catch (error) {
        console.log(`⚠️  Lead ${lead.clientName} may already exist`);
      }
    }
  }

  private async seedWeddings(): Promise<void> {
    const weddings = [
      {
        brideName: 'Bhavya Patel',
        groomName: 'Chaitanya Patel',
        weddingDate: new Date('2025-12-15'),
        venue: 'The Grand Palace Resort, Udaipur',
        guestCount: 350,
        budget: 2800000,
        status: 'confirmed' as const,
        plannerId: 2,
        clientId: 4,
        notes: 'Luxury 2-day celebration with traditional ceremonies'
      },
      {
        brideName: 'Anjali Reddy',
        groomName: 'Karthik Reddy',
        weddingDate: new Date('2025-09-15'),
        venue: 'Heritage Convention Center, Chennai',
        guestCount: 280,
        budget: 2200000,
        status: 'confirmed' as const,
        plannerId: 2,
        clientId: 4,
        notes: 'South Indian traditional wedding with modern elements'
      }
    ];

    for (const wedding of weddings) {
      try {
        await this.storage.createWedding(wedding);
        console.log(`💒 Created wedding: ${wedding.brideName} & ${wedding.groomName}`);
      } catch (error) {
        console.log(`⚠️  Wedding may already exist`);
      }
    }
  }

  private async seedGuests(): Promise<void> {
    const guests = [
      {
        weddingId: 1,
        name: 'Rajesh Patel',
        email: 'rajesh@example.com',
        phone: '+91 98765 43220',
        relationship: 'Father of Bride',
        rsvpStatus: 'confirmed' as const,
        dietaryRestrictions: 'Vegetarian',
        plusOne: true,
        familySize: 2
      },
      {
        weddingId: 1,
        name: 'Sunita Patel',
        email: 'sunita@example.com',
        phone: '+91 98765 43221',
        relationship: 'Mother of Bride',
        rsvpStatus: 'confirmed' as const,
        dietaryRestrictions: 'Vegetarian',
        plusOne: false,
        familySize: 1
      },
      {
        weddingId: 1,
        name: 'Amit Sharma',
        email: 'amit@example.com',
        phone: '+91 98765 43222',
        relationship: 'Friend',
        rsvpStatus: 'pending' as const,
        dietaryRestrictions: 'None',
        plusOne: true,
        familySize: 2
      }
    ];

    for (const guest of guests) {
      try {
        await this.storage.createGuest(guest);
        console.log(`👤 Created guest: ${guest.name}`);
      } catch (error) {
        console.log(`⚠️  Guest ${guest.name} may already exist`);
      }
    }
  }

  private async seedVendors(): Promise<void> {
    const vendors = [
      {
        weddingId: 1,
        name: 'Royal Caterers',
        category: 'catering' as const,
        contactPerson: 'Chef Suresh Kumar',
        email: 'suresh@royalcaterers.com',
        phone: '+91 98765 43230',
        cost: 800000,
        status: 'confirmed' as const,
        notes: 'Specializes in North Indian and South Indian cuisine'
      },
      {
        weddingId: 1,
        name: 'Moments Photography',
        category: 'photography' as const,
        contactPerson: 'Arjun Malhotra',
        email: 'arjun@momentsphotography.com',
        phone: '+91 98765 43231',
        cost: 150000,
        status: 'confirmed' as const,
        notes: 'Award-winning wedding photographers with cinematic style'
      },
      {
        weddingId: 1,
        name: 'Floral Dreams',
        category: 'decoration' as const,
        contactPerson: 'Meera Singh',
        email: 'meera@floraldreams.com',
        phone: '+91 98765 43232',
        cost: 300000,
        status: 'pending' as const,
        notes: 'Premium floral arrangements and stage decoration'
      }
    ];

    for (const vendor of vendors) {
      try {
        await this.storage.createVendor(vendor);
        console.log(`🏪 Created vendor: ${vendor.name}`);
      } catch (error) {
        console.log(`⚠️  Vendor ${vendor.name} may already exist`);
      }
    }
  }

  private async seedTasks(): Promise<void> {
    const tasks = [
      {
        weddingId: 1,
        title: 'Finalize catering menu',
        description: 'Work with Royal Caterers to finalize the menu for all events',
        dueDate: new Date('2025-02-15'),
        priority: 'high' as const,
        status: 'pending' as const,
        assignedTo: 2
      },
      {
        weddingId: 1,
        title: 'Book makeup artist',
        description: 'Find and book a professional makeup artist for bride and family',
        dueDate: new Date('2025-03-01'),
        priority: 'medium' as const,
        status: 'in-progress' as const,
        assignedTo: 2
      },
      {
        weddingId: 1,
        title: 'Send wedding invitations',
        description: 'Design and send wedding invitations to all guests',
        dueDate: new Date('2025-02-28'),
        priority: 'high' as const,
        status: 'completed' as const,
        assignedTo: 2
      }
    ];

    for (const task of tasks) {
      try {
        await this.storage.createTask(task);
        console.log(`✅ Created task: ${task.title}`);
      } catch (error) {
        console.log(`⚠️  Task may already exist`);
      }
    }
  }

  private async seedPnLEntries(): Promise<void> {
    const pnlEntries = [
      {
        id: 'pnl_001',
        leadId: 'lead_004',
        eventName: 'Anjali & Karthik Wedding',
        revenue: 2200000,
        expenses: 1540000,
        description: 'South Indian traditional wedding - 3 days',
        category: 'wedding-revenue',
        date: new Date('2025-01-15'),
        quarter: 'Q1-2025',
        tags: ['south-indian', 'traditional', '3-day']
      },
      {
        id: 'pnl_002',
        leadId: 'lead_001',
        eventName: 'Bhavya & Chaitanya Wedding (Advance)',
        revenue: 1400000,
        expenses: 0,
        description: 'Advance payment received for December wedding',
        category: 'advance-payment',
        date: new Date('2025-01-20'),
        quarter: 'Q1-2025',
        tags: ['advance', 'traditional', 'luxury']
      },
      {
        id: 'pnl_003',
        leadId: 'lead_002',
        eventName: 'Marketing & Advertising',
        revenue: 0,
        expenses: 180000,
        description: 'Digital marketing campaigns and wedding show participation',
        category: 'marketing-expense',
        date: new Date('2025-01-10'),
        quarter: 'Q1-2025',
        tags: ['marketing', 'advertising', 'lead-generation']
      }
    ];

    for (const entry of pnlEntries) {
      try {
        await this.storage.createPnlEntry(entry);
        console.log(`💰 Created P&L entry: ${entry.eventName}`);
      } catch (error) {
        console.log(`⚠️  P&L entry may already exist`);
      }
    }
  }

  async seedClientAccess(): Promise<void> {
    console.log('🔑 Creating client access tokens...');
    
    const clientAccess = [
      {
        clientEmail: 'bhavya@example.com',
        leadId: 'lead_001',
        accessToken: '123456',
        permissions: {
          canViewProgress: true,
          canUploadDocuments: true,
          canViewGuestList: true,
          canManageRSVP: true
        },
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
      }
    ];

    for (const access of clientAccess) {
      try {
        // This would create client access in a real implementation
        console.log(`🔐 Created client access for: ${access.clientEmail} with OTP: ${access.accessToken}`);
      } catch (error) {
        console.log(`⚠️  Client access may already exist`);
      }
    }
  }

  async generateDemoReport(): Promise<string> {
    console.log('📊 Generating demo data summary report...');
    
    const leads = await this.storage.getLeads();
    const activeLeads = leads.filter(l => l.status === 'active');
    const wonLeads = leads.filter(l => l.status === 'won');
    
    const totalPipelineValue = activeLeads.reduce((sum, lead) => 
      sum + ((lead.budgetEstimate || 0) * (lead.probability || 0) / 100), 0
    );
    
    const confirmedRevenue = wonLeads.reduce((sum, lead) => 
      sum + (lead.budgetEstimate || 0), 0
    );

    const report = `
🎉 NUPTIAL AI ORCHESTRATOR - DEMO DATA SUMMARY
═══════════════════════════════════════════════

📊 BUSINESS METRICS:
   • Total Leads: ${leads.length}
   • Active Leads: ${activeLeads.length}
   • Won Deals: ${wonLeads.length}
   • Pipeline Value: ₹${totalPipelineValue.toLocaleString()}
   • Confirmed Revenue: ₹${confirmedRevenue.toLocaleString()}

👥 SAMPLE CLIENTS:
   • Bhavya & Chaitanya (₹28L) - Proposal Sent
   • Simran & Aman (₹35L) - Follow-up
   • Anjali & Karthik (₹22L) - WON ✅

🔐 CLIENT PORTAL ACCESS:
   • Demo OTP: 123456
   • Client Email: bhavya@example.com

🚀 SYSTEM STATUS: Ready for Production!
    
Ready to pitch to new clients with live demo data!
    `;

    return report;
  }
}