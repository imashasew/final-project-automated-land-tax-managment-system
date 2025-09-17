// EmailJS Configuration
// Replace these values with your actual EmailJS credentials

export const EMAILJS_CONFIG = {
  // Get these from https://www.emailjs.com/
  SERVICE_ID: 'YOUR_SERVICE_ID', // e.g., 'service_abc123'
  TEMPLATE_ID: 'YOUR_TEMPLATE_ID', // e.g., 'template_xyz789'
  PUBLIC_KEY: 'YOUR_PUBLIC_KEY', // e.g., 'user_abcdef123456'
  
  // Email template parameters
  TEMPLATE_PARAMS: {
    to_email: '',
    reset_link: '',
    user_name: '',
    from_name: 'Land Tax Management System'
  }
};

// Instructions for setting up EmailJS:
// 1. Go to https://www.emailjs.com/ and create a free account
// 2. Create a new service (Gmail, Outlook, etc.)
// 3. Create an email template with these variables:
//    - {{to_email}} - recipient email
//    - {{reset_link}} - password reset link
//    - {{user_name}} - user's name
//    - {{from_name}} - sender name
// 4. Copy your Service ID, Template ID, and Public Key
// 5. Replace the values above with your actual credentials
// 6. Make sure to enable CORS for your domain in EmailJS settings

// Sample email template content:
/*
Subject: Password Reset Request - Land Tax Management System

Hello {{user_name}},

You have requested to reset your password for the Land Tax Management System.

Click the link below to reset your password:
{{reset_link}}

This link will expire in 1 hour for security reasons.

If you did not request this password reset, please ignore this email.

Best regards,
{{from_name}}
*/
