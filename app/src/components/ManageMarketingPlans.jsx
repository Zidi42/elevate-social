import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "../styles/ManageMarketingPlans.css";

const API_BASE_URL = "http://127.0.0.1:5000/plans/plans";

const ManageMarketingPlans = () => {
  const [plans, setPlans] = useState([]);
  const [editingPlan, setEditingPlan] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_BASE_URL);
      setPlans(response.data);
      setError(null);
    } catch (error) {
      console.error("Error fetching plans:", error);
      setError("Failed to load marketing plans. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditPlan = (plan) => {
    setEditingPlan({ ...plan });
    setIsModalOpen(true);
  };

  const handleDeletePlan = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      setPlans(plans.filter((plan) => plan._id !== id));
    } catch (error) {
      console.error("Error deleting plan:", error);
      setError("Failed to delete plan. Please try again.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_BASE_URL}/${editingPlan._id}`, {
        name: editingPlan.name,
        price: Number(editingPlan.price),
        duration: editingPlan.duration,
        numberOfPosts: Number(editingPlan.numberOfPosts),
      });

      fetchPlans();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error updating plan:", error);
      setError("Failed to update plan. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="loading-spinner"></div>
        <p>Loading marketing plans...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-wrapper">
        <div className="error-message">
          <span className="error-icon">!</span>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="marketing-plans-container">
      <div className="plans-header">
        <h1>Marketing Plans Management</h1>
        <Link to="/addMarket" className="btn-add-plan">
          <svg className="icon-plus" viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
          </svg>
          Add New Plan
        </Link>
      </div>

      <div className="plans-grid">
        {plans.length === 0 ? (
          <div className="empty-state">
            <svg className="icon-empty" viewBox="0 0 24 24">
              <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
            </svg>
            <p>No marketing plans available</p>
            <Link to="/addMarket" className="btn-add-plan btn-secondary">
              Create your first plan
            </Link>
          </div>
        ) : (
          plans.map((plan) => (
            <div className="plan-card" key={plan._id}>
              <div className="card-header">
                <h3>{plan.name}</h3>
                <div className="price-badge">Rs.{plan.price}</div>
              </div>
              <div className="plan-details">
                <div className="detail-row">
                  <span className="detail-label">Duration:</span>
                  <span className="detail-value">{plan.duration}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Posts Included:</span>
                  <span className="detail-value">{plan.numberOfPosts}</span>
                </div>
              </div>
              <div className="card-actions">
                <button
                  className="btn-action btn-edit"
                  onClick={() => handleEditPlan(plan)}
                >
                  Edit
                </button>
                <button
                  className="btn-action btn-delete"
                  onClick={() => handleDeletePlan(plan._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Plan Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="edit-plan-modal">
            <div className="modal-header2">
              <h2>Edit Marketing Plan</h2>
              
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Plan Name</label>
                <input
                  type="text"
                  value={editingPlan.name}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Price (Rs.)</label>
                <input
                  type="number"
                  value={editingPlan.price}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, price: e.target.value })
                  }
                  required
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label>Duration</label>
                <input
                  type="text"
                  value={editingPlan.duration}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, duration: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Number of Posts</label>
                <input
                  type="number"
                  value={editingPlan.numberOfPosts}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      numberOfPosts: e.target.value,
                    })
                  }
                  required
                  min="1"
                />
              </div>
              {error && <div className="error-text">{error}</div>}
              <div className="modal-footer">
                <button type="submit" className="btn-action btn-edit">
                  Save Changes
                </button>
                <button
                  type="button"
                  className="btn-action btn-delete"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageMarketingPlans;