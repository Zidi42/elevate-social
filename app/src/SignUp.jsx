// SignUp.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { MenuItem, Select, FormControl } from "@mui/material";
import axios from "axios";
import curved14 from "./assets/curved14.jpg";
import './SignUp.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

// Business categories and tones
const businessCategories = [
  "Pizza",
  "Shoes",
  "Bakery",
  "Glasses",
  "Watches"
];

const businessTones = [
  { id: "Professional", name: "Professional" },           // General use
  { id: "Luxury", name: "Luxury" },                       // Watches, premium shoes, glasses
  { id: "Trendy", name: "Trendy" },                       // Fashion shoes, glasses
  { id: "Casual", name: "Casual" },                       // Everyday shoes, bakery
  { id: "Fun", name: "Fun" },                             // Pizza, glasses for kids
  { id: "Friendly", name: "Friendly" },                   // Bakery, family pizza shops
  { id: "Elegant", name: "Elegant" },                     // Watches, designer glasses
  { id: "Bold", name: "Bold" },                           // Sneakers, fashion
  { id: "Tasty", name: "Tasty" },                         // Pizza, bakery
  { id: "Nostalgic", name: "Nostalgic" },                 // Traditional bakery, old-style watches
  { id: "Innovative", name: "Innovative" },               // Smartwatches, modern shoe tech
  { id: "Sporty", name: "Sporty" },                       // Athletic shoes, sports watches
  { id: "Minimalist", name: "Minimalist" },               // Sleek glasses, modern watches
  { id: "Playful", name: "Playful" },                     // Pizza marketing, kid-friendly branding
  { id: "Confident", name: "Confident" },                 // Footwear and fashion ads
];


function LocationMarker({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState({ address: "", coordinates: { lat: null, lon: null } });
  const [currentStep, setCurrentStep] = useState(1);
  const [imageCount, setImageCount] = useState(0); // Track number of selected images
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  
  // Update the formData state to include documents and businessLink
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
    media: [], // Changed from string to array to store multiple images
    documents: [], // New field for document files
    businessLink: "", // New field for business link
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    localStorage.removeItem("signup_otp");
    localStorage.removeItem("signup_email");
    localStorage.removeItem("signup_otp_expiry");
  }, []);
  
  // Update handleChange function to handle document files
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    
    if (name === "media" && files) {
      // Handle multiple files for media
      const fileArray = Array.from(files);
      setFormData(prev => ({ ...prev, [name]: fileArray }));
      setImageCount(fileArray.length);
    } else if (name === "documents" && files) {
      // Handle multiple files for documents
      const fileArray = Array.from(files);
      setFormData(prev => ({ ...prev, [name]: fileArray }));
    } else {
      // Handle other form fields
      setFormData(prev => ({ ...prev, [name]: files ? files[0] : value }));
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

  const startResendTimer = () => {
    setResendTimer(60);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) clearInterval(interval);
        return prev - 1;
      });
    }, 1000);
  };

  const sendOtp = async () => {
    if (!email) {
      return setMessage("Email is required");
    }

    const validDomains = ["@gmail.com", "@gift.edu.pk"];
    const isValidDomain = validDomains.some(domain => email.endsWith(domain));
    if (!isValidDomain) {
      return setMessage("Only Gmail or GIFT email addresses are allowed");
    }

    localStorage.removeItem("signup_otp");
    localStorage.removeItem("signup_email");
    localStorage.removeItem("signup_otp_expiry");

    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = Date.now() + 300000;

    localStorage.setItem("signup_otp", generatedOtp);
    localStorage.setItem("signup_email", email);
    localStorage.setItem("signup_otp_expiry", otpExpiry.toString());

    try {
      await fetch("http://localhost:5000/api/send-reset-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: generatedOtp }),
      });
      setIsOtpSent(true);
      startResendTimer();
      setMessage("OTP sent to your email.");
    } catch (error) {
      setMessage("Error sending OTP");
    }
  };

  const verifyOtp = () => {
    const storedOtp = localStorage.getItem("signup_otp");
    const otpExpiry = parseInt(localStorage.getItem("signup_otp_expiry")) || 0;

    if (Date.now() > otpExpiry) return setMessage("OTP has expired. Please request a new one.");
    if (otp === storedOtp) {
      setMessage("OTP verified successfully!");
      setIsVerified(true);
      setFormData((prev) => ({ ...prev, businessEmail: email }));
      localStorage.removeItem("signup_otp");
      localStorage.removeItem("signup_otp_expiry");
      setCurrentStep(2);
    } else {
      setMessage("Invalid OTP. Try again.");
    }
  };

  const resendOtp = () => {
    if (resendTimer > 0) return setMessage(`Please wait ${resendTimer} seconds before resending OTP.`);
    sendOtp();
  };

  const handleMapClick = async (lat, lon) => {
    try {
      const response = await axios.post("http://localhost:5000/get-address", { lat, lon });
      setSelectedLocation({ address: response.data.address, coordinates: { lat, lon } });
    } catch {
      setSelectedLocation({ address: "Selected location", coordinates: { lat, lon } });
    }
  };

  const handleLocationSelect = () => {
    setFormData((prev) => ({ ...prev, businessLocation: selectedLocation.address }));
    setShowLocationModal(false);
  };

  const validateStep = (step) => {
    let tempErrors = {};
    const phoneRegex = /^\d{10,15}$/;

    if (step === 2) {
      if (!formData.businessName) tempErrors.businessName = "Business name is required";
      if (!formData.businessCategory) tempErrors.businessCategory = "Business category is required";
      if (!formData.businessOwner) tempErrors.businessOwner = "Business owner is required";
      if (!formData.businessSize) tempErrors.businessSize = "Business tone is required";
      if (!formData.businessSince) tempErrors.businessSince = "Business since date is required";
    }
    if (step === 3) {
      if (!formData.yourName) tempErrors.yourName = "Your name is required";
      if (!formData.yourRole) tempErrors.yourRole = "Your role is required";
      if (!phoneRegex.test(formData.contactNumber)) tempErrors.contactNumber = "Enter a valid contact number";
      if (!formData.businessLocation) tempErrors.businessLocation = "Business location is required";
      if (!formData.media || formData.media.length < 3) {
        tempErrors.media = "Please upload at least 3 images";
      }
    }
    if (step === 4) {
      if (formData.password.length < 8) tempErrors.password = "Password must be at least 8 characters";
      if (formData.password !== formData.confirmPassword) tempErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) setCurrentStep(currentStep + 1);
  };
  const prevStep = () => setCurrentStep(currentStep - 1);

  // Update handleSubmit function to include documents and businessLink
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(4)) return;
  
    const data = new FormData();
  
    // Add all form fields except media, documents, and confirmPassword
    Object.entries(formData).forEach(([key, value]) => {
      if (key !== "confirmPassword" && key !== "media" && key !== "documents") {
        data.append(key, value);
      }
    });
  
    // Add each media file separately with the same field name
    if (formData.media && formData.media.length > 0) {
      formData.media.forEach((file) => {
        data.append('media', file);
      });
    }
  
    // Add each document file separately with the same field name
    if (formData.documents && formData.documents.length > 0) {
      formData.documents.forEach((file) => {
        data.append('documents', file);
      });
    }
  
    try {
      const response = await axios.post("http://127.0.0.1:5000/api/signup", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (response.status === 201) {
        setMessage("Registration successful! Redirecting to login...");
        setTimeout(() => navigate("/signin"), 2000);
      }
    } catch (error) {
      setMessage(error.response?.data?.error || "Registration error");
    }
  };

  return (
    <div className="signup-page-container">
      <div className="signup-image-container">
        <img src={curved14} alt="Background" className="signup-background-image" />
        <div className="image-overlay-content">
          <h1>Business Sign-Up</h1>
          <div className="step-indicator">
            <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>1. Email Verification</div>
            <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>2. Business Info</div>
            <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3. Personal Info</div>
            <div className={`step ${currentStep >= 4 ? 'active' : ''}`}>4. Security</div>
          </div>
        </div>
        
        {/* Step 1: Email Verification */}
        {currentStep === 1 && (
          <div className="modal-overlay1">
            <div className="modal-content1">
              <h2>Email Verification</h2>
              <div className="form-group">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="uniform-input"
                />
              </div>
              {!isOtpSent ? (
                <button className="otp-button" onClick={sendOtp}>
                  Send OTP
                </button>
              ) : (
                <>
                  <div className="form-group">
                    <input
                      type="text"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      required
                      className="uniform-input"
                    />
                  </div>
                  <button className="otp-button" onClick={verifyOtp}>
                    Verify OTP
                  </button>
                  <button className="otp-button" onClick={resendOtp} disabled={resendTimer > 0}>
                    Resend OTP {resendTimer > 0 && `(${resendTimer}s)`}
                  </button>
                </>
              )}
              {message && (
                <p className={message.includes("success") || message.includes("sent") ? "success-message" : "error-message"}>
                  {message}
                </p>
              )}
            
              <div className="additional-links">
                <p>
                  Already have an account? <Link to="/signin">Login</Link>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Step 2: Business Information */}
      {currentStep === 2 && (
        <div className="signup-content-container">
          <form className="signup-form">
            <h2>Business Information</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Business Name</label>
                <input
                  type="text"
                  name="businessName"
                  placeholder="Business Name"
                  value={formData.businessName}
                  onChange={handleChange}
                  className="uniform-input"
                  required
                />
                {errors.businessName && <p className="error-text">{errors.businessName}</p>}
              </div>

              <div className="form-group">
                <label>Business Category</label>
                <FormControl fullWidth className="uniform-select">
                  <Select
                    name="businessCategory"
                    value={formData.businessCategory}
                    onChange={handleChange}
                    displayEmpty
                    className="uniform-input"
                    required
                  >
                    <MenuItem value="" disabled>Select Business Category</MenuItem>
                    {businessCategories.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                {errors.businessCategory && <p className="error-text">{errors.businessCategory}</p>}
              </div>

              <div className="form-group">
                <label>Business Owner</label>
                <input
                  type="text"
                  name="businessOwner"
                  placeholder="Business Owner"
                  value={formData.businessOwner}
                  onChange={handleChange}
                  className="uniform-input"
                  required
                />
                {errors.businessOwner && <p className="error-text">{errors.businessOwner}</p>}
              </div>

              <div className="form-group">
                <label>Business Since</label>
                <input
                  type="date"
                  name="businessSince"
                  value={formData.businessSince}
                  onChange={handleChange}
                  className="uniform-input"
                 
                  required
                />
                {errors.businessSince && <p className="error-text">{errors.businessSince}</p>}
              </div>
              <div className="form-group">
                <label>Business Tone</label>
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
                {errors.businessSize && <p className="error-text">{errors.businessSize}</p>}
              </div>

              
            </div>

            <div className="form-navigation">
              <button type="button" className="nav-button back-button" onClick={() => setCurrentStep(1)}>
                Back
              </button>
              <button type="button" className="nav-button next-button" onClick={nextStep}>
                Next
              </button>
            </div>
          </form>
        </div>
      )}
      
      {/* Step 3: Personal Information */}
      {currentStep === 3 && (
        <div className="signup-content-container">
          <form className="signup-form">
            <h2>Personal Information</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Your Name</label>
                <input
                  type="text"
                  name="yourName"
                  placeholder="Your Name"
                  value={formData.yourName}
                  onChange={handleChange}
                  className="uniform-input"
                  required
                />
                {errors.yourName && <p className="error-text">{errors.yourName}</p>}
              </div>

              <div className="form-group">
                <label>Your Role</label>
                <input
                  type="text"
                  name="yourRole"
                  placeholder="Your Role"
                  value={formData.yourRole}
                  onChange={handleChange}
                  className="uniform-input"
                  required
                />
                {errors.yourRole && <p className="error-text">{errors.yourRole}</p>}
              </div>

              <div className="form-group">
                <label>Contact Number</label>
                <input
                  type="tel"
                  name="contactNumber"
                  placeholder="Contact Number"
                  value={formData.contactNumber}
                  onChange={handleChange}
                  className="uniform-input"
                  required
                />
                {errors.contactNumber && <p className="error-text">{errors.contactNumber}</p>}
              </div>

              <div className="form-group">
                <label>Business Location</label>
                <input 
                  type="text"
                  name="businessLocation"
                  placeholder="Business Location"
                  value={formData.businessLocation}
                  onClick={() => setShowLocationModal(true)}
                  readOnly
                  className="uniform-input"
                  required
                />
                {errors.businessLocation && <p className="error-text">{errors.businessLocation}</p>}
              </div>

              <div className="form-group">
                <label>Upload Images (Minimum 3)</label>
                <input 
                  type="file" 
                  name="media" 
                  accept="image/*" 
                  onChange={handleChange} 
                  className="uniform-input file-input"
                  multiple
                  required
                />
                <div className="image-count-indicator">
                  {imageCount > 0 ? 
                    `${imageCount} image${imageCount !== 1 ? 's' : ''} selected ${imageCount < 3 ? `(${3 - imageCount} more required)` : ''}` : 
                    "No images selected"}
                </div>
                {errors.media && <p className="error-text">{errors.media}</p>}
              </div>
              
              {/* Add document upload field */}
              <div className="form-group">
                <label>Business Website/Social Media Link</label>
                <input
                  type="url"
                  name="businessLink"
                  placeholder="https://example.com"
                  value={formData.businessLink}
                  onChange={handleChange}
                  className="uniform-input"
                />
              </div>
              
              <div className="form-group">
                <label>Upload Documents (PDF/Word - Max 2)</label>
                <input 
                  type="file" 
                  name="documents" 
                  accept=".pdf,.doc,.docx" 
                  onChange={handleChange} 
                  className="uniform-input file-input"
                  multiple
                />
                {formData.documents && formData.documents.length > 0 && (
                  <div className="document-count-indicator">
                    {formData.documents.length} document(s) selected
                    {formData.documents.length > 2 && (
                      <p className="error-text">Maximum 2 documents allowed</p>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div className="form-navigation">
              <button type="button" className="nav-button back-button" onClick={prevStep}>
                Back
              </button>
              <button type="button" className="nav-button next-button" onClick={nextStep}>
                Next
              </button>
            </div>
          </form>
        </div>
      )}
      
      {/* Step 4: Security */}
      {currentStep === 4 && (
        <div className="signup-content-container">
          <form className="signup-form" onSubmit={handleSubmit}>
            <h2>Create Password</h2>
            <div className="form-grid">
              {["Password", "Confirm Password"].map((label, index) => {
                const isConfirm = label.includes("Confirm");
                return (
                  <div className="form-group" key={label}>
                    <label id="label9">{label}</label>
                    <div className="password-container">
                      <input id="inputfield"
                        type={isConfirm ? (showConfirmPassword ? "text" : "password") : showPassword ? "text" : "password"}
                        name={isConfirm ? "confirmPassword" : "password"}
                        placeholder={label}
                        value={formData[isConfirm ? "confirmPassword" : "password"]}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={() => (isConfirm ? setShowConfirmPassword(!showConfirmPassword) : setShowPassword(!showPassword))}
                      >
                        {isConfirm ? (showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />) : showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </button>
                    </div>
                    {errors[isConfirm ? "confirmPassword" : "password"] && (
                      <p className="error-text">{errors[isConfirm ? "confirmPassword" : "password"]}</p>
                    )}
                  </div>
                );
              })}
            </div>
            
            <div className="form-navigation">
              <button type="button" className="nav-button back-button" onClick={prevStep}>
                Back
              </button>
              <button type="submit" className="nav-button next-button">
                Complete Registration
              </button>
            </div>
            {message && (
              <p className={message.includes("success") ? "success-message" : "error-message"}>
                {message}
              </p>
            )}
          </form>
        </div>
      )}

      {/* Location Selection Modal */}
      {showLocationModal && (
        <div className="location-modal-overlay">
          <div className="location-modal-content">
            <h2>Select Business Location</h2>
            
            <div className="map-container">
              <MapContainer 
                center={selectedLocation.coordinates.lat ? 
                  [selectedLocation.coordinates.lat, selectedLocation.coordinates.lon] : 
                  [20.5937, 78.9629]} // Center of India
                zoom={selectedLocation.coordinates.lat ? 15 : 5}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {selectedLocation.coordinates.lat && (
                  <Marker position={[selectedLocation.coordinates.lat, selectedLocation.coordinates.lon]}>
                    <Popup>{selectedLocation.address}</Popup>
                  </Marker>
                )}
                <LocationMarker onLocationSelect={handleMapClick} />
              </MapContainer>
            </div>
            
            <div className="selected-location">
              <h4>Selected Location:</h4>
              <p>{selectedLocation.address || "No location selected"}</p>
              {selectedLocation.coordinates.lat && (
                <p>Coordinates: {selectedLocation.coordinates.lat.toFixed(4)}, {selectedLocation.coordinates.lon.toFixed(4)}</p>
              )}
            </div>
            
            <div className="form-navigation">
              <button 
                className="nav-button back-button"
                type="button" 
                onClick={() => setShowLocationModal(false)}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="nav-button next-button"
                onClick={handleLocationSelect}
                disabled={!selectedLocation.address}
              >
                Confirm Location
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SignUp;