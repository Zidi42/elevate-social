// IntegrateSocial.jsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';


const BASE_URL = "http://localhost:5000";

const IntegrateSocial = () => {
  const navigate = useNavigate();
  const email = localStorage.getItem('email');

  const handleLogin = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/api/auth/facebook`, {
        params: { email }
      });
      window.location.href = response.data.auth_url;
    } catch (error) {
      console.error('Login error:', error);
      alert('Failed to initiate login. Please try again.');
    }
  };

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    const usedCode = sessionStorage.getItem('used_code');

    if (code && usedCode !== code) {
      sessionStorage.setItem('used_code', code);
      authenticateUser(code);
    }
  }, []);

  const authenticateUser = async (code) => {
    try {
      const response = await axios.get(`${BASE_URL}/api/auth/callback`, {
        params: { code, email: localStorage.getItem('email') }
      });
      
      if (response.data.appId) {
        localStorage.setItem('socialAppId', response.data.appId);
        
        // Store additional information if available
        if (response.data.pages) {
          localStorage.setItem('socialPages', JSON.stringify(response.data.pages));
        }
        if (response.data.instagram_accounts) {
          localStorage.setItem('instagramAccounts', JSON.stringify(response.data.instagram_accounts));
        }
        
        navigate('/');
      } else {
        throw new Error('No app ID received');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      alert('Failed to connect social account. Please try again.');
    }
  };

  return (
    <div className="integrate-social-container">
      <div className="integrate-social-card">
        <h2>Connect Your Social Account</h2>
        <p className="description">
          To generate and post content, please connect your Facebook account. 
          This will allow us to post to your Facebook Page or Instagram account.
        </p>
        
        <div className="platform-options">
          <div className="platform-option">
            <div className="platform-icon facebook-icon">
              <i className="fab fa-facebook-f"></i>
            </div>
            <button 
              onClick={handleLogin}
              className="connect-button facebook-button"
            >
              Connect Facebook Account
            </button>
            <p className="platform-info">
              Connect to post on your Facebook Page or linked Instagram account
            </p>
          </div>
        </div>

        <div className="privacy-info">
          <p>
            <i className="fas fa-lock"></i> We only request permissions to manage your pages and posts.
            Your login information is never stored.
          </p>
        </div>
      </div>
    </div>
  );
};

export default IntegrateSocial;