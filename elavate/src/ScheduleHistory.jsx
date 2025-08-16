import AutorenewIcon from '@mui/icons-material/Autorenew';
import DeleteIcon from '@mui/icons-material/Delete';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './SchedulePost.css';
import { getWithExpiry } from './components/fb integration/storageWithExpiry';

const BASE_URL = 'http://localhost:5000';

const ScheduleHistory = () => {
  const [scheduledProducts, setScheduledProducts] = useState([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState({});
  const [pages, setPages] = useState([]);
  const [instagramAccounts, setInstagramAccounts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [newScheduleDateTime, setNewScheduleDateTime] = useState('');
  const email = localStorage.getItem('email');

  useEffect(() => {
    const fetchScheduledPosts = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/api/get-scheduled-posts`, {
          params: { email },
        });
        if (response.status === 200) {
          const filtered = response.data.scheduled_posts.filter(post => post.status !== 'posted');
          setScheduledProducts(filtered);
        }
      } catch (error) {
        console.error('Failed to fetch scheduled posts:', error);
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

    fetchScheduledPosts();
  }, [email]);

  const handlePlatformChange = (postId, platformId) => {
    setSelectedPlatforms((prev) => ({
      ...prev,
      [postId]: platformId,
    }));
  };

  // Add a new function for reposting
  const handleRepost = async (product) => {
    const destination_id = selectedPlatforms[product._id];
    if (!destination_id) {
      alert('Please select a platform to repost to.');
      return;
    }

    const platform = destination_id.startsWith('ig') ? 'Instagram' : 'Facebook';

    try {
      // Post to social media
      await axios.post(`${BASE_URL}/api/post`, {
        destination_id,
        message: product.message,
        image_url: product.image_url,
        pages: platform === 'Facebook' ? [destination_id] : [],
        instagram_accounts: platform === 'Instagram' ? [destination_id] : [],
      });

      // Save to posted history
      await axios.post(`${BASE_URL}/posted/api/post`, {
        destination_id,
        message: product.message,
        image_url: product.image_url,
        platform,
        email,
        posted_at: new Date().toISOString(),
        is_repost: true,  // Mark as a repost
      });

      // Consume a post from the user's plan
      await axios.post(`${BASE_URL}/consume-post`, { email });

      alert('Post reposted successfully!');
    } catch (error) {
      console.error('Repost failed:', error);
      alert('Failed to repost.');
    }
  };

  const handleChangeSchedule = (product) => {
    setEditingPost(product);
    setNewScheduleDateTime('');
  };

  const handleSubmitNewSchedule = async () => {
    if (!newScheduleDateTime) {
      alert("Please select a new schedule time.");
      return;
    }

    const selectedDate = new Date(newScheduleDateTime);
    const now = new Date();
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 1);

    if (selectedDate < now) {
      alert("You cannot schedule a post in the past.");
      return;
    }

    if (selectedDate > maxDate) {
      alert("Scheduled date cannot be more than 1 month in the future.");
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
        alert("Schedule updated successfully.");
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
      alert('Failed to update schedule: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleCancelSchedule = async (id) => {
    try {
      const response = await axios.delete(`${BASE_URL}/api/delete-scheduled-post/${id}`, {
        params: { email },
      });
      if (response.status === 200) {
        // Refund the post to the user's plan
        try {
          await axios.post(`${BASE_URL}/refund-post`, { email });
          alert('Schedule canceled and post refunded to your plan.');
        } catch (refundError) {
          console.error('Failed to refund post:', refundError);
          alert('Schedule canceled, but failed to refund post to your plan.');
        }
        
        setScheduledProducts((prev) => prev.filter((p) => p._id !== id));
      }
    } catch (error) {
      console.error('Failed to cancel schedule:', error);
      alert('Failed to cancel schedule: ' + (error.response?.data?.error || error.message));
    }
  };

  const getMaxScheduleDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 1);
    return maxDate.toISOString().slice(0, 16);
  };

  return (
    <div className="schedule-container">
      <div className="schedule-header">
        <h1 className="schedule-title">Scheduled Posts</h1>
      </div>

      {scheduledProducts.length === 0 ? (
        <p style={{ textAlign: 'center', marginTop: '2rem' }}>No scheduled posts found.</p>
      ) : (
        <div className="schedule-cards">
          {scheduledProducts.map((product) => {
            const date = new Date(product.scheduled_time);
            const formattedDate = date.toISOString().split('T')[0];
            const formattedTime = date.toTimeString().split(' ')[0].slice(0, 5);

            return (
              <div key={product._id} className="schedule-card">
                <img src={product.image_url} alt={product.message} />
                <div className="schedule-content">
                  <h3 className="schedule-product-name">{product.message}</h3>
                  <div className="schedule-details">
                    <p>
                      <strong>Scheduled for:</strong> {formattedDate} at {formattedTime}
                    </p>

                    <label>Select Platform to Post:</label>
                    <select
                      className="schedule-platform-select"
                      value={selectedPlatforms[product._id] || ''}
                      onChange={(e) => handlePlatformChange(product._id, e.target.value)}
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

                  <div className="schedule-actions">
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
                      <DeleteIcon className="schedule-icon-spacing" /> Cancel Schedule
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Change Modal */}
      {editingPost && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Update Scheduled Time</h3>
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
              >
                Confirm Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduleHistory;