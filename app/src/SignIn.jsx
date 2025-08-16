import React, { useState } from "react";
import { useNavigate, Link, data } from "react-router-dom";
import axios from "axios";
import "./SignIn.css";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import curved14 from "./assets/login1.jpg";

const SignIn = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/api/login",
        { businessEmail: email, password },
        { withCredentials: true }
      );

      if (response.data.token) {
        // Store authentication data in localStorage
        localStorage.setItem("authToken", response.data.token);
        localStorage.setItem("email", email);
        
        // Store additional user data including business category
        // Store additional user data including business category
        if (response.data.user) {
          localStorage.setItem("productCategory", response.data.user.businessCategory);
          localStorage.setItem("tone",response.data.user.businessSize);
          console.log(response.data.user.businessSize)
        }


        onLogin(response.data.token);
        navigate("/home", { replace: true });
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (error) {
      console.error("Login error:", error.response?.data);
      setError(error.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-container">
      <div className="signin-form-section">
        <form className="signin-form" onSubmit={handleSubmit}>
          <h2 className="form-title">Welcome Back</h2>
          <p className="form-subtitle">Please log in to your account</p>

          {error && <p className="error-message">{error}</p>}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="password-container">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </button>
            </div>
          </div>

          <button type="submit" className="signin-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <div className="form-links">
            <Link to="/forget">Forgot Password?</Link>
            <p>
              Don't have an account? <Link to="/signup">Sign Up</Link>
            </p>
          </div>
        </form>
      </div>

      <div className="signin-image-section">
        <img src={curved14} alt="Login Illustration" />
      </div>
    </div>
  );
};

export default SignIn;