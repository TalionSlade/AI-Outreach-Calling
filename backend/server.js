import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { addMinutes, subMinutes, subHours, subDays } from 'date-fns';
import twilio from 'twilio';

// Load environment variables
dotenv.config();

// Initialize Twilio client
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Configuration for call mode (can be toggled via API)
let useRealCalls = true; // Set to true to use Twilio, false for simulation

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json());

// In-memory data store (replace with database later)
let customers = [];
let calls = [];
let campaigns = [];
let callQueue = [];

// Mock data for testing
const initializeMockData = () => {
  // Mock customers
  customers = [
    {
      id: uuidv4(),
      name: 'Tyson ',
      phone: '+917044774814',
      email: 'tyson@example.com',
      company: 'TechCorp Inc',
      status: 'active',
      tags: ['high-value', 'decision-maker'],
      lastContact: subDays(new Date(), 5),
      callHistory: [],
      sentimentScore: 85,
      lifetimeValue: 50000,
      location: 'New York, NY'
    },
    {
      id: uuidv4(),
      name: 'Rahul Johnson',
      phone: '+919150530572',
      email: 'Rahul.johnson@example.com',
      company: 'StartupXYZ',
      status: 'active',
      tags: ['warm-lead', 'interested'],
      lastContact: subDays(new Date(), 2),
      callHistory: [],
      sentimentScore: 72,
      lifetimeValue: 25000,
      location: 'San Francisco, CA'
    },
    {
      id: uuidv4(),
      name: 'Michael Brown',
      phone: '+1234567892',
      email: 'michael.brown@example.com',
      company: 'Enterprise Solutions',
      status: 'active',
      tags: ['follow-up', 'budget-approved'],
      lastContact: subDays(new Date(), 1),
      callHistory: [],
      sentimentScore: 91,
      lifetimeValue: 75000,
      location: 'Chicago, IL'
    }
  ];

  // Mock campaigns
  campaigns = [
    {
      id: uuidv4(),
      name: 'Q4 Sales Outreach',
      description: 'End-of-year sales push targeting enterprise clients',
      script: 'Hi {customerName}, I am calling from Big Bankto discuss our Q4 financial solutions...',
      targetAudience: {
        segments: ['enterprise', 'high-value'],
        filters: { lifetimeValue: { min: 30000 } }
      },
      status: 'active',
      metrics: {
        totalCalls: 156,
        successRate: 68.2,
        avgDuration: 245,
        revenue: 2400000
      },
      createdAt: subDays(new Date(), 30),
      priority: 'high'
    },
    {
      id: uuidv4(),
      name: 'New Product Launch',
      description: 'Introduction of new investment products',
      script: 'Hello {customerName}, I wanted to personally reach out about our new investment opportunities...',
      targetAudience: {
        segments: ['existing-clients', 'investment-interested'],
        filters: { sentimentScore: { min: 70 } }
      },
      status: 'active',
      metrics: {
        totalCalls: 89,
        successRate: 45.3,
        avgDuration: 180,
        revenue: 890000
      },
      createdAt: subDays(new Date(), 15),
      priority: 'medium'
    }
  ];

  console.log('✅ Mock data initialized');
  console.log(`📊 Customers: ${customers.length}, Campaigns: ${campaigns.length}`);
};

// WebSocket connection handling
wss.on('connection', (ws) => {
  console.log('📱 New WebSocket connection established');
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      console.log('📨 Received message:', data.type);
      
      // Handle different message types
      switch (data.type) {
        case 'subscribe_calls':
          ws.callSubscription = true;
          break;
        case 'subscribe_metrics':
          ws.metricsSubscription = true;
          break;
      }
    } catch (error) {
      console.error('❌ WebSocket message error:', error);
    }
  });
  
  ws.on('close', () => {
    console.log('📱 WebSocket connection closed');
  });
});

// Broadcast to all connected WebSocket clients
const broadcast = (type, data) => {
  const message = JSON.stringify({ type, data, timestamp: new Date() });
  wss.clients.forEach(client => {
    if (client.readyState === client.OPEN) {
      client.send(message);
    }
  });
};

// Real Twilio call functions
const makeRealCall = async (callId, phoneNumber) => {
  const call = calls.find(c => c.id === callId);
  if (!call) return;

  try {
    console.log(`📞 Initiating real call to ${phoneNumber} using Twilio Studio Flow`);
    
    // Update call status to dialing
    call.status = 'dialing';
    broadcast('call_status_update', {
      callId: call.id,
      status: call.status,
      message: 'Initiating Twilio Studio Flow...',
      call: call
    });

    // Execute Twilio Studio Flow
    const execution = await twilioClient.studio.v2.flows(process.env.TWILIO_FLOW_SID)
      .executions
      .create({
        to: phoneNumber,
        from: process.env.TWILIO_PHONE_NUMBER,
        parameters: {
          callId: callId,
          customerName: call.customerName,
          campaign: call.campaign
        }
      });

    console.log(`✅ Twilio execution started: ${execution.sid}`);
    
    // Store Twilio execution ID for tracking
    call.twilioExecutionSid = execution.sid;
    call.status = 'ringing';
    call.startTime = new Date();
    
    broadcast('call_status_update', {
      callId: call.id,
      status: call.status,
      message: `Call initiated via Twilio Studio Flow (${execution.sid})`,
      call: call,
      twilioExecutionSid: execution.sid
    });

    // Start monitoring the call execution
    monitorTwilioExecution(callId, execution.sid);

  } catch (error) {
    console.error('❌ Error making Twilio call:', error);
    
    call.status = 'failed';
    call.outcome = 'Failed to connect';
    call.notes = `Twilio error: ${error.message}`;
    call.completedAt = new Date();
    
    broadcast('call_status_update', {
      callId: call.id,
      status: call.status,
      message: `Call failed: ${error.message}`,
      call: call,
      error: error.message
    });
  }
};

// Monitor Twilio execution status
const monitorTwilioExecution = async (callId, executionSid) => {
  const call = calls.find(c => c.id === callId);
  if (!call) return;

  try {
    // Check execution status every 5 seconds
    const checkStatus = async () => {
      const execution = await twilioClient.studio.v2.flows(process.env.TWILIO_FLOW_SID)
        .executions(executionSid)
        .fetch();

      console.log(`📊 Call ${callId} status: ${execution.status}`);

      switch (execution.status) {
        case 'active':
          call.status = 'in-progress';
          broadcast('call_status_update', {
            callId: call.id,
            status: call.status,
            message: 'Call is in progress',
            call: call
          });
          // Continue monitoring
          setTimeout(checkStatus, 5000);
          break;

        case 'ended':
          // Call completed successfully
          await handleTwilioCallCompletion(call, execution);
          break;

        case 'failed':
          call.status = 'failed';
          call.outcome = 'Call failed';
          call.notes = `Twilio execution failed: ${execution.status}`;
          call.completedAt = new Date();
          
          broadcast('call_status_update', {
            callId: call.id,
            status: call.status,
            message: 'Call failed',
            call: call
          });
          break;

        default:
          // Continue monitoring for other statuses
          setTimeout(checkStatus, 5000);
      }
    };

    // Start monitoring after a short delay
    setTimeout(checkStatus, 3000);

  } catch (error) {
    console.error('❌ Error monitoring Twilio execution:', error);
    call.status = 'failed';
    call.outcome = 'Monitoring failed';
    call.completedAt = new Date();
  }
};

// Handle call completion from Twilio
const handleTwilioCallCompletion = async (call, execution) => {
  try {
    // Fetch execution steps to get more details
    const steps = await twilioClient.studio.v2.flows(process.env.TWILIO_FLOW_SID)
      .executions(execution.sid)
      .steps
      .list();

    console.log(`📞 Call completed for ${call.customerName}, fetching details...`);

    // Calculate duration (Twilio provides this in the execution context)
    const startTime = new Date(execution.dateCreated);
    const endTime = new Date(execution.dateUpdated);
    const duration = Math.floor((endTime - startTime) / 1000);

    // Update call record
    call.status = 'closed';
    call.outcome = 'Call completed via Twilio Studio';
    call.duration = duration;
    call.completedAt = new Date();
    call.notes = `Twilio Studio Flow completed successfully. Execution: ${execution.sid}`;
    call.transcript = 'Call completed via Twilio Studio Flow - transcript available in Twilio console';
    call.sentimentAnalysis = 'neutral'; // Will be updated when we get real data
    call.aiConfidence = 85;

    // Update customer's call history
    const customer = customers.find(c => c.id === call.customerId);
    if (customer) {
      customer.callHistory.push({
        callId: call.id,
        date: call.completedAt,
        outcome: call.outcome,
        duration: call.duration,
        twilioExecutionSid: execution.sid
      });
      customer.lastContact = call.completedAt;
    }

    // Remove from queue
    callQueue = callQueue.filter(qCall => qCall.id !== call.id);

    // Broadcast completion
    broadcast('call_completed', {
      callId: call.id,
      call: call,
      duration: duration,
      outcome: call.outcome
    });

    console.log(`✅ Call completed: ${call.customerName} - Duration: ${Math.floor(duration / 60)}m ${duration % 60}s`);

  } catch (error) {
    console.error('❌ Error handling call completion:', error);
    call.status = 'closed';
    call.outcome = 'Completed with errors';
    call.notes = `Call completed but error fetching details: ${error.message}`;
    call.completedAt = new Date();
  }
};

// Legacy simulation functions (keep for fallback/testing)
const simulateCallProgress = async (callId, duration = 180) => {
  const call = calls.find(c => c.id === callId);
  if (!call) return;

  // Simulate call stages
  const stages = [
    { status: 'dialing', delay: 2000, message: 'Dialing number...' },
    { status: 'ringing', delay: 5000, message: 'Phone is ringing...' },
    { status: 'in-progress', delay: 3000, message: 'Call connected!' },
  ];

  for (const stage of stages) {
    await new Promise(resolve => setTimeout(resolve, stage.delay));
    
    call.status = stage.status;
    if (stage.status === 'in-progress') {
      call.startTime = new Date();
    }
    
    broadcast('call_status_update', {
      callId: call.id,
      status: call.status,
      message: stage.message,
      call: call
    });
  }

  // Simulate call conversation
  await simulateCallConversation(call, duration);
};

const simulateCallConversation = async (call, duration) => {
  const conversationSteps = [
    { time: 10, transcript: 'Agent: Good afternoon! This is calling from Big Bank regarding your recent inquiry.' },
    { time: 25, transcript: 'Customer: Oh yes, I have been expecting your call.' },
    { time: 40, transcript: 'Agent: Great! I wanted to discuss our new investment opportunities that might align with your financial goals.' },
    { time: 65, transcript: 'Customer: I am definitely interested. Can you tell me more about the returns?' },
    { time: 90, transcript: 'Agent: Absolutely! Our current portfolio is showing an average 8.5% annual return...' },
    { time: 120, transcript: 'Customer: That sounds promising. What would be the minimum investment?' },
    { time: 150, transcript: 'Agent: We can start with as little as $10,000, but I would recommend $25,000 for optimal diversification.' },
    { time: 170, transcript: 'Customer: Let me think about it and discuss with my spouse.' },
  ];

  for (const step of conversationSteps) {
    if (step.time >= duration) break;
    
    await new Promise(resolve => setTimeout(resolve, step.time * 1000 / 10)); // Speed up for demo
    
    call.transcript += step.transcript + '\n';
    call.duration = step.time;
    
    broadcast('call_transcript_update', {
      callId: call.id,
      transcript: step.transcript,
      duration: call.duration
    });
  }

  // Complete the call
  await completeCall(call, duration);
};

const completeCall = async (call, duration) => {
  // Simulate call completion
  const outcomes = [
    { outcome: 'Appointment Scheduled', status: 'closed', sentiment: 'positive', confidence: 92 },
    { outcome: 'Follow-up Required', status: 'follow-up', sentiment: 'neutral', confidence: 78 },
    { outcome: 'Not Interested', status: 'closed', sentiment: 'negative', confidence: 85 },
    { outcome: 'Transfer to Specialist', status: 'handover', sentiment: 'positive', confidence: 88 }
  ];

  const randomOutcome = outcomes[Math.floor(Math.random() * outcomes.length)];
  
  call.status = randomOutcome.status;
  call.outcome = randomOutcome.outcome;
  call.duration = duration;
  call.completedAt = new Date();
  call.sentimentAnalysis = randomOutcome.sentiment;
  call.aiConfidence = randomOutcome.confidence;
  call.notes = `Call completed successfully. ${randomOutcome.outcome}. Customer showed ${randomOutcome.sentiment} sentiment.`;

  // Add final transcript
  call.transcript += `Agent: Thank you for your time today. I'll follow up as discussed.\n`;
  call.transcript += `Customer: Sounds good, have a great day!\n`;
  call.transcript += `[Call ended - Duration: ${Math.floor(duration / 60)}m ${duration % 60}s]`;

  // Update customer's call history
  const customer = customers.find(c => c.id === call.customerId);
  if (customer) {
    customer.callHistory.push(call);
    customer.lastContact = new Date();
  }

  broadcast('call_completed', {
    callId: call.id,
    call: call
  });

  console.log(`📞 Call ${call.id} completed: ${call.outcome}`);
};

// API Routes

// Get all customers
app.get('/api/customers', (req, res) => {
  res.json(customers);
});

// Get customer by ID
app.get('/api/customers/:id', (req, res) => {
  const customer = customers.find(c => c.id === req.params.id);
  if (!customer) {
    return res.status(404).json({ error: 'Customer not found' });
  }
  res.json(customer);
});

// Get all campaigns
app.get('/api/campaigns', (req, res) => {
  res.json(campaigns);
});

// Get all calls
app.get('/api/calls', (req, res) => {
  const { status, customerId, campaignId } = req.query;
  let filteredCalls = calls;

  if (status) {
    filteredCalls = filteredCalls.filter(call => call.status === status);
  }
  if (customerId) {
    filteredCalls = filteredCalls.filter(call => call.customerId === customerId);
  }
  if (campaignId) {
    filteredCalls = filteredCalls.filter(call => call.campaign === campaignId);
  }

  res.json(filteredCalls);
});

// Get call by ID
app.get('/api/calls/:id', (req, res) => {
  const call = calls.find(c => c.id === req.params.id);
  if (!call) {
    return res.status(404).json({ error: 'Call not found' });
  }
  res.json(call);
});

// Toggle between real calls and simulation
app.post('/api/calls/toggle-mode', (req, res) => {
  const { useReal } = req.body;
  useRealCalls = useReal !== undefined ? useReal : !useRealCalls;
  
  console.log(`📞 Call mode switched to: ${useRealCalls ? 'REAL TWILIO CALLS' : 'SIMULATION'}`);
  
  res.json({
    success: true,
    mode: useRealCalls ? 'real' : 'simulation',
    message: `Call mode set to ${useRealCalls ? 'real Twilio calls' : 'simulation'}`
  });
});

// Get current call mode
app.get('/api/calls/mode', (req, res) => {
  res.json({
    mode: useRealCalls ? 'real' : 'simulation',
    twilioConfigured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FLOW_SID)
  });
});

// 🔥 MAIN FEATURE: Make a call
app.post('/api/calls/make', async (req, res) => {
  try {
    const { customerId, campaignId, phoneNumber, priority = 'medium' } = req.body;

    // Validate customer
    let customer = customers.find(c => c.id === customerId);
    if (!customer && phoneNumber) {
      // Create customer on the fly for phone number calls
      customer = {
        id: uuidv4(),
        name: 'Unknown Customer',
        phone: phoneNumber,
        email: '',
        status: 'active',
        tags: ['new-lead'],
        lastContact: new Date(),
        callHistory: [],
        sentimentScore: 50,
        lifetimeValue: 0
      };
      customers.push(customer);
    }

    if (!customer) {
      return res.status(400).json({ error: 'Customer not found and no phone number provided' });
    }

    // Get campaign info
    const campaign = campaigns.find(c => c.id === campaignId) || campaigns[0];

    // Create new call record
    const newCall = {
      id: uuidv4(),
      customerId: customer.id,
      customerName: customer.name,
      campaign: campaign ? campaign.name : 'Direct Call',
      status: 'scheduled',
      outcome: '',
      duration: 0,
      transcript: '',
      recording: null,
      aiConfidence: 0,
      tags: [priority, 'outbound'],
      notes: '',
      scheduledAt: new Date(),
      completedAt: null,
      sentimentAnalysis: 'neutral',
      phoneNumber: customer.phone
    };

    calls.push(newCall);

    // Add to call queue
    callQueue.push({
      ...newCall,
      priority: priority,
      queuedAt: new Date()
    });

    console.log(`📞 New call queued: ${customer.name} (${customer.phone})`);

    // Broadcast the new call
    broadcast('call_queued', {
      call: newCall,
      queuePosition: callQueue.length
    });

    // Start call (real Twilio or simulation based on configuration)
    setTimeout(() => {
      if (useRealCalls) {
        console.log(`📞 Making REAL call to ${customer.phone} via Twilio`);
        makeRealCall(newCall.id, customer.phone);
      } else {
        console.log(`📞 Making SIMULATION call to ${customer.phone}`);
        simulateCallProgress(newCall.id, Math.floor(Math.random() * 120) + 60); // 60-180 seconds
      }
    }, 2000);

    res.json({
      success: true,
      call: newCall,
      message: useRealCalls ? 'Real call initiated via Twilio Studio Flow' : 'Simulation call initiated',
      queuePosition: callQueue.length,
      phoneNumber: customer.phone,
      mode: useRealCalls ? 'real' : 'simulation'
    });

  } catch (error) {
    console.error('❌ Error making call:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to initiate call',
      details: error.message 
    });
  }
});

// Get dashboard metrics
app.get('/api/dashboard/metrics', (req, res) => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = subDays(todayStart, 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // Calculate metrics
  const todaysCalls = calls.filter(call => call.scheduledAt >= todayStart).length;
  const weeksCalls = calls.filter(call => call.scheduledAt >= weekStart).length;
  const monthsCalls = calls.filter(call => call.scheduledAt >= monthStart).length;

  const closedCalls = calls.filter(call => call.status === 'closed').length;
  const followUpCalls = calls.filter(call => call.status === 'follow-up').length;
  const handoverCalls = calls.filter(call => call.status === 'handover').length;
  const inProgressCalls = calls.filter(call => call.status === 'in-progress').length;

  const successfulCalls = calls.filter(call => 
    call.status === 'closed' && 
    call.sentimentAnalysis === 'positive'
  ).length;

  const totalCompletedCalls = calls.filter(call => call.completedAt).length;
  const successRate = totalCompletedCalls > 0 ? (successfulCalls / totalCompletedCalls * 100) : 0;

  const avgDuration = totalCompletedCalls > 0 
    ? Math.round(calls.filter(call => call.completedAt).reduce((sum, call) => sum + call.duration, 0) / totalCompletedCalls)
    : 0;

  const activeCalls = calls.filter(call => 
    call.status === 'in-progress' || 
    call.status === 'dialing' || 
    call.status === 'ringing'
  ).slice(0, 5); // Limit to 5 for display

  const metrics = {
    totalCallsToday: todaysCalls,
    totalCallsWeek: weeksCalls,
    totalCallsMonth: monthsCalls,
    successRate: Math.round(successRate * 10) / 10,
    avgDuration: avgDuration,
    revenueImpact: Math.round(successfulCalls * 45000), // $45k average per successful call
    callsByStatus: {
      closed: closedCalls,
      followUp: followUpCalls,
      handover: handoverCalls,
      inProgress: inProgressCalls
    },
    activeCalls: activeCalls
  };

  res.json(metrics);
});

// Get call queue status
app.get('/api/calls/queue', (req, res) => {
  res.json({
    queue: callQueue.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }),
    totalQueued: callQueue.length
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date(),
    calls: {
      total: calls.length,
      active: calls.filter(c => c.status === 'in-progress').length,
      queued: callQueue.length
    },
    callMode: useRealCalls ? 'real' : 'simulation',
    twilio: {
      configured: !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FLOW_SID),
      accountSid: process.env.TWILIO_ACCOUNT_SID ? `${process.env.TWILIO_ACCOUNT_SID.substring(0, 8)}...` : 'not set',
      flowSid: process.env.TWILIO_FLOW_SID ? `${process.env.TWILIO_FLOW_SID.substring(0, 8)}...` : 'not set',
      phoneNumber: process.env.TWILIO_PHONE_NUMBER || 'not set'
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Initialize mock data and start server
const PORT = process.env.PORT || 3001;

initializeMockData();

server.listen(PORT, () => {
  console.log('🚀 Call Center Backend Server Started!');
  console.log(`📡 Server running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket server ready for connections`);
  console.log(`📞 Ready to handle calls!`);
  console.log(`🎯 Call Mode: ${useRealCalls ? '🔥 REAL TWILIO CALLS' : '🎭 SIMULATION'}`);
  
  if (useRealCalls) {
    const twilioConfigured = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FLOW_SID);
    if (twilioConfigured) {
      console.log(`✅ Twilio configured: ${process.env.TWILIO_ACCOUNT_SID.substring(0, 8)}...`);
      console.log(`📱 Flow SID: ${process.env.TWILIO_FLOW_SID.substring(0, 8)}...`);
      console.log(`☎️  From Number: ${process.env.TWILIO_PHONE_NUMBER}`);
    } else {
      console.log('⚠️  Twilio not fully configured - check .env file');
    }
  }
});
