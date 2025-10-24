// Quick Twilio Test Script
import twilio from 'twilio';

// Test the Twilio integration directly
const accountSid = 'AC037a2a22c676e118e694a522971d3a49';
const authToken = 'c6c424e185f3b0b5a92824cf517f204b';
const flowSid = 'FW3cc1b4439ec3a012422d99ca9b1ba114';
const fromNumber = '+16674019034';
const testToNumber = '+917044774814'; // Your friend's number

const client = twilio(accountSid, authToken);

async function testTwilioCall() {
    console.log('🚀 Testing Twilio Studio Flow execution...');
    console.log(`📞 Calling ${testToNumber} from ${fromNumber}`);
    console.log(`🎭 Using Flow SID: ${flowSid}`);
    
    try {
        const execution = await client.studio.v2.flows(flowSid)
            .executions
            .create({
                to: testToNumber,
                from: fromNumber,
                parameters: {
                    customerName: 'Tyson (Test Call)',
                    campaign: 'API Test Campaign'
                }
            });

        console.log('✅ SUCCESS! Call initiated!');
        console.log(`📱 Execution SID: ${execution.sid}`);
        console.log(`📊 Status: ${execution.status}`);
        console.log(`🕐 Created: ${execution.dateCreated}`);
        
        return execution;
        
    } catch (error) {
        console.error('❌ FAILED to make call:', error.message);
        if (error.code) {
            console.error(`💥 Error Code: ${error.code}`);
        }
        if (error.moreInfo) {
            console.error(`📋 More Info: ${error.moreInfo}`);
        }
        throw error;
    }
}

// Run the test
testTwilioCall()
    .then(execution => {
        console.log('🎉 Test completed successfully!');
        process.exit(0);
    })
    .catch(error => {
        console.error('💥 Test failed!');
        process.exit(1);
    });

export { testTwilioCall };
