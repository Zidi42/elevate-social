import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/AddMarketingPlan.css";

const API_BASE_URL = "http://127.0.0.1:5000/plans/plans";

const AddMarketingPlan = () => {
  const [formData, setFormData] = useState({
    name: "",
    numberOfPosts: "",
    duration: "",
    price: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.name || !formData.numberOfPosts || !formData.duration || !formData.price) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);
      await axios.post(API_BASE_URL, {
        ...formData,
        numberOfPosts: Number(formData.numberOfPosts),
        price: Number(formData.price)
      });
      navigate("/manageMarket");
    } catch (error) {
      console.error("Error adding plan:", error);
      setError("Failed to add plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/manageMarket");
  };

  return (
    <div className="add-plan-container">
      <div className="form-card">
        <div className="form-header">
          <h1>Create New Marketing Plan</h1>
          <p className="form-description">Fill in the details below to create a new marketing plan</p>
        </div>

        {error && (
          <div className="error-message">
            <svg className="error-icon" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Plan Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Premium Package"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="numberOfPosts">Number of Posts</label>
            <input
              type="number"
              id="numberOfPosts"
              name="numberOfPosts"
              value={formData.numberOfPosts}
              onChange={handleChange}
              placeholder="e.g. 10"
              min="1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="duration">Duration</label>
            <input
              type="text"
              id="duration"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              placeholder="e.g. 1 month"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Price (RS)</label>
            <div className="price-input-container">
              
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="e.g. 99.99"
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="form-actions">
           
            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >

              {loading ? (
                <>
                  <svg className="spinner" viewBox="0 0 50 50">
                    <circle cx="25" cy="25" r="20" fill="none" strokeWidth="5"></circle>
                  </svg>
                  Creating...
                </>
              ) : (
                "Create Plan"
              )}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMarketingPlan;