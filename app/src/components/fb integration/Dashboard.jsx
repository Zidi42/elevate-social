import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getWithExpiry } from './storageWithExpiry';
import Sidebar from '../Home/Sidebar';
import './fb.css';

const BASE_URL = 'http://localhost:5000';

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [pages, setPages] = useState([]);
  const [instagramAccounts, setInstagramAccounts] = useState([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [message, setMessage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [posting, setPosting] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [scheduleDateTime, setScheduleDateTime] = useState('');
  const [showSidebar, setShowSidebar] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/api/profile`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
          },
        });
        setUserProfile(response.data.user);
      } catch (error) {
        console.error('Error fetching user profile:', error);
        window.alert('Failed to load user profile.');
      }
    };

    const storedPages = getWithExpiry('fb_pages');
    const storedIG = getWithExpiry('fb_ig_accounts');

    if (storedPages || storedIG) {
      setPages(storedPages || []);
      setInstagramAccounts(storedIG || []);
    } else {
      if (window.confirm('Your session has expired or no pages/accounts were found. Would you like to reconnect now?')) {
        navigate('/facebook-redirect');
      }
    }

    if (location.state) {
      setMessage(location.state.content || '');
      setImageUrl(location.state.image_url || location.state.image || '');
    }

    fetchUserProfile();
  }, [location.state, navigate]);

  const handlePlatformChange = (platformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformId) ? prev.filter((id) => id !== platformId) : [...prev, platformId]
    );
  };

  const handlePost = async (e) => {
    e.preventDefault();

    const token = getWithExpiry('fb_access_token');
    const email = localStorage.getItem('email');

    if (!selectedPlatforms.length) {
      window.alert('Please select at least one platform to post to.');
      return;
    }

    // Removed the check for empty message
    // if (!message) {
    //   window.alert('Please write a message for your post.');
    //   return;
    // }

    if (!token) {
      window.alert('Your session has expired. Please reconnect your account.');
      navigate('/facebook-redirect');
      return;
    }

    const confirmPost = window.confirm(`Are you sure you want to post this to ${selectedPlatforms.length} platform(s)?`);
    if (!confirmPost) return;

    try {
      setPosting(true);
      window.alert('Posting to selected platforms... Please wait.');

      for (const destination_id of selectedPlatforms) {
        console.log(destination_id);
        await axios.post(`${BASE_URL}/api/post`, {
          destination_id,
          message,
          image_url: imageUrl,
          pages,
          instagram_accounts: instagramAccounts,
        });

        const platform = destination_id.startsWith('ig') ? 'Instagram' : 'Facebook';
        
        await axios.post(`${BASE_URL}/posted/api/post`, {
          destination_id,
          message,
          image_url: imageUrl,
          platform,
          posted_at: new Date().toISOString(),
          email,
        });
      }

      await axios.post(`${BASE_URL}/consume-post`, { email });

      window.alert('Posted successfully to selected platforms!');
      setMessage('');
      setImageUrl('');
      setSelectedPlatforms([]);
      navigate('/home');
    } catch (err) {
      console.error(err);
      window.alert('Post failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setPosting(false);
    }
  };

  const handleSchedule = async () => {
    if (!selectedPlatforms.length) {
      window.alert('Please select at least one platform to schedule your post.');
      return;
    }

    // Removed the check for empty message
    // if (!message) {
    //   window.alert('Please write a message for your scheduled post.');
    //   return;
    // }

    if (!scheduleDateTime) {
      window.alert('Please select a date and time for your scheduled post.');
      return;
    }

    const selectedDate = new Date(scheduleDateTime);
    const now = new Date();
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 1);
    const token = getWithExpiry('fb_access_token');
    const email = localStorage.getItem('email');

    if (selectedDate < now) {
      window.alert('You cannot schedule a post in the past. Please select a future date and time.');
      return;
    }

    if (selectedDate > maxDate) {
      window.alert('Scheduled date cannot be more than 1 month in the future.');
      return;
    }

    if (!token) {
      window.alert('Your session has expired. Please reconnect your account.');
      navigate('/facebook-redirect');
      return;
    }

    const confirmSchedule = window.confirm(
      `Are you sure you want to schedule this post for ${selectedDate.toLocaleString()}?`
    );
    if (!confirmSchedule) return;

    try {
      setScheduling(true);
      window.alert('Scheduling your post... Please wait.');

      for (const destination_id of selectedPlatforms) {
        await axios.post(
          `${BASE_URL}/api/schedule-post`,
          {
            destination_id,
            message,
            image_url: imageUrl,
            pages,
            instagram_accounts: instagramAccounts,
            email,
            scheduled_time: scheduleDateTime,
          },
          { withCredentials: true }
        );
      }

      await axios.post(`${BASE_URL}/consume-post`, { email });

      window.alert('Post scheduled successfully!');
      setShowModal(false);
      setScheduleDateTime('');
      setMessage('');
      setImageUrl('');
      setSelectedPlatforms([]);
      navigate('/home');
    } catch (err) {
      console.error(err);
      window.alert('Scheduling failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setScheduling(false);
    }
  };

  const getMaxScheduleDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 1);
    return maxDate.toISOString().slice(0, 16);
  };

  return (
    <div className="dashboard-container">
      <Sidebar
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        userProfile={userProfile}
        navigate={navigate}
        handleOpenModal={() => navigate('/')}
        className={`sidebar2 ${showSidebar ? 'expanded' : 'collapsed'}`}
      />
      <main className="dashboard-main-container">
        <form className="dashboard-form" onSubmit={handlePost}>
          <div className="form-group">
            <label>Select Platforms</label>
            <div className="platform-picker">
              {pages.map((p) => (
                <div
                  key={p.id}
                  className={`platform-card ${selectedPlatforms.includes(p.id) ? 'selected' : ''}`}
                  onClick={() => handlePlatformChange(p.id)}
                >
                  <span className="platform-icon facebook"></span>
                  <span>{p.name}</span>
                </div>
              ))}
              {instagramAccounts.map((ig) => (
                <div
                  key={ig.id}
                  className={`platform-card ${selectedPlatforms.includes(ig.id) ? 'selected' : ''}`}
                  onClick={() => handlePlatformChange(ig.id)}
                >
                  <span className="platform-icon instagram"></span>
                  <span>{ig.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Post Message</label>
            <textarea
              placeholder="Write your message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ whiteSpace: 'pre-wrap' }}
            />
          </div>

          <div className="form-group">
            <label>Image URL (optional)</label>
            <input
              type="url"
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>

          {imageUrl && (
            <div className="image-preview">
              <img src={imageUrl} alt="Preview" onError={(e) => { e.target.style.display = 'none' }} />
            </div>
          )}

          <div className="button-group">
            <button type="submit" className="primary-button" disabled={posting}>
              {posting ? 'Posting...' : 'Post Now'}
            </button>
            <button type="button" className="secondary-button" onClick={() => setShowModal(true)}>
              Schedule Post
            </button>
          </div>
        </form>

        {showModal && (
          <div className="modal-overlay6">
            <div className="modal-content10">
              <div className="modal-header">
                <h3>Schedule Your Post</h3>
                <button className="close-button10" onClick={() => setShowModal(false)}>
                  &times;
                </button>
              </div>

              <div className="form-group">
                <label>Schedule Date & Time</label>
                <input
                  type="datetime-local"
                  value={scheduleDateTime}
                  onChange={(e) => setScheduleDateTime(e.target.value)}
                  min={new Date().toISOString().slice(0, 16)}
                  max={getMaxScheduleDate()}
                  required
                />
              </div>

              <div className="modal-footer">
                <button className="secondary-button" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button className="primary-button" onClick={handleSchedule} disabled={scheduling}>
                  {scheduling ? 'Scheduling...' : 'Confirm Schedule'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;