import React, { useState, useEffect } from "react";
import { useNavigate,Link } from 'react-router-dom';
import { MenuItem, Select, FormControl } from "@mui/material";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from './components/Home/Sidebar';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import "./user.css";

// Business categories and tones
const businessCategories = [
  "General",
  "Pizza",
  "Shoes",
  "Bakery",
  "Glasses",
  "Watches"
];

const businessTones = [
  { id: "Professional", name: "Professional" },
  { id: "Luxury", name: "Luxury" },
  { id: "Trendy", name: "Trendy" },
  { id: "Casual", name: "Casual" },
  { id: "Fun", name: "Fun" },
  { id: "Friendly", name: "Friendly" },
  { id: "Elegant", name: "Elegant" },
  { id: "Bold", name: "Bold" },
  { id: "Tasty", name: "Tasty" },
  { id: "Nostalgic", name: "Nostalgic" },
  { id: "Innovative", name: "Innovative" },
  { id: "Sporty", name: "Sporty" },
  { id: "Minimalist", name: "Minimalist" },
  { id: "Playful", name: "Playful" },
  { id: "Confident", name: "Confident" },
];

const UserEditProfile = () => {
  // Update formData state to include documents and businessLink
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
    media: [],  // Changed from string to array
    documents: [], // Add documents array
    businessLink: "", // Add business link
    password: "",
    status: "",
    feedback: "", // Changed from rejectionFeedback to feedback
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [enteredPassword, setEnteredPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordCorrect, setIsPasswordCorrect] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const navigate = useNavigate();

  const fetchProfile = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      toast.error("You are not logged in!");
      navigate('/login');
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
        setUserProfile(data.user);
      } else {
        const errorData = await response.json();
        console.error("Error fetching profile:", errorData);
        toast.error(errorData.error || "Error fetching profile.");
      }
    } catch (error) {
      console.error("Network error:", error);
      toast.error("Error fetching profile.");
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [navigate]);

  // Update handleChange function to handle document files
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    // Check if status should be updated (when rejected and changing documents or businessLink)
    const shouldUpdateStatus = formData.status === "rejected" && 
      (name === "documents" || name === "businessLink");
    
    if (name === "media" && files) {
      // Handle multiple files
      const filesArray = Array.from(files);
      const existingMedia = Array.isArray(formData.media) ? formData.media.filter(item => typeof item === 'string') : [];
      const newMedia = [...existingMedia, ...filesArray];
      
      // Limit to 3 images
      const limitedMedia = newMedia.slice(0, 3);
      
      setFormData((prev) => ({
        ...prev,
        [name]: limitedMedia,
      }));
    } else if (name === "documents" && files) {
      // Handle multiple document files
      const filesArray = Array.from(files);
      const existingDocs = Array.isArray(formData.documents) ? formData.documents.filter(item => typeof item === 'string') : [];
      const newDocs = [...existingDocs, ...filesArray];
      
      // Limit to 2 documents
      const limitedDocs = newDocs.slice(0, 2);
      
      setFormData((prev) => ({
        ...prev,
        [name]: limitedDocs,
        // If status was rejected and documents changed, set to pending
        ...(shouldUpdateStatus && { status: "pending", feedback: "" })
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: files ? files[0] : value,
        // If status was rejected and businessLink changed, set to pending
        ...(shouldUpdateStatus && { status: "pending", feedback: "" })
      }));
    }
  };

  const handleToneChange = (toneId) => {
    const selected = formData.businessSize
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (selected.includes(toneId)) {
      setFormData((prev) => ({
        ...prev,
        businessSize: selected.filter((id) => id !== toneId).join(", "),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        businessSize: [...selected, toneId].join(", "),
      }));
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setIsPasswordCorrect(true);
    setShowPasswordModal(false);
    setIsEditing(true);
    setEnteredPassword(""); // Clear password input after submission
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("authToken");
    if (!token) {
      toast.error("You are not logged in!");
      navigate('/login');
      return;
    }
  
    // Validate that there are exactly 3 images
    if (!Array.isArray(formData.media) || formData.media.length !== 3) {
      toast.error("You must have exactly 3 images for your profile.");
      return;
    }
  
    // Validate documents (max 2)
    if (Array.isArray(formData.documents) && formData.documents.length > 2) {
      toast.error("You can have a maximum of 2 documents.");
      return;
    }

    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (key !== "status" && key !== "feedback") {
        if (key === "media" && Array.isArray(formData[key])) {
          // Get existing media paths (strings) to preserve
          const existingMedia = formData[key]
            .filter(item => typeof item === 'string')
            .join(',');
          
          if (existingMedia) {
            formDataToSend.append('preserve_media', existingMedia);
          }
          
          // Append each new file separately
          formData[key].forEach((file) => {
            if (typeof file === 'object') {
              formDataToSend.append(`media`, file);
            }
          });
        } else if (key === "documents" && Array.isArray(formData[key])) {
          // Get existing document paths (strings) to preserve
          const existingDocs = formData[key]
            .filter(item => typeof item === 'string')
            .join(',');
          
          if (existingDocs) {
            formDataToSend.append('preserve_documents', existingDocs);
          }
          
          // Append each new document file separately
          formData[key].forEach((file) => {
            if (typeof file === 'object') {
              formDataToSend.append(`documents`, file);
            }
          });
        } else {
          formDataToSend.append(key, formData[key]);
        }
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
        toast.success("Profile updated successfully!");
        setIsEditing(false);
        setIsPasswordCorrect(false);
        fetchProfile(); // Refresh profile data
      } else {
        const errorData = await response.json();
        console.error("Error updating profile:", errorData);
        toast.error(errorData.error || "Error updating profile.");
      }
    } catch (error) {
      console.error("Network error:", error);
      toast.error("Error updating profile.");
    }
  };

  const handleOpenModal = () => {
    navigate('/');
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
          <FormControl fullWidth className="uniform-select">
            <Select
              name="businessCategory"
              value={formData.businessCategory}
              onChange={handleChange}
              displayEmpty
              required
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
          <div className="tone-picker">
            {businessTones.map((tone) => (
              <div
                key={tone.id}
                className={`tone-card ${formData.businessSize.includes(tone.id) ? 'selected' : ''}`}
                onClick={() => handleToneChange(tone.id)}
              >
                <span>{tone.name}</span>
              </div>
            ))}
          </div>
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
          className="uniform-input"
          required
        />
      </div>
    );
  };

  const handleRemoveImage = (index) => {
    setFormData(prev => ({
      ...prev,
      media: prev.media.filter((_, i) => i !== index)
    }));
  };

  const handleRemoveDocument = (index) => {
    // Check if status should be updated (when rejected and removing documents)
    const shouldUpdateStatus = formData.status === "rejected";
    
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index),
      // If status was rejected and documents changed, set to pending
      ...(shouldUpdateStatus && { status: "pending", feedback: "" })
    }));
  };

  return (
    <div className="profile-container">
      <Sidebar
        showSidebar={showSidebar}
        setShowSidebar={setShowSidebar}
        userProfile={userProfile}
        navigate={navigate}
        handleOpenModal={handleOpenModal}
        className={`sidebar2 ${showSidebar ? 'expanded' : 'collapsed'}`}
      />
      <main className="profile-main-container">
        <div className="profile-header">
          <br/>
          <br />
          <h1 className="profile-title">{isEditing ? "Edit Profile" : "View Profile"}</h1>
        </div>

        {!isEditing && !isPasswordCorrect && (
          <div className="profile-card">
            {/* Display rejection feedback if status is rejected */}
            {formData.status === "rejected" && formData.feedback && (
              <div className="rejection-feedback">
                <h4 className="rejection-title">Rejection Reason:</h4>
                <p className="rejection-message">{formData.feedback}</p>
              </div>
            )}
            
            {[
              { label: "Business Name", value: formData.businessName },
              { label: "Category", value: formData.businessCategory },
              { label: "Owner", value: formData.businessOwner },
              { label: "Tone", value: formData.businessSize },
              { label: "Since", value: formData.businessSince },
              { label: "Your Name", value: formData.yourName },
              { label: "Your Role", value: formData.yourRole },
              { label: "Contact", value: formData.contactNumber },
              { label: "Email", value: formData.businessEmail },
              { label: "Location", value: formData.businessLocation },
              { label: "Business Link", value: formData.businessLink },
              { label: "Status", value: formData.status },
            ].map((field, index) => renderProfileField(field.label, field.value))}

            {/* Display media section after all data */}
            {formData.media && (
              <div className="media-section">
                <h3>Business Media</h3>
                <div className="media-grid">
                  {Array.isArray(formData.media) ? (
                    formData.media.map((mediaItem, index) => (
                      <div key={index} className="media-item">
                        <img
                          src={`http://127.0.0.1:5000${mediaItem}`}
                          alt={`${formData.businessName} ${index + 1}`}
                          className="media-thumbnail"
                        />
                      </div>
                    ))
                  ) : (
                    <div className="media-item">
                      <img
                        src={`http://127.0.0.1:5000${formData.media}`}
                        alt={formData.businessName}
                        className="media-thumbnail"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Display documents section */}
            {formData.documents && formData.documents.length > 0 && (
              <div className="documents-section">
                <h3>Business Documents</h3>
                <div className="documents-list">
                  {Array.isArray(formData.documents) && formData.documents.map((doc, index) => (
                    <div key={index} className="document-item">
                      <a 
                        href={`http://127.0.0.1:5000${doc}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="document-link"
                      >
                        Document {index + 1}
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button 
              className="profile-button profile-button-edit"
              onClick={() => setShowPasswordModal(true)}
            >
              Edit Profile
            </button>
            <div className="profile-footer">
          <Link className="profile-forgot-password" to="/forget">
            Forgot Password?
          </Link>
        </div>
          </div>
        )}

        {isPasswordCorrect && isEditing && (
          <form className="profile-edit-form" onSubmit={handleFormSubmit}>
            <div className="profile-card">
              {[
                { name: "businessName", placeholder: "Business Name" },
                { name: "businessCategory", placeholder: "Business Category" },
                { name: "businessOwner", placeholder: "Business Owner" },
                { name: "businessSize", placeholder: "Business Tone" },
                { name: "businessSince", placeholder: "Business Since", type: "date" },
                { name: "yourName", placeholder: "Your Name" },
                { name: "yourRole", placeholder: "Your Role in Company" },
                { name: "contactNumber", placeholder: "Contact Number" },
              ].map((field) =>
                renderEditableField(field.name, field.placeholder, field.type)
              )}

              {renderProfileField("Business Email", formData.businessEmail)}
              {renderProfileField("Business Location", formData.businessLocation)}

              <div className="profile-field">
                <label className="profile-label">Upload Images:</label>
                <input
                  type="file"
                  name="media"
                  accept="image/*"
                  onChange={handleChange}
                  className="uniform-input file-input"
                  multiple  // Add this to allow multiple file selection
                />
                {Array.isArray(formData.media) && formData.media.length > 0 && (
                  <div className="selected-images-preview">
                    <p>{formData.media.length} image(s) selected - You must have exactly 3 images</p>
                    <div className="selected-images-grid">
                      {formData.media.map((file, index) => (
                        <div key={index} className="selected-image-item">
                          <img 
                            src={typeof file === 'string' ? `http://127.0.0.1:5000${file}` : URL.createObjectURL(file)} 
                            alt={`Selected ${index + 1}`} 
                            className="selected-image-thumbnail" 
                          />
                          <button 
                            type="button" 
                            className="remove-image-btn" 
                            onClick={() => handleRemoveImage(index)}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Add business link field */}
              <div className="profile-field">
                <label className="profile-label">Business Link:</label>
                <input
                  type="url"
                  name="businessLink"
                  placeholder="Enter your business website URL"
                  value={formData.businessLink || ""}
                  onChange={handleChange}
                  className="uniform-input"
                />
              </div>

              {/* Add document upload field */}
              <div className="profile-field">
                <label className="profile-label">Upload Documents:</label>
                <input
                  type="file"
                  name="documents"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleChange}
                  className="uniform-input file-input"
                  multiple
                />
                {Array.isArray(formData.documents) && formData.documents.length > 0 && (
                  <div className="selected-documents-preview">
                    <p>{formData.documents.length} document(s) selected - Maximum 2 documents</p>
                    <div className="selected-documents-list">
                      {formData.documents.map((file, index) => (
                        <div key={index} className="selected-document-item">
                          <span className="document-name">
                            {typeof file === 'string' 
                              ? file.split('/').pop() 
                              : file.name}
                          </span>
                          <button 
                            type="button" 
                            className="remove-document-btn" 
                            onClick={() => handleRemoveDocument(index)}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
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
                  <div className="password-container">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
                      value={enteredPassword}
                      onChange={(e) => setEnteredPassword(e.target.value)}
                      required
                      className="uniform-input"
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={togglePasswordVisibility}
                    >
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </button>
                  </div>
                  <button 
                    type="submit" 
                    className="profile-button profile-button-edit"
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
                  className="uniform-input"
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

        
      </main>
    </div>
  );
};



export default UserEditProfile;