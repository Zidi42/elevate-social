import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { handleFbCallback } from '../services/socialService';

const CallbackPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const authenticate = async () => {
      const code = new URLSearchParams(location.search).get('code');
      if (!code) {
        navigate('/');
        return;
      }

      try {
        await handleFbCallback(code);
        navigate('/', { state: { socialConnected: true } });
      } catch (error) {
        console.error('Authentication failed:', error);
        navigate('/', { state: { error: 'Facebook connection failed' } });
      }
    };

    authenticate();
  }, [location, navigate]);

  return (
    <div className="callback-page">
      <div className="loading-container">
        <h2>Connecting to Facebook...</h2>
        <div className="loading-spinner"></div>
        <p>Please wait while we connect your account.</p>
      </div>
    </div>
  );
};

export default CallbackPage;