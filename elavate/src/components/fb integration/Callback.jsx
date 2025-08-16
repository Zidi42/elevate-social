import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './fb.css'; // Import the CSS file

const BASE_URL = 'http://localhost:5000';
const TEN_DAYS_MS = 10 * 24 * 60 * 60 * 1000;

function Callback() {
  const navigate = useNavigate();

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('code');
    if (code) authenticate(code);
    else navigate('/home');
  }, [navigate]);

  const setWithExpiry = (key, value, ttl) => {
    const now = new Date();
    const item = {
      value: value,
      expiry: now.getTime() + ttl,
    };
    localStorage.setItem(key, JSON.stringify(item));
  };

  const authenticate = async (code) => {
    try {
      const response = await axios.get(`${BASE_URL}/api/auth/callback?code=${code}`);
      const { access_token, pages, instagram_accounts } = response.data;

      setWithExpiry('fb_access_token', access_token, TEN_DAYS_MS);
      setWithExpiry('fb_pages', pages, TEN_DAYS_MS);
      setWithExpiry('fb_ig_accounts', instagram_accounts, TEN_DAYS_MS);

      navigate('/home');
    } catch (error) {
      console.error('Callback auth error:', error);
      navigate('/home');
    }
  };

  return (
    <div className="callback-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">Authenticating with Facebook...</p>
    </div>
  );
}

export default Callback;