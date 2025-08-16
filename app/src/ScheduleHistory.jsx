import AutorenewIcon from '@mui/icons-material/Autorenew';
import DeleteIcon from '@mui/icons-material/Delete';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SchedulePost.css';
import { getWithExpiry } from './components/fb integration/storageWithExpiry';
import Sidebar from './components/Home/Sidebar';

const BASE_URL = 'http://localhost:5000';

const ScheduleHistory = () => {
  const navigate = useNavigate();
  const email = localStorage.getItem('email');
  const [scheduledProducts, setScheduledProducts] = useState([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState({});
  const [pages, setPages] = useState([]);
  const [instagramAccounts, setInstagramAccounts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);
  const [newScheduleDateTime, setNewScheduleDateTime] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [scheduledResponse, profileResponse] = await Promise.all([
          axios.get(`${BASE_URL}/api/get-scheduled-posts`, {
            params: { email },
          }),
          axios.get(`${BASE_URL}/api/profile`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('authToken')}`,
            },
          }).catch(() => ({ data: { user: null } })),
        ]);

        if (scheduledResponse.status === 200) {
          const filtered = scheduledResponse.data.scheduled_posts.filter(post => post.status !== 'posted');
          if (filtered.length === 0) {
            window.alert("You don't have any scheduled posts. Schedule some posts and they'll appear here.");
          }
          setScheduledProducts(filtered);
        }

        setUserProfile(profileResponse.data.user);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        window.alert('Failed to load scheduled posts. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    const storedPages = getWithExpiry('fb_pages');
    const storedIG = getWithExpiry('fb_ig_accounts');

    if (!storedPages || !storedIG) {
      if (window.confirm('Your Facebook session has expired. Would you like to reconnect now?')) {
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

  const handleRepost = async (product) => {
    const platformIds = selectedPlatforms[product._id] || [];
    if (platformIds.length === 0) {
      window.alert('Please select at least one platform to repost to.');
      return;
    }

    const confirmRepost = window.confirm(`Are you sure you want to repost this to ${platformIds.length} platform(s)?`);
    if (!confirmRepost) return;

    try {
      window.alert('Reposting to selected platforms... Please wait.');

      await axios.post(`${BASE_URL}/api/post`, {
        destination_ids: platformIds,
        message: product.message,
        image_url: product.image_url,
        pages: pages.map(p => ({ id: p.id, access_token: getWithExpiry('fb_access_token') })),
        instagram_accounts: instagramAccounts.map(ig => ({ id: ig.id, access_token: getWithExpiry('fb_access_token') })),
      });

      for (const platformId of platformIds) {
        const platform = platformId.startsWith('ig') ? 'Instagram' : 'Facebook';
        await axios.post(`${BASE_URL}/posted/api/post`, {
          destination_id: platformId,
          message: product.message,
          image_url: product.image_url,
          platform,
          email,
          posted_at: new Date().toISOString(),
          is_repost: true,
        });
      }

      await axios.post(`${BASE_URL}/consume-post`, { email });

      window.alert('Post successfully reposted to selected platforms!');
    } catch (error) {
      console.error('Repost failed:', error);
      window.alert('Failed to repost. Please check your connection and try again.');
    }
  };

  const handleChangeSchedule = (product) => {
    setEditingPost(product);
    setNewScheduleDateTime('');
  };

  const handleSubmitNewSchedule = async () => {
    if (!newScheduleDateTime) {
      window.alert('Please select a new schedule date and time.');
      return;
    }

    const selectedDate = new Date(newScheduleDateTime);
    const now = new Date();
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 1);

    if (selectedDate < now) {
      window.alert('You cannot schedule a post in the past. Please select a future date and time.');
      return;
    }

    if (selectedDate > maxDate) {
      window.alert('Scheduled date cannot be more than 1 month in the future.');
      return;
    }

    if (!window.confirm('Are you sure you want to update the scheduled time for this post?')) {
      return;
    }

    try {
      const isoTime = selectedDate.toISOString();
      const response = await axios.put(
        `${BASE_URL}/api/update-scheduled-post/${editingPost._id}`,
        {
          email,
          scheduled_time: isoTime,
        }
      );

      if (response.status === 200) {
        window.alert('Schedule updated successfully!');
        setScheduledProducts((prev) =>
          prev.map((p) =>
            p._id === editingPost._id ? { ...p, scheduled_time: isoTime } : p
          )
        );
        setEditingPost(null);
        setNewScheduleDateTime('');
      }
    } catch (error) {
      console.error('Schedule update failed:', error);
      window.alert('Failed to update schedule. Please try again.');
    }
  };

  const handleCancelSchedule = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this scheduled post? You will get a refund for this post.')) {
      return;
    }

    try {
      const response = await axios.delete(`${BASE_URL}/api/delete-scheduled-post/${id}`, {
        params: { email },
      });
      
      if (response.status === 200) {
        try {
          await axios.post(`${BASE_URL}/refund-post`, { email });
          window.alert('Schedule canceled successfully and post refunded to your plan.');
        } catch (refundError) {
          console.error('Failed to refund post:', refundError);
          window.alert('Schedule canceled, but failed to refund post to your plan. Please contact support.');
        }

        setScheduledProducts((prev) => prev.filter((p) => p._id !== id));
      }
    } catch (error) {
      console.error('Failed to cancel schedule:', error);
      window.alert('Failed to cancel schedule. Please try again.');
    }
  };

  const getMaxScheduleDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 1);
    return maxDate.toISOString().slice(0, 16);
  };

  return (
    <div className="schedule-container">
      <Sidebar
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        userProfile={userProfile}
        navigate={navigate}
        handleOpenModal={handleOpenModal}
        className={`sidebar2 ${showSidebar ? 'expanded' : 'collapsed'}`}
      />
      <main className="schedule-main-container">
        <div className="schedule-header">
          <h1 className="schedule-title">Scheduled Posts</h1>
        </div>

        {isLoading ? (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <p>Loading your scheduled posts...</p>
          </div>
        ) : scheduledProducts.length === 0 ? (
          <div className="empty-state">
           
            <h3>No Scheduled Posts</h3>
            <p>Your scheduled posts will appear here once you create them.</p>
          
          </div>
        ) : (
          <div className="schedule-cards">
            {scheduledProducts.map((product) => {
              const date = new Date(product.scheduled_time);
              const formattedDate = date.toLocaleDateString();
              const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

              return (
                <div key={product._id} className="schedule-card">
                  <img src={product.image_url} alt={product.message} className="schedule-card-image" />
                  <div className="schedule-content">
                    <h3 className="schedule-product-name">
                      {product.message.length > 50 
                        ? `${product.message.substring(0, 50)}...` 
                        : product.message}
                    </h3>
                    <div className="schedule-details">
                      <p className="schedule-time">
                        <strong>Scheduled for:</strong> {formattedDate} at {formattedTime}
                      </p>

                      <div className="schedule-form-group">
                        <label>Select Platforms to Repost:</label>
                        <div className="platform-picker">
                          {pages.map((p) => (
                            <div
                              key={p.id}
                              className={`platform-card ${selectedPlatforms[product._id]?.includes(p.id) ? 'selected' : ''}`}
                              onClick={() => handlePlatformChange(product._id, p.id)}
                            >
                              <span className="platform-icon facebook"></span>
                              <span>{p.name}</span>
                            </div>
                          ))}
                          {instagramAccounts.map((ig) => (
                            <div
                              key={ig.id}
                              className={`platform-card ${selectedPlatforms[product._id]?.includes(ig.id) ? 'selected' : ''}`}
                              onClick={() => handlePlatformChange(product._id, ig.id)}
                            >
                              <span className="platform-icon instagram"></span>
                              <span>{ig.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="schedule-actions">
                      <button
                        className="schedule-button schedule-button-repost"
                        onClick={() => handleRepost(product)}
                        disabled={!selectedPlatforms[product._id] || selectedPlatforms[product._id].length === 0}
                      >
                        <AutorenewIcon className="schedule-icon-spacing" />
                        Repost Now
                      </button>
                      <button
                        className="schedule-button schedule-button-change"
                        onClick={() => handleChangeSchedule(product)}
                      >
                        Change Schedule
                      </button>
                      <button
                        className="schedule-button schedule-button-cancel"
                        onClick={() => handleCancelSchedule(product._id)}
                      >
                        <DeleteIcon className="schedule-icon-spacing" />
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {editingPost && (
         <div className="modal-overlay6">
            <div className="modal-content10">
              <div className="modal-header">
                <h3>Update Scheduled Time</h3>
                <button 
                  className="close-button10" 
                  onClick={() => setEditingPost(null)}
                >
                  &times;
                </button>
              </div>

              <div className="form-group">
                <label>New Schedule Date & Time</label>
                <input
                  type="datetime-local"
                  value={newScheduleDateTime}
                  onChange={(e) => setNewScheduleDateTime(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                  max={getMaxScheduleDate()}
                  required
                />
              </div>

              <div className="modal-footer">
                <button
                  className="secondary-button"
                  onClick={() => setEditingPost(null)}
                >
                  Cancel
                </button>
                <button
                  className="primary-button"
                  onClick={handleSubmitNewSchedule}
                  disabled={!newScheduleDateTime}
                >
                  Update Schedule
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ScheduleHistory;