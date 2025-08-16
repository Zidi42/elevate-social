import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import TimePicker from "react-time-picker";
import "react-calendar/dist/Calendar.css";
import "react-time-picker/dist/TimePicker.css";
import "./SchedulePost.css";

const SchedulePost = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Schedule state
  const [schedule, setSchedule] = useState({
    date: new Date(),
    time: "10:00",
    content: state?.content || "",
    overlayText: state?.overlayText || "",
    template: state?.template || "",
    product: state?.product || {}
  });

  useEffect(() => {
    if (!state) {
      navigate("/product", { replace: true });
    }
  }, [state, navigate]);

  const handleDateChange = (date) => {
    setSchedule(prev => ({ ...prev, date }));
  };

  const handleTimeChange = (time) => {
    setSchedule(prev => ({ ...prev, time }));
  };

  const validateSchedule = () => {
    const now = new Date();
    const scheduledDate = new Date(schedule.date);
    scheduledDate.setHours(...schedule.time.split(':').map(Number));
    
    if (scheduledDate < now) {
      setError("Cannot schedule posts in the past");
      return false;
    }
    if (!schedule.content.trim()) {
      setError("Post content is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateSchedule()) return;

    setLoading(true);
    try {
      // Simulated API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess("Post scheduled successfully!");
      setTimeout(() => {
        navigate("/product");
      }, 2000);
    } catch (err) {
      setError("Failed to schedule post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="schedule-post">
      <h1>Schedule a Post</h1>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="preview-section">
        <h3>Post Preview</h3>
        <div className="preview-content">
          {schedule.template && (
            <img 
              src={schedule.template} 
              alt="Selected template" 
              className="template-preview"
            />
          )}
          <p className="content-preview">{schedule.content}</p>
          {schedule.overlayText && (
            <div className="overlay-preview">{schedule.overlayText}</div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="calendar-container">
          <label htmlFor="schedule-date">Select Date:</label>
          <Calendar
            id="schedule-date"
            onChange={handleDateChange}
            value={schedule.date}
            minDate={new Date()}
          />
        </div>

        <div className="time-container">
          <label htmlFor="schedule-time">Select Time:</label>
          <TimePicker
            id="schedule-time"
            onChange={handleTimeChange}
            value={schedule.time}
            disableClock={true}
            format="h:mm a"
          />
        </div>

        <button 
          type="submit" 
          className="submit-button"
          disabled={loading}
        >
          {loading ? "Scheduling..." : "Confirm Schedule"}
        </button>
      </form>
    </div>
  );
};

export default SchedulePost;