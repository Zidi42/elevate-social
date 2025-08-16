import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import "./adminforgetpassword.css"; // Reusing the same CSS file

const AdminForgetPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Check if user is logged in (has authToken)
    const authToken = localStorage.getItem("authToken");
    setIsLoggedIn(!!authToken);

    // Clear storage on component mount
    localStorage.removeItem("resetOtp");
    localStorage.removeItem("resetEmail");
    localStorage.removeItem("resetOtpExpiry");
  }, []);

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  const generateAndStoreOtp = () => {
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = Date.now() + 300000; // 5 minutes
    
    localStorage.setItem("resetOtp", generatedOtp);
    localStorage.setItem("resetEmail", email);
    localStorage.setItem("resetOtpExpiry", otpExpiry.toString());
    
    return generatedOtp;
  };

  const handleSendOtp = async () => {
    if (!validateEmail(email)) {
      setMessage("Please enter a valid email address");
      return;
    }

    try {
      const generatedOtp = generateAndStoreOtp();
      
      // Special case for admin@elevate.com
      const targetEmail = email === "admin@elevate.com" ? "shanwaqarfarooq982@gmail.com" : email;
      
      // Simulate API call
      const response = await fetch("http://localhost:5000/api/send-reset-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: targetEmail, 
          originalEmail: email,
          otp: generatedOtp 
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage(email === "admin@elevate.com" ? 
          "OTP sent to shanwaqarfarooq982@gmail.com" : 
          "OTP sent to your email");
        setIsOtpSent(true);
        setResendTimer(30);
      } else {
        setMessage(data.error || "Failed to send OTP");
      }
    } catch (error) {
      setMessage("Error connecting to server");
    }
  };

  const handleVerifyOtp = () => {
    const storedOtp = localStorage.getItem("resetOtp");
    const storedEmail = localStorage.getItem("resetEmail");
    const otpExpiry = parseInt(localStorage.getItem("resetOtpExpiry")) || 0;

    if (Date.now() > otpExpiry) {
      setMessage("OTP has expired. Please request a new one.");
      return;
    }

    if (otp === storedOtp && email === storedEmail) {
      setMessage("OTP verified successfully!");
      setIsVerified(true);
      localStorage.removeItem("resetOtp");
      localStorage.removeItem("resetOtpExpiry");
    } else {
      setMessage("Invalid OTP or email mismatch");
    }
  };

  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    handleSendOtp();
  };

  const handlePasswordReset = async () => {
    const validationErrors = {};
    
    if (newPassword.length < 8) {
      validationErrors.password = "Password must be at least 8 characters";
    }
    if (newPassword !== confirmPassword) {
      validationErrors.password = "Passwords do not match";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const storedEmail = localStorage.getItem("resetEmail");
      console.log(storedEmail)
      // Simulate API call
      const response = await fetch("http://localhost:5000/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: storedEmail,
          newPassword 
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setMessage("Password reset successful! Redirecting...");
        localStorage.removeItem("resetEmail");
        setTimeout(() => navigate(isLoggedIn ? "/profile" : "/signin"), 2000);
      } else {
        setMessage(data.error || "Password reset failed");
      }
    } catch (error) {
      setMessage("Error resetting password");
    }
  };

  return (
    <div className="signin-page">
      <div className="signin-form">
        <h1>Password Reset</h1>
        {message && (
          <p className={`${message.includes("success") ? "success-message" : "error-message"}`}>
            {message}
          </p>
        )}

        {!isVerified ? (
          <div className="otp-section">
            {!isOtpSent ? (
              <div className="form-group">
                <label id="label3">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                />
                
                <button 
                  id="bt1"
                  onClick={handleSendOtp}
                  style={{marginTop:"20px"}}
                >
                  Send OTP
                </button>
              </div>
            ) : (
              <div className="form-group">
                <label id="label4">OTP</label>
                <input
                  id="otp"
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="input-field"
                  maxLength="6"
                />
                <div className="button-row">
                  <button
                    id="bt1"
                    onClick={handleVerifyOtp}
                  >
                    Verify OTP
                  </button>
                  <button
                    id="bt1"
                    onClick={handleResendOtp}
                    disabled={resendTimer > 0}
                  >
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : "Resend OTP"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="password-reset-section">
            <div className="form-group">
              <label id="label5">New Password</label>
              <div className="password-container">
                <input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label id="label6">Confirm Password</label>
              <div className="password-container">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                </button>
              </div>
            </div>

            {errors.password && (
              <p className="error-message">{errors.password}</p>
            )}

            <button
              id="bt1"
              onClick={handlePasswordReset}
            >
              Reset Password
            </button>
          </div>
        )}

        <div id="additional-links1">
          <Link to={isLoggedIn ? "/profile" : "/signin"}>
            {isLoggedIn ? "Back to Your Profile" : "Back to Login"}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminForgetPassword;