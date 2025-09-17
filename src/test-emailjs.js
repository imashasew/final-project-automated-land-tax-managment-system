// Test EmailJS Configuration
// Run this in browser console to test EmailJS setup

import { EMAILJS_CONFIG } from './config/emailjs';

console.log('=== EmailJS Configuration Test ===');
console.log('Service ID:', EMAILJS_CONFIG.SERVICE_ID);
console.log('Template ID:', EMAILJS_CONFIG.TEMPLATE_ID);
console.log('Public Key:', EMAILJS_CONFIG.PUBLIC_KEY);

if (EMAILJS_CONFIG.SERVICE_ID === 'YOUR_SERVICE_ID') {
  console.log('❌ EmailJS is NOT configured yet!');
  console.log('📋 To configure EmailJS:');
  console.log('1. Go to https://www.emailjs.com/');
  console.log('2. Create account and get your credentials');
  console.log('3. Update src/config/emailjs.js with your actual values');
  console.log('4. The forgot password will work in test mode (check console for reset links)');
} else {
  console.log('✅ EmailJS appears to be configured!');
  console.log('📧 Ready to send real emails');
}

console.log('=== Test Complete ===');
