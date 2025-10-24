import { Customer, Call, Campaign, DashboardMetrics } from '../types';

export const mockCustomers: Customer[] = [
  {
    id: 'cust_001',
    name: 'Sarah Johnson',
    phone: '+1 (555) 123-4567',
    email: 'sarah.johnson@techcorp.com',
    company: 'TechCorp Solutions',
    status: 'active',
    tags: ['premium', 'enterprise'],
    lastContact: new Date('2024-01-15T10:30:00'),
    callHistory: [],
    sentimentScore: 85,
    lifetimeValue: 125000,
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
    location: 'New York, NY'
  },
  {
    id: 'cust_002',
    name: 'Michael Chen',
    phone: '+1 (555) 234-5678',
    email: 'mchen@globalfinance.com',
    company: 'Global Finance Group',
    status: 'active',
    tags: ['financial', 'high-value'],
    lastContact: new Date('2024-01-14T14:15:00'),
    callHistory: [],
    sentimentScore: 72,
    lifetimeValue: 280000,
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150',
    location: 'Chicago, IL'
  },
  {
    id: 'cust_003',
    name: 'Emily Rodriguez',
    phone: '+1 (555) 345-6789',
    email: 'emily.r@healthplus.org',
    company: 'HealthPlus Medical',
    status: 'active',
    tags: ['healthcare', 'compliance'],
    lastContact: new Date('2024-01-13T09:45:00'),
    callHistory: [],
    sentimentScore: 91,
    lifetimeValue: 98000,
    avatar: 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=150',
    location: 'Los Angeles, CA'
  },
  {
    id: 'cust_004',
    name: 'David Thompson',
    phone: '+1 (555) 456-7890',
    email: 'dthompson@retailmax.com',
    company: 'RetailMax Inc',
    status: 'inactive',
    tags: ['retail', 'seasonal'],
    lastContact: new Date('2023-12-20T16:20:00'),
    callHistory: [],
    sentimentScore: 58,
    lifetimeValue: 45000,
    avatar: 'https://images.pexels.com/photos/1300402/pexels-photo-1300402.jpeg?auto=compress&cs=tinysrgb&w=150',
    location: 'Dallas, TX'
  },
  {
    id: 'cust_005',
    name: 'Lisa Wang',
    phone: '+1 (555) 567-8901',
    email: 'lwang@innovatetech.io',
    company: 'InnovateTech Startup',
    status: 'active',
    tags: ['startup', 'tech'],
    lastContact: new Date('2024-01-16T11:00:00'),
    callHistory: [],
    sentimentScore: 88,
    lifetimeValue: 75000,
    avatar: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=150',
    location: 'San Francisco, CA'
  }
];

export const mockCalls: Call[] = [
  {
    id: 'call_001',
    customerId: 'cust_001',
    customerName: 'Sarah Johnson',
    campaign: 'Q1 Enterprise Outreach',
    status: 'closed',
    outcome: 'Meeting scheduled for product demo',
    duration: 420,
    transcript: 'Customer showed strong interest in our enterprise solution. Discussed pricing and implementation timeline. Scheduled follow-up demo for next week.',
    aiConfidence: 92,
    tags: ['interested', 'demo-scheduled'],
    notes: 'High-value prospect, very engaged throughout call',
    scheduledAt: new Date('2024-01-15T10:30:00'),
    completedAt: new Date('2024-01-15T10:37:00'),
    sentimentAnalysis: 'positive'
  },
  {
    id: 'call_002',
    customerId: 'cust_002',
    customerName: 'Michael Chen',
    campaign: 'Financial Services Premium',
    status: 'follow-up',
    outcome: 'Requested detailed pricing proposal',
    duration: 580,
    transcript: 'Customer is evaluating multiple vendors. Showed strong interest but needs board approval. Requested comprehensive proposal with ROI analysis.',
    aiConfidence: 78,
    tags: ['proposal-requested', 'board-approval'],
    notes: 'Send proposal by Friday, follow up next week',
    scheduledAt: new Date('2024-01-14T14:15:00'),
    completedAt: new Date('2024-01-14T14:24:40'),
    sentimentAnalysis: 'neutral'
  },
  {
    id: 'call_003',
    customerId: 'cust_003',
    customerName: 'Emily Rodriguez',
    campaign: 'Healthcare Compliance Suite',
    status: 'handover',
    outcome: 'Complex compliance requirements',
    duration: 720,
    transcript: 'Customer has specific HIPAA compliance needs that require technical expertise. Interested in solution but needs detailed technical consultation.',
    aiConfidence: 65,
    tags: ['compliance', 'technical-consultation'],
    notes: 'Schedule with technical sales specialist',
    scheduledAt: new Date('2024-01-13T09:45:00'),
    completedAt: new Date('2024-01-13T09:57:00'),
    sentimentAnalysis: 'neutral'
  },
  {
    id: 'call_004',
    customerId: 'cust_005',
    customerName: 'Lisa Wang',
    campaign: 'Startup Growth Package',
    status: 'in-progress',
    outcome: 'Currently discussing features',
    duration: 0,
    transcript: 'Call in progress...',
    aiConfidence: 0,
    tags: ['in-progress'],
    notes: '',
    scheduledAt: new Date('2024-01-16T11:00:00'),
    sentimentAnalysis: 'neutral'
  }
];

export const mockCampaigns: Campaign[] = [
  {
    id: 'camp_001',
    name: 'Q1 Enterprise Outreach',
    description: 'Target large enterprise customers for our premium solution suite',
    script: 'Hello [customer_name], I hope you\'re doing well. I\'m calling from [company] regarding our enterprise automation platform that could significantly improve your operational efficiency...',
    targetAudience: {
      segments: ['enterprise', 'technology'],
      filters: { lifetimeValue: { min: 100000 }, companySize: 'large' }
    },
    status: 'active',
    metrics: {
      totalCalls: 145,
      successRate: 68,
      avgDuration: 485,
      revenue: 2450000
    },
    createdAt: new Date('2024-01-01T00:00:00'),
    priority: 'high'
  },
  {
    id: 'camp_002',
    name: 'Financial Services Premium',
    description: 'Specialized outreach for financial sector compliance solutions',
    script: 'Good morning [customer_name]. I\'m reaching out regarding our compliance automation platform specifically designed for financial institutions...',
    targetAudience: {
      segments: ['financial', 'compliance'],
      filters: { industry: 'financial', complianceNeeds: true }
    },
    status: 'active',
    metrics: {
      totalCalls: 89,
      successRate: 72,
      avgDuration: 520,
      revenue: 1890000
    },
    createdAt: new Date('2024-01-05T00:00:00'),
    priority: 'high'
  },
  {
    id: 'camp_003',
    name: 'Healthcare Compliance Suite',
    description: 'HIPAA-compliant solutions for healthcare organizations',
    script: 'Hello [customer_name], I understand the unique compliance challenges in healthcare. Our HIPAA-certified platform...',
    targetAudience: {
      segments: ['healthcare', 'compliance'],
      filters: { industry: 'healthcare', hipaaRequired: true }
    },
    status: 'active',
    metrics: {
      totalCalls: 67,
      successRate: 61,
      avgDuration: 610,
      revenue: 980000
    },
    createdAt: new Date('2024-01-08T00:00:00'),
    priority: 'medium'
  },
  {
    id: 'camp_004',
    name: 'Startup Growth Package',
    description: 'Affordable solutions for growing startups and SMBs',
    script: 'Hi [customer_name], I know how important scalable solutions are for growing companies. Our startup package...',
    targetAudience: {
      segments: ['startup', 'smb'],
      filters: { companySize: 'small', growthStage: 'scaling' }
    },
    status: 'paused',
    metrics: {
      totalCalls: 34,
      successRate: 45,
      avgDuration: 320,
      revenue: 285000
    },
    createdAt: new Date('2024-01-10T00:00:00'),
    priority: 'low'
  }
];

export const mockDashboardMetrics: DashboardMetrics = {
  totalCallsToday: 47,
  totalCallsWeek: 312,
  totalCallsMonth: 1248,
  successRate: 64.5,
  avgDuration: 487, // seconds
  revenueImpact: 5605000,
  callsByStatus: {
    closed: 28,
    followUp: 12,
    handover: 5,
    inProgress: 2
  },
  activeCalls: mockCalls.filter(call => call.status === 'in-progress')
};