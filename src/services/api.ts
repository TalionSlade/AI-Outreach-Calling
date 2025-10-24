// API client for backend services
const API_BASE_URL = import.meta.env.PROD 
  ? 'https://your-backend-url.com' 
  : 'http://localhost:3000';

const WS_BASE_URL = import.meta.env.PROD 
  ? 'wss://your-backend-url.com' 
  : 'ws://localhost:3000';

interface CallData {
  customerId?: string;
  campaignId?: string;
  phoneNumber?: string;
  priority?: 'high' | 'medium' | 'low';
}

interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: string;
}

class ApiClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;

  // HTTP API methods
  async get(endpoint: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api${endpoint}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`GET ${endpoint} failed:`, error);
      throw error;
    }
  }

  async post(endpoint: string, data: any): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/api${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`POST ${endpoint} failed:`, error);
      throw error;
    }
  }

  // WebSocket connection
  connectWebSocket(
    onMessage?: (data: WebSocketMessage) => void, 
    onError?: (error: Event) => void
  ): void {
    try {
      this.ws = new WebSocket(WS_BASE_URL);
      
      this.ws.onopen = () => {
        console.log('🔌 Connected to backend WebSocket');
        this.reconnectAttempts = 0;
        
        // Subscribe to call updates
        this.ws?.send(JSON.stringify({ type: 'subscribe_calls' }));
        this.ws?.send(JSON.stringify({ type: 'subscribe_metrics' }));
      };

      this.ws.onmessage = (event: MessageEvent) => {
        try {
          const data = JSON.parse(event.data);
          if (onMessage) onMessage(data);
        } catch (error) {
          console.error('WebSocket message parse error:', error);
        }
      };

      this.ws.onerror = (error: Event) => {
        console.error('WebSocket error:', error);
        if (onError) onError(error);
      };

      this.ws.onclose = () => {
        console.log('🔌 WebSocket connection closed');
        this.attemptReconnect(onMessage, onError);
      };

    } catch (error) {
      console.error('WebSocket connection failed:', error);
      if (onError) onError(error as Event);
    }
  }

  private attemptReconnect(
    onMessage?: (data: WebSocketMessage) => void, 
    onError?: (error: Event) => void
  ): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`🔄 Attempting to reconnect WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connectWebSocket(onMessage, onError);
      }, 2000 * this.reconnectAttempts); // Exponential backoff
    } else {
      console.error('❌ Max WebSocket reconnection attempts reached');
    }
  }

  disconnectWebSocket(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  // API Methods
  async getCustomers(): Promise<any> {
    return this.get('/customers');
  }

  async getCustomer(id: string): Promise<any> {
    return this.get(`/customers/${id}`);
  }

  async getCampaigns(): Promise<any> {
    return this.get('/campaigns');
  }

  async getCalls(filters: Record<string, string> = {}): Promise<any> {
    const queryParams = new URLSearchParams(filters).toString();
    return this.get(`/calls${queryParams ? '?' + queryParams : ''}`);
  }

  async getCall(id: string): Promise<any> {
    return this.get(`/calls/${id}`);
  }

  async makeCall(callData: CallData): Promise<any> {
    return this.post('/calls/make', callData);
  }

  async getDashboardMetrics(): Promise<any> {
    return this.get('/dashboard/metrics');
  }

  async getCallQueue(): Promise<any> {
    return this.get('/calls/queue');
  }

  async healthCheck(): Promise<any> {
    return this.get('/health');
  }
}

// Create singleton instance
const apiClient = new ApiClient();

export default apiClient;
