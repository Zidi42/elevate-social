import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { getWithExpiry } from './storageWithExpiry';
import './fb.css';

const BASE_URL = 'http://localhost:5000';

function Dashboard() {
  const location = useLocation();
  const [pages, setPages] = useState([]);
  const [instagramAccounts, setInstagramAccounts] = useState([]);
  const [selected, setSelected] = useState('');
  const [message, setMessage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [posting, setPosting] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [scheduleDateTime, setScheduleDateTime] = useState('');

  useEffect(() => {
    const storedPages = getWithExpiry('fb_pages');
    const storedIG = getWithExpiry('fb_ig_accounts');

    console.log('Pages from storage:', storedPages);
    console.log('IG accounts from storage:', storedIG);

    if (storedPages || storedIG) {
      setPages(storedPages || []);
      setInstagramAccounts(storedIG || []);
    } else {
      alert('Session expired or no pages/accounts found. Please re-authenticate.');
    }

    if (location.state) {
      setMessage(location.state.content || '');
      setImageUrl(location.state.image || '');
    }
  }, [location.state]);

  const handlePost = async (e) => {
    e.preventDefault();

    const token = getWithExpiry('fb_access_token');
    const email = localStorage.getItem('email');
    if (!selected || !message || !token) {
      alert("Please fill all fields.");
      return;
    }

    try {
      setPosting(true);

      await axios.post(`${BASE_URL}/api/post`, {
        destination_id: selected,
        message,
        image_url: imageUrl,
        pages,
        instagram_accounts: instagramAccounts,
      });

      const response = await axios.post(`${BASE_URL}/posted/api/post`, {
        destination_id: selected,
        message,
        image_url: imageUrl,
        platform: selected.startsWith('ig') ? 'Instagram' : 'Facebook',
        posted_at: new Date().toISOString(),
        email,
      });

      await axios.post(`${BASE_URL}/consume-post`, { email });

      if (response.status === 201) {
        alert('Post successful & stored in DB.');
      } else {
        alert('Post successful, but failed to save to DB.');
      }
    } catch (err) {
      alert('Post Failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setPosting(false);
    }
  };

  const handleSchedule = async () => {
    if (!selected || !message || !scheduleDateTime) {
      alert("Please complete all fields for scheduling.");
      return;
    }

    const selectedDate = new Date(scheduleDateTime);
    const now = new Date();
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 1);
    const token = getWithExpiry('fb_access_token');
    const email = localStorage.getItem('email');

    if (selectedDate < now) {
      alert("You cannot schedule a post in the past.");
      return;
    }

    if (selectedDate > maxDate) {
      alert("Scheduled date cannot be more than 1 month in the future.");
      return;
    }

    try {
      setScheduling(true);

      const response = await axios.post(`${BASE_URL}/api/schedule-post`, {
        destination_id: selected,
        message,
        image_url: imageUrl,
        pages,
        instagram_accounts: instagramAccounts,
        email,
        scheduled_time: scheduleDateTime,
      }, {
        withCredentials: true
      });

      await axios.post(`${BASE_URL}/consume-post`, { email });

      alert('Scheduled Successfully: ' + response.data.message);
      setShowModal(false);
      setScheduleDateTime('');
    } catch (err) {
      console.error(err);
      alert('Scheduling Failed: ' + (err.response?.data?.error || err.message));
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
      <br />
      <br />
      <br />
      <form className="dashboard-form" onSubmit={handlePost}>
        <div className="form-group">
          <label>Select Destination</label>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            required
          >
            <option value="">Select destination</option>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                Instagram: {p.name}
              </option>
            ))}
            {instagramAccounts.map((ig) => (
              <option key={ig.id} value={ig.id}>
                Facebook: {ig.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Post Message</label>
          <textarea
            placeholder="Write your message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Image URL</label>
          <input
            type="url"
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>

        {imageUrl && (
          <div className="image-preview">
            <img src={imageUrl} alt="Preview" />
          </div>
        )}

        <div className="button-group">
          <button type="submit" className="primary-button" disabled={posting}>
            {posting ? 'Posting...' : 'Post Now'}
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setShowModal(true)}
          >
            Schedule Post
          </button>
        </div>
      </form>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Schedule Your Post</h3>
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
              <button
                className="secondary-button"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                className="primary-button"
                onClick={handleSchedule}
                disabled={scheduling}
              >
                {scheduling ? 'Scheduling...' : 'Confirm Schedule'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
