# EmailJS Setup Guide for Forgot Password Feature

## Overview
This guide will help you set up EmailJS to send password reset emails for the Land Tax Management System.

## Step 1: Create EmailJS Account
1. Go to [https://www.emailjs.com/](https://www.emailjs.com/)
2. Sign up for a free account
3. Verify your email address

## Step 2: Create Email Service
1. In your EmailJS dashboard, go to "Email Services"
2. Click "Add New Service"
3. Choose your email provider (Gmail, Outlook, Yahoo, etc.)
4. Follow the setup instructions for your chosen provider
5. Note down your **Service ID** (e.g., `service_abc123`)

## Step 3: Create Email Template
1. Go to "Email Templates" in your dashboard
2. Click "Create New Template"
3. Use this template content:

**Subject:** `Password Reset Request - Land Tax Management System`

**Content:**
```
Hello {{user_name}},

You have requested to reset your password for the Land Tax Management System.

Click the link below to reset your password:
{{reset_link}}

This link will expire in 1 hour for security reasons.

If you did not request this password reset, please ignore this email.

Best regards,
{{from_name}}
```

4. Save the template and note down your **Template ID** (e.g., `template_xyz789`)

## Step 4: Get Public Key
1. Go to "Account" in your EmailJS dashboard
2. Find your **Public Key** (e.g., `user_abcdef123456`)

## Step 5: Configure the Application
1. Open `src/config/emailjs.js`
2. Replace the placeholder values:
   ```javascript
   export const EMAILJS_CONFIG = {
     SERVICE_ID: 'your_actual_service_id',
     TEMPLATE_ID: 'your_actual_template_id', 
     PUBLIC_KEY: 'your_actual_public_key',
     // ... rest of config
   };
   ```

## Step 6: Test the Feature
1. Start your application: `npm start`
2. Go to the login page
3. Click "Forget Password"
4. Enter a valid email address
5. Check if the email is sent successfully

## Troubleshooting

### Common Issues:
1. **CORS Error**: Make sure to add your domain to the allowed origins in EmailJS settings
2. **Invalid Service ID**: Double-check your service ID is correct
3. **Template Variables**: Ensure template variables match exactly: `{{to_email}}`, `{{reset_link}}`, `{{user_name}}`, `{{from_name}}`
4. **Email Provider**: Make sure your email provider is properly configured

### Testing:
- Use a real email address for testing
- Check spam folder if email doesn't arrive
- Check browser console for any error messages

## Security Notes:
- The reset token expires in 1 hour
- Tokens are single-use only
- Email addresses are validated before sending
- No sensitive information is logged

## Free Tier Limits:
- EmailJS free tier allows 200 emails per month
- For production use, consider upgrading to a paid plan
