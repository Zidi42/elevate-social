import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import './PostedHistory.css';
import { getWithExpiry } from './components/fb integration/storageWithExpiry';
import Sidebar from './components/Home/Sidebar';

const BASE_URL = 'http://localhost:5000';

const PostedHistory = () => {
  const navigate = useNavigate();
  const email = localStorage.getItem('email');
  const [postedProducts, setPostedProducts] = useState([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState({});
  const [pages, setPages] = useState([]);
  const [instagramAccounts, setInstagramAccounts] = useState([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [postedResponse, profileResponse] = await Promise.all([
          axios.get(`${BASE_URL}/posted/api/posts?email=${email}`),
          axios.get(`${BASE_URL}/api/profile`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('authToken')}`,
            },
          }).catch(() => ({ data: { user: null } })),
        ]);

        if (postedResponse.status === 200) {
          if (postedResponse.data.length === 0) {
            window.alert("You haven't posted anything yet. Posts will appear here after you share them.");
          }
          setPostedProducts(postedResponse.data);
        }

        setUserProfile(profileResponse.data.user);
      } catch (error) {
        console.error('Error fetching data:', error);
        window.alert('Failed to load your post history. Please refresh the page.');
      } finally {
        setIsLoading(false);
      }
    };

    const storedPages = getWithExpiry('fb_pages');
    const storedIG = getWithExpiry('fb_ig_accounts');

    if (!storedPages || !storedIG) {
      if (window.confirm('Your Facebook connection has expired. Would you like to reconnect now?')) {
        navigate('/facebook-redirect');
      }
    } else {
      setPages(storedPages);
      setInstagramAccounts(storedIG);
    }

    if (email) fetchData();
  }, [email, navigate]);

  const handleOpenModal = () => {
    navigate('/');
  };

  const handleRepost = async (postId) => {
    const platformIds = selectedPlatforms[postId] || [];
    if (platformIds.length === 0) {
      window.alert('Please select at least one platform to repost.');
      return;
    }

    const accessToken = getWithExpiry('fb_access_token');
    const email = localStorage.getItem('email');
    if (!accessToken || !email) {
      window.alert('Session expired. Please reconnect your account.');
      navigate('/facebook-redirect');
      return;
    }

    try {
      window.alert('Reposting to selected platforms...');

      const postToRepost = postedProducts.find((p) => p.id === postId);
      const messageContent = typeof postToRepost.message === 'string'
        ? postToRepost.message
        : postToRepost.message?.content || '';

      let successCount = 0;
      const totalPlatforms = platformIds.length;

      for (const destination_id of platformIds) {
        try {
          await axios.post(`${BASE_URL}/api/post`, {
            destination_id,
            message: messageContent,
            image_url: postToRepost.image_url,
            pages,
            instagram_accounts: instagramAccounts,
          });

          const platform = destination_id.startsWith('ig') ? 'Instagram' : 'Facebook';

          await axios.post(`${BASE_URL}/posted/api/post`, {
            destination_id,
            message: messageContent,
            image_url: postToRepost.image_url,
            platform,
            email,
            posted_at: new Date().toISOString(),
          });

          successCount++;
        } catch (error) {
          console.error(`Failed to post to ${destination_id}:`, error);
        }
      }

      await axios.post(`${BASE_URL}/consume-post`, { email });

      if (successCount === totalPlatforms) {
        window.alert(`Successfully reposted to ${successCount} platforms!`);
      } else if (successCount > 0) {
        window.alert(`Reposted to ${successCount} out of ${totalPlatforms} platforms. Some platforms failed.`);
      } else {
        window.alert('Failed to repost to any platforms. Please try again.');
      }
    } catch (error) {
      console.error('Repost failed:', error);
      window.alert('An unexpected error occurred during reposting. Please try again.');
    }
  };

  const handlePlatformChange = (postId, platformId) => {
    setSelectedPlatforms((prev) => {
      const currentPlatforms = prev[postId] || [];
      return {
        ...prev,
        [postId]: currentPlatforms.includes(platformId)
          ? currentPlatforms.filter((id) => id !== platformId)
          : [...currentPlatforms, platformId],
      };
    });
  };

  return (
    <div className="history-container">
      <Sidebar
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        userProfile={userProfile}
        navigate={navigate}
        handleOpenModal={handleOpenModal}
        className={`sidebar2 ${showSidebar ? 'expanded' : 'collapsed'}`}
      />
      <main className="history-main-container">
        <div className="history-header">
          <h1 className="history-title">Posted Data History</h1>
        </div>

        {isLoading ? (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <p>Loading your post history...</p>
          </div>
        ) : postedProducts.length === 0 ? (
          <div className="empty-state">
            <img src="/empty-post-history.svg" alt="No posts yet" />
            <h3>No posts yet</h3>
            <p>Your posted items will appear here after you share them.</p>
            <button onClick={() => navigate('/')} className="primary-button">
              Create your first post
            </button>
          </div>
        ) : (
          <div className="history-cards-grid">
            {postedProducts.map((product) => {
              const messageContent = typeof product.message === 'string'
                ? product.message
                : product.message?.content || '[No message]';

              return (
                <div key={product.id} className="history-card">
                  <img className="history-card-image" src={product.image_url} alt={messageContent} />
                  <div className="history-card-content">
                    <h5 className="history-card-title">{messageContent}</h5>
                    <p className="history-card-text">Platform: {product.platform}</p>
                    <p className="history-card-text">
                      <strong>Posted on:</strong>{' '}
                      {new Date(product.posted_at).toLocaleDateString()} at{' '}
                      {new Date(product.posted_at).toLocaleTimeString()}
                    </p>

                    <div className="history-form-group">
                      <label>Select Platforms to Repost:</label>
                      <div className="platform-picker">
                        {pages.map((p) => (
                          <div
                            key={p.id}
                            className={`platform-card ${selectedPlatforms[product.id]?.includes(p.id) ? 'selected' : ''}`}
                            onClick={() => handlePlatformChange(product.id, p.id)}
                          >
                            <span className="platform-icon facebook"></span>
                            <span>{p.name}</span>
                          </div>
                        ))}
                        {instagramAccounts.map((ig) => (
                          <div
                            key={ig.id}
                            className={`platform-card ${selectedPlatforms[product.id]?.includes(ig.id) ? 'selected' : ''}`}
                            onClick={() => handlePlatformChange(product.id, ig.id)}
                          >
                            <span className="platform-icon instagram"></span>
                            <span>{ig.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="history-card-actions">
                      <button
                        className="history-repost-btn"
                        onClick={() => handleRepost(product.id)}
                        disabled={!selectedPlatforms[product.id] || selectedPlatforms[product.id].length === 0}
                      >
                        <AutorenewIcon className="history-icon-spacing" />
                        Repost Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default PostedHistory;