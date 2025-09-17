import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG } from '../config/emailjs';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const [nic, setNic] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState("");

  const handleLogin = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: nic, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage("Login successful!");
        // Store NIC for subsequent API calls
        localStorage.setItem('nic', nic);
        navigate('/selectland');
      } else {
        setMessage(data.message || "Login failed.");
      }
    } catch (err) {
      setMessage("Network error.");
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail) {
      setForgotMessage("Please enter your email address.");
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(forgotEmail)) {
      setForgotMessage("Please enter a valid email address.");
      return;
    }
    
    setForgotLoading(true);
    setForgotMessage("");
    
    try {
      // First, check if user exists in backend
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      
      const data = await res.json();
      
      if (res.ok && data.success) {
        // Generate a simple reset token for demo
        const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const resetLink = `${window.location.origin}/reset-password?token=${resetToken}`;
        
        // Send email using EmailJS (with fallback for testing)
        try {
          const templateParams = {
            ...EMAILJS_CONFIG.TEMPLATE_PARAMS,
            to_email: forgotEmail,
            reset_link: resetLink,
            user_name: forgotEmail.split('@')[0], // Extract name from email
          };
          
          // Check if EmailJS is properly configured
          if (EMAILJS_CONFIG.SERVICE_ID === 'YOUR_SERVICE_ID') {
            // Fallback: Just log the reset link for testing
            console.log('EmailJS not configured. Reset link for testing:', resetLink);
            console.log('To enable real emails, please configure EmailJS in src/config/emailjs.js');
          } else {
            // Send real email using EmailJS
            await emailjs.send(
              EMAILJS_CONFIG.SERVICE_ID, 
              EMAILJS_CONFIG.TEMPLATE_ID, 
              templateParams, 
              EMAILJS_CONFIG.PUBLIC_KEY
            );
          }
        } catch (emailError) {
          console.error('EmailJS error:', emailError);
          // Fallback: Just log the reset link for testing
          console.log('EmailJS failed. Reset link for testing:', resetLink);
        }
        
        // Check if EmailJS is configured for appropriate message
        if (EMAILJS_CONFIG.SERVICE_ID === 'YOUR_SERVICE_ID') {
          setForgotMessage("Password reset link generated! Check the browser console for the reset link (EmailJS not configured yet).");
        } else {
          setForgotMessage("Password reset instructions have been sent to your email address!");
        }
        setForgotEmail("");
        
        // Close modal after 3 seconds
        setTimeout(() => {
          setShowForgotPassword(false);
          setForgotMessage("");
        }, 3000);
      } else {
        setForgotMessage(data.error || "Failed to process reset request. Please try again.");
      }
      
    } catch (err) {
      console.error('Email sending error:', err);
      setForgotMessage("Failed to send email. Please check your connection and try again.");
    }
    
    setForgotLoading(false);
  };

  const closeForgotPassword = () => {
    setShowForgotPassword(false);
    setForgotEmail("");
    setForgotMessage("");
  };

  return (
    <div className="login-page">
      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="modal-overlay" onClick={closeForgotPassword}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 12l2 2 4-4"></path>
                  <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3"></path>
                  <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3"></path>
                  <path d="M13 12h3a2 2 0 0 1 2 2v1"></path>
                  <path d="M13 12H9a2 2 0 0 0-2 2v1"></path>
                </svg>
              </div>
              <h3 className="modal-title">Reset Password</h3>
            </div>
            
            <div className="modal-body">
              <p className="modal-description">
                Enter your email address and we'll send you instructions to reset your password.
              </p>
              
              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input
                  type="email"
                  className="modal-input"
                  placeholder="Enter your email address"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  disabled={forgotLoading}
                />
              </div>
              
              {forgotMessage && (
                <div className={`modal-message ${forgotMessage.includes('sent') ? 'success' : 'error'}`}>
                  {forgotMessage}
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button 
                className="modal-button secondary" 
                onClick={closeForgotPassword}
                disabled={forgotLoading}
              >
                Cancel
              </button>
              <button 
                className="modal-button" 
                onClick={handleForgotPassword}
                disabled={forgotLoading || !forgotEmail}
              >
                {forgotLoading ? 'Sending...' : 'Send Reset Instructions'}
              </button>
            </div>
          </div>
        </div>
      )}

      <h1 className="login-title">
        PROVINCIAL LAND COMMISSIONAL DEPARTMENT
        <br />
        <span className="login-subtitle">(WESTERN PROVINCE) SRI LANKA</span>
      </h1>

      <h2 className="login-section-title">SIGN IN</h2>

      <div className="login-box">
        <input
          type="text"
          placeholder="NIC number"
          className="login-input"
          value={nic}
          onChange={e => setNic(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="login-input"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <button className="login-button" onClick={handleLogin} disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="login-forgot" onClick={() => setShowForgotPassword(true)}>
          Forget Password
        </p>
        {message && <div className="login-message">{message}</div>}
        
        <div className="navigation-buttons">
          <button className="back-btn creative-btn" onClick={() => navigate("/")}>
           
            <span className="btn-text">Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
}