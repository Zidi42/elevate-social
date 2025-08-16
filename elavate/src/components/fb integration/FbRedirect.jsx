import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './fb.css';

const BASE_URL = "http://localhost:5000";

function FbRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('fb_access_token');
    if (token) {
      navigate('/dashboard', { state: location.state }); // forward the content and image
    }
  }, [navigate, location.state]);

  const handleLogin = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/auth/facebook`);
      window.location.href = response.data.auth_url;
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="fb-redirect-container">
      <h1>Social Media Post Manager</h1>
      <button onClick={handleLogin} className="fb-login-button">
        Login with Facebook
      </button>
    </div>
  );
}

export default FbRedirect;
