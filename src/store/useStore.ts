import { create } from 'zustand';
import { Customer, Call, Campaign, DashboardMetrics } from '../types';
import { mockCustomers, mockCalls, mockCampaigns, mockDashboardMetrics } from '../data/mockData';

interface AppState {
  // Data
  customers: Customer[];
  calls: Call[];
  campaigns: Campaign[];
  dashboardMetrics: DashboardMetrics;
  
  // UI State
  selectedCustomers: string[];
  activeTab: string;
  searchQuery: string;
  
  // Actions
  setCustomers: (customers: Customer[]) => void;
  setCalls: (calls: Call[]) => void;
  setCampaigns: (campaigns: Campaign[]) => void;
  setDashboardMetrics: (metrics: DashboardMetrics) => void;
  setSelectedCustomers: (ids: string[]) => void;
  setActiveTab: (tab: string) => void;
  setSearchQuery: (query: string) => void;
  updateCallStatus: (callId: string, status: Call['status'], notes?: string) => void;
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomers: (ids: string[]) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial data
  customers: mockCustomers,
  calls: mockCalls,
  campaigns: mockCampaigns,
  dashboardMetrics: mockDashboardMetrics,
  
  // UI State
  selectedCustomers: [],
  activeTab: 'dashboard',
  searchQuery: '',
  
  // Actions
  setCustomers: (customers) => set({ customers }),
  setCalls: (calls) => set({ calls }),
  setCampaigns: (campaigns) => set({ campaigns }),
  setDashboardMetrics: (dashboardMetrics) => set({ dashboardMetrics }),
  setSelectedCustomers: (selectedCustomers) => set({ selectedCustomers }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  
  updateCallStatus: (callId, status, notes) => {
    const calls = get().calls.map(call => 
      call.id === callId 
        ? { ...call, status, notes: notes || call.notes, completedAt: new Date() }
        : call
    );
    set({ calls });
  },
  
  addCustomer: (customerData) => {
    const newCustomer: Customer = {
      ...customerData,
      id: `cust_${Date.now()}`,
      callHistory: [],
    };
    set(state => ({ customers: [...state.customers, newCustomer] }));
  },
  
  updateCustomer: (id, updates) => {
    set(state => ({
      customers: state.customers.map(customer =>
        customer.id === id ? { ...customer, ...updates } : customer
      )
    }));
  },
  
  deleteCustomers: (ids) => {
    set(state => ({
      customers: state.customers.filter(customer => !ids.includes(customer.id)),
      selectedCustomers: []
    }));
  },
}));