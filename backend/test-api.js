// Test script to verify backend API
const API_BASE_URL = 'http://localhost:3000/api';

async function testAPI() {
  console.log('🧪 Testing Backend API...\n');

  try {
    // Test health check
    console.log('1. Testing health check...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData.status);
    console.log('📊 Stats:', healthData.calls);

    // Test get customers
    console.log('\n2. Testing get customers...');
    const customersResponse = await fetch(`${API_BASE_URL}/customers`);
    const customersData = await customersResponse.json();
    console.log('✅ Found customers:', customersData.length);
    console.log('👤 First customer:', customersData[0]?.name);

    // Test get campaigns
    console.log('\n3. Testing get campaigns...');
    const campaignResponse = await fetch(`${API_BASE_URL}/campaigns`);
    const campaignData = await campaignResponse.json();
    console.log('✅ Found campaigns:', campaignData.length);
    console.log('📋 First campaign:', campaignData[0]?.name);

    // Test get dashboard metrics
    console.log('\n4. Testing dashboard metrics...');
    const metricsResponse = await fetch(`${API_BASE_URL}/dashboard/metrics`);
    const metricsData = await metricsResponse.json();
    console.log('✅ Dashboard metrics loaded');
    console.log('📞 Total calls today:', metricsData.totalCallsToday);
    console.log('📈 Success rate:', metricsData.successRate + '%');

    // Test make a call with phone number
    console.log('\n5. Testing make call with phone number...');
    const callResponse = await fetch(`${API_BASE_URL}/calls/make`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        phoneNumber: '+1234567899',
        priority: 'high',
        campaignId: campaignData[0]?.id
      })
    });

    if (callResponse.ok) {
      const callData = await callResponse.json();
      console.log('✅ Call initiated successfully!');
      console.log('📞 Call ID:', callData.call.id);
      console.log('📍 Queue position:', callData.queuePosition);
      console.log('🎯 Status:', callData.call.status);
      
      // Wait for call simulation to start
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Check call status
      console.log('\n6. Checking call status after 3 seconds...');
      const callStatusResponse = await fetch(`${API_BASE_URL}/calls/${callData.call.id}`);
      if (callStatusResponse.ok) {
        const updatedCall = await callStatusResponse.json();
        console.log('📞 Updated status:', updatedCall.status);
        if (updatedCall.transcript) {
          console.log('💬 Transcript preview:', updatedCall.transcript.substring(0, 100) + '...');
        }
      }

    } else {
      const errorData = await callResponse.json();
      console.log('❌ Call failed:', errorData.error);
    }

    console.log('\n🎉 API tests completed successfully!');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
}

// Run the test if this is being called directly
if (typeof window === 'undefined') {
  testAPI();
}

export default testAPI;
