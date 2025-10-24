export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  company?: string;
  status: 'active' | 'inactive';
  tags: string[];
  lastContact: Date;
  callHistory: Call[];
  sentimentScore: number; // 0-100
  lifetimeValue: number;
  avatar?: string;
  location?: string;
}

export interface Call {
  id: string;
  customerId: string;
  customerName: string;
  campaign: string;
  status: 'closed' | 'follow-up' | 'handover' | 'in-progress' | 'scheduled';
  outcome: string;
  duration: number; // in seconds
  transcript: string;
  recording?: string;
  aiConfidence: number; // 0-100
  tags: string[];
  notes: string;
  scheduledAt: Date;
  completedAt?: Date;
  sentimentAnalysis: 'positive' | 'neutral' | 'negative';
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  script: string;
  targetAudience: {
    segments: string[];
    filters: Record<string, any>;
  };
  status: 'active' | 'paused' | 'completed' | 'draft';
  metrics: {
    totalCalls: number;
    successRate: number;
    avgDuration: number;
    revenue: number;
  };
  createdAt: Date;
  priority: 'high' | 'medium' | 'low';
}

export interface DashboardMetrics {
  totalCallsToday: number;
  totalCallsWeek: number;
  totalCallsMonth: number;
  successRate: number;
  avgDuration: number;
  revenueImpact: number;
  callsByStatus: {
    closed: number;
    followUp: number;
    handover: number;
    inProgress: number;
  };
  activeCalls: Call[];
}