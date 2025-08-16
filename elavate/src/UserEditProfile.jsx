import React, { useState, useEffect } from "react";
import "./user.css";
import { useNavigate } from 'react-router-dom';
import { MenuItem, Select, InputLabel, FormControl } from "@mui/material";

// Business categories and sizes
const businessCategories = [
  "General",
  "Pizza",
  "Shoes",
  "Bakery",
  "Glasses",
  "Watches"
];

const businessSizes = [
  { value: "small", label: "Small (1-10 employees)" },
  { value: "medium", label: "Medium (11-50 employees)" },
  { value: "large", label: "Large (51-200 employees)" },
  { value: "enterprise", label: "Enterprise (200+ employees)" }
];

const UserEditProfile = () => {
  const [formData, setFormData] = useState({
    businessName: "",
    businessCategory: "",
    businessOwner: "",
    businessSize: "",
    businessSince: "",
    yourName: "",
    yourRole: "",
    contactNumber: "",
    businessEmail: "",
    businessLocation: "",
    video: null,
    password: "",
    status: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [enteredPassword, setEnteredPassword] = useState("");
  const [isPasswordCorrect, setIsPasswordCorrect] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const navigate = useNavigate();

  const fetchProfile = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      alert("You are not logged in!");
      return;
    }
    try {
      const response = await fetch("http://127.0.0.1:5000/api/profile", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(data.user);
      } else {
        const errorData = await response.json();
        console.error("Error fetching profile:", errorData);
        alert(errorData.error || "Error fetching profile.");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Error fetching profile.");
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setIsPasswordCorrect(true);
    setShowPasswordModal(false);
    setIsEditing(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("authToken");
    if (!token) {
      alert("You are not logged in!");
      return;
    }

    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (key !== "status") {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      const response = await fetch("http://127.0.0.1:5000/api/edit", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formDataToSend,
      });

      if (response.ok) {
        alert("Profile updated successfully!");
        setIsEditing(false);
        setIsPasswordCorrect(false);
      } else {
        const errorData = await response.json();
        console.error("Error updating profile:", errorData);
        alert(errorData.error || "Error updating profile.");
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Error updating profile.");
    }
  };

  const renderProfileField = (label, value) => (
    <div className="profile-field">
      <span className="profile-label">{label}:</span>
      <span className="profile-value">{value || "-"}</span>
    </div>
  );

  const renderEditableField = (name, placeholder, type = "text") => {
    if (name === "businessCategory") {
      return (
        <div className="profile-field">
          <label className="profile-label">{placeholder}:</label>
          <FormControl fullWidth className="profile-select-container">
            <Select
              name="businessCategory"
              value={formData.businessCategory}
              onChange={handleChange}
              className="profile-select"
              displayEmpty
            >
              <MenuItem value="" disabled>
                Select Business Category
              </MenuItem>
              {businessCategories.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
      );
    } else if (name === "businessSize") {
      return (
        <div className="profile-field">
          <label className="profile-label">{placeholder}:</label>
          <FormControl fullWidth className="profile-select-container">
            <Select
              name="businessSize"
              value={formData.businessSize}
              onChange={handleChange}
              className="profile-select"
              displayEmpty
            >
              <MenuItem value="" disabled>
                Select Business Size
              </MenuItem>
              {businessSizes.map((size) => (
                <MenuItem key={size.value} value={size.value}>
                  {size.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
      );
    }
    
    return (
      <div className="profile-field">
        <label className="profile-label">{placeholder}:</label>
        <input
          type={type}
          name={name}
          placeholder={placeholder}
          value={formData[name]}
          onChange={handleChange}
          className="profile-input"
        />
      </div>
    );
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h2 className="profile-title">{isEditing ? "Edit Profile" : "View Profile"}</h2>
      </div>

      {!isEditing && !isPasswordCorrect && (
        <div className="profile-card">
          {[
            { label: "Business Name", value: formData.businessName },
            { label: "Category", value: formData.businessCategory },
            { label: "Owner", value: formData.businessOwner },
            { label: "Size", value: formData.businessSize },
            { label: "Since", value: formData.businessSince },
            { label: "Your Name", value: formData.yourName },
            { label: "Your Role", value: formData.yourRole },
            { label: "Contact", value: formData.contactNumber },
            { label: "Email", value: formData.businessEmail },
            { label: "Location", value: formData.businessLocation },
            { label: "Status", value: formData.status },
          ].map((field, index) => renderProfileField(field.label, field.value))}

          <button 
            className="profile-button profile-button-edit"
            onClick={() => setShowPasswordModal(true)}
          >
            Edit Profile
          </button>
        </div>
      )}

      {isPasswordCorrect && isEditing && (
        <form className="profile-edit-form" onSubmit={handleFormSubmit}>
          <div className="profile-card">
            {[
              { name: "businessName", placeholder: "Business Name" },
              { name: "businessCategory", placeholder: "Business Category" },
              { name: "businessOwner", placeholder: "Business Owner" },
              { name: "businessSize", placeholder: "Business Size" },
              { name: "yourName", placeholder: "Your Name" },
              { name: "yourRole", placeholder: "Your Role in Company" },
              { name: "contactNumber", placeholder: "Contact Number" },
              { name: "businessSince", placeholder: "Business Since", type: "date" },
            ].map((field) =>
              renderEditableField(field.name, field.placeholder, field.type)
            )}

            {renderProfileField("Business Email", formData.businessEmail)}
            {renderProfileField("Business Location", formData.businessLocation)}

            <div className="profile-field">
              <label className="profile-label">Upload Video:</label>
              <input
                type="file"
                name="video"
                accept="video/*"
                onChange={handleChange}
                className="profile-file-input"
              />
            </div>

            <div className="profile-form-actions">
              <button
                type="submit"
                className="profile-button profile-button-save"
              >
                Save Changes
              </button>
              <button
                type="button"
                className="profile-button profile-button-cancel"
                onClick={() => {
                  setIsEditing(false);
                  setIsPasswordCorrect(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {showPasswordModal && (
        <div className="profile-modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="profile-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-header">
              <h5>Password Confirmation</h5>
              <button 
                className="profile-modal-close"
                onClick={() => setShowPasswordModal(false)}
              >
                ×
              </button>
            </div>
            <div className="profile-modal-body">
              <form onSubmit={handlePasswordSubmit}>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={enteredPassword}
                  onChange={(e) => setEnteredPassword(e.target.value)}
                  required
                  className="profile-modal-input"
                />
                <button 
                  type="submit" 
                  className="profile-button profile-button-confirm"
                >
                  Confirm
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {showResetPassword && (
        <div className="profile-modal-overlay" onClick={() => setShowResetPassword(false)}>
          <div className="profile-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="profile-modal-header">
              <h5>Reset Password</h5>
              <button 
                className="profile-modal-close"
                onClick={() => setShowResetPassword(false)}
              >
                ×
              </button>
            </div>
            <form className="profile-reset-form">
              <input
                type="email"
                placeholder="Enter your email to reset password"
                required
                className="profile-modal-input"
              />
              <button 
                type="submit" 
                className="profile-button profile-button-reset"
              >
                Send Reset Link
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="profile-footer">
        <button 
          className="profile-forgot-password"
          onClick={() => navigate('/forget')}
        >
          Forgot Password?
        </button>
      </div>
    </div>
  );
};

export default UserEditProfile;
