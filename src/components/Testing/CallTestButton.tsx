import React, { useState } from 'react';
import { PhoneIcon, CheckCircleIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import apiClient from '../../services/api';

interface CallTestButtonProps {
  className?: string;
}

export default function CallTestButton({ className = '' }: CallTestButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const testCall = async () => {
    setIsLoading(true);
    setResult(null);

    try {
      // First test the backend connection
      const health = await apiClient.healthCheck();
      console.log('Backend health:', health);

      // Make a test call
      const callData = {
        phoneNumber: '+1555TEST123',
        priority: 'medium' as const,
      };

      const response = await apiClient.makeCall(callData);
      
      if (response.success) {
        setResult({
          type: 'success',
          message: `Call initiated! ID: ${response.call.id.substring(0, 8)}... Status: ${response.call.status}`
        });
      } else {
        throw new Error(response.error || 'Failed to initiate call');
      }

    } catch (error: any) {
      console.error('Test call failed:', error);
      setResult({
        type: 'error',
        message: error.message || 'Failed to connect to backend'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <button
        onClick={testCall}
        disabled={isLoading}
        className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
      >
        <PhoneIcon className={`h-4 w-4 ${isLoading ? 'animate-pulse' : ''}`} />
        <span>{isLoading ? 'Testing...' : 'Test Backend Call'}</span>
      </button>

      {result && (
        <div className={`flex items-center space-x-2 p-2 rounded-lg text-sm ${
          result.type === 'success' 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {result.type === 'success' ? (
            <CheckCircleIcon className="h-4 w-4" />
          ) : (
            <ExclamationTriangleIcon className="h-4 w-4" />
          )}
          <span>{result.message}</span>
        </div>
      )}
    </div>
  );
}
