import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XMarkIcon, 
  PhoneIcon, 
  UserIcon,
  BuildingOfficeIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import apiClient from '../../services/api';

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCallInitiated?: (callData: any) => void;
  preselectedCustomer?: any;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  company?: string;
}

interface Campaign {
  id: string;
  name: string;
  description: string;
}

export default function CallModal({ 
  isOpen, 
  onClose, 
  onCallInitiated, 
  preselectedCustomer 
}: CallModalProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedCampaign, setSelectedCampaign] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [usePhoneNumber, setUsePhoneNumber] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      loadData();
      if (preselectedCustomer) {
        setSelectedCustomer(preselectedCustomer.id);
        setPhoneNumber(preselectedCustomer.phone);
      }
    }
  }, [isOpen, preselectedCustomer]);

  const loadData = async () => {
    try {
      const [customersData, campaignsData] = await Promise.all([
        apiClient.getCustomers(),
        apiClient.getCampaigns()
      ]);
      setCustomers(customersData || []);
      setCampaigns(campaignsData || []);
      if (campaignsData && campaignsData.length > 0) {
        setSelectedCampaign(campaignsData[0].id);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      setError('Failed to load customers and campaigns');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const callData: any = {
        priority,
        campaignId: selectedCampaign
      };

      if (usePhoneNumber && phoneNumber) {
        callData.phoneNumber = phoneNumber;
      } else if (selectedCustomer) {
        callData.customerId = selectedCustomer;
      } else {
        throw new Error('Please select a customer or enter a phone number');
      }

      const response = await apiClient.makeCall(callData);
      
      if (response.success) {
        onCallInitiated?.(response.call);
        handleClose();
      } else {
        throw new Error(response.error || 'Failed to initiate call');
      }
    } catch (error: any) {
      setError(error.message || 'Failed to initiate call');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedCustomer('');
    setSelectedCampaign('');
    setPhoneNumber('');
    setPriority('medium');
    setError('');
    setUsePhoneNumber(false);
    onClose();
  };

  const selectedCustomerData = customers.find(c => c.id === selectedCustomer);
  const selectedCampaignData = campaigns.find(c => c.id === selectedCampaign);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={handleClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-red-50 rounded-lg">
                    <PhoneIcon className="h-5 w-5 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Make a Call</h2>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <XMarkIcon className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              {/* Content */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                {/* Customer Selection Toggle */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-700">Call Type</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="callType"
                        checked={!usePhoneNumber}
                        onChange={() => setUsePhoneNumber(false)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Select Customer</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="callType"
                        checked={usePhoneNumber}
                        onChange={() => setUsePhoneNumber(true)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">Enter Phone Number</span>
                    </label>
                  </div>
                </div>

                {/* Customer Selection or Phone Number */}
                {!usePhoneNumber ? (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Select Customer</label>
                    <select
                      value={selectedCustomer}
                      onChange={(e) => setSelectedCustomer(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      required={!usePhoneNumber}
                    >
                      <option value="">Choose a customer...</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} - {customer.phone}
                        </option>
                      ))}
                    </select>
                    
                    {/* Selected Customer Info */}
                    {selectedCustomerData && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-2 mb-2">
                          <UserIcon className="h-4 w-4 text-gray-500" />
                          <span className="font-medium text-gray-900">{selectedCustomerData.name}</span>
                        </div>
                        <div className="flex items-center space-x-2 mb-1">
                          <PhoneIcon className="h-4 w-4 text-gray-500" />
                          <span className="text-sm text-gray-600">{selectedCustomerData.phone}</span>
                        </div>
                        {selectedCustomerData.company && (
                          <div className="flex items-center space-x-2">
                            <BuildingOfficeIcon className="h-4 w-4 text-gray-500" />
                            <span className="text-sm text-gray-600">{selectedCustomerData.company}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Phone Number</label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      required={usePhoneNumber}
                    />
                  </div>
                )}

                {/* Campaign Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Campaign</label>
                  <select
                    value={selectedCampaign}
                    onChange={(e) => setSelectedCampaign(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                    required
                  >
                    <option value="">Choose a campaign...</option>
                    {campaigns.map((campaign) => (
                      <option key={campaign.id} value={campaign.id}>
                        {campaign.name}
                      </option>
                    ))}
                  </select>
                  
                  {/* Selected Campaign Info */}
                  {selectedCampaignData && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">{selectedCampaignData.description}</p>
                    </div>
                  )}
                </div>

                {/* Priority Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <ClockIcon className="h-4 w-4 animate-spin" />
                        <span>Initiating...</span>
                      </>
                    ) : (
                      <>
                        <PhoneIcon className="h-4 w-4" />
                        <span>Make Call</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
