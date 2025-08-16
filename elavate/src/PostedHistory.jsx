import AutorenewIcon from '@mui/icons-material/Autorenew';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './PostedHistory.css';
import { getWithExpiry } from './components/fb integration/storageWithExpiry';

const BASE_URL = 'http://localhost:5000';

const PostedHistory = () => {
  const [postedProducts, setPostedProducts] = useState([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState({});
  const [pages, setPages] = useState([]);
  const [instagramAccounts, setInstagramAccounts] = useState([]);

  useEffect(() => {
    const fetchPostedHistory = async () => {
      const email = localStorage.getItem('email');
      try {
        const response = await axios.get(`${BASE_URL}/posted/api/posts?email=${email}`);
        if (response.status === 200) {
          setPostedProducts(response.data);
        }
      } catch (error) {
        console.error('Error fetching post history:', error);
      }
    };

    const storedPages = getWithExpiry('fb_pages');
    const storedIG = getWithExpiry('fb_ig_accounts');

    if (storedPages && storedIG) {
      setPages(storedPages);
      setInstagramAccounts(storedIG);
    } else {
      alert('Session expired. Please re-authenticate.');
    }

    fetchPostedHistory();
  }, []);

  const handleRepost = async (postId) => {
    const platformId = selectedPlatforms[postId];
    if (!platformId) return;

    try {
      const email = localStorage.getItem('email');
      const postToRepost = postedProducts.find((p) => p.id === postId);
      const platform = platformId.startsWith('ig') ? 'Instagram' : 'Facebook';

      await axios.post(`${BASE_URL}/api/post`, {
        destination_id: platformId,
        message: postToRepost.message,
        image_url: postToRepost.image_url,
        pages,
        instagram_accounts: instagramAccounts,
      });

      await axios.post(`${BASE_URL}/posted/api/post`, {
        destination_id: platformId,
        message: postToRepost.message,
        image_url: postToRepost.image_url,
        platform,
        email,
        posted_at: new Date().toISOString(),
      });

      alert('Reposted successfully!');
    } catch (error) {
      console.error('Repost failed:', error);
      alert('Failed to repost.');
    }
  };

  const handlePlatformChange = (postId, platformId) => {
    setSelectedPlatforms((prev) => ({
      ...prev,
      [postId]: platformId,
    }));
  };

  return (
    <div className="history-container">
      <main className="history-main-container">
        <div className="history-header">
          <h1 className="history-title">Posted Data History</h1>
        </div>

        <div className="history-cards-grid">
          {postedProducts.map((product) => (
            <div key={product.id} className="history-card">
              <img className="history-card-image" src={product.image_url} alt={product.message} />
              <div className="history-card-content">
                <h5 className="history-card-title">{product.message}</h5>
                <p className="history-card-text">Platform: {product.platform}</p>
                <p className="history-card-text">
                  <strong>Posted on:</strong>{' '}
                  {new Date(product.posted_at).toLocaleDateString()} at{' '}
                  {new Date(product.posted_at).toLocaleTimeString()}
                </p>

                <div className="history-form-group">
                  <label>Select Platform to Repost:</label>
                  <select
                    className="history-platform-select"
                    value={selectedPlatforms[product.id] || ''}
                    onChange={(e) => handlePlatformChange(product.id, e.target.value)}
                  >
                    <option value="">Select Platform</option>
                    {pages.map((p) => (
                      <option key={p.id} value={p.id}>Facebook: {p.name}</option>
                    ))}
                    {instagramAccounts.map((ig) => (
                      <option key={ig.id} value={ig.id}>Instagram: {ig.name}</option>
                    ))}
                  </select>
                </div>

                <div className="history-card-actions">
                  <button
                    className="history-repost-btn"
                    onClick={() => handleRepost(product.id)}
                    disabled={!selectedPlatforms[product.id]}
                  >
                    <AutorenewIcon className="history-icon-spacing" />
                    Repost Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default PostedHistory;
