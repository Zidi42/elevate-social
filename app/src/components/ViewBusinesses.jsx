import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/ViewBusinesses.css";

const ViewBusinesses = () => {
  const [businesses, setBusinesses] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [mediaArray, setMediaArray] = useState([]);
  const [isZoomed, setIsZoomed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rejectionModal, setRejectionModal] = useState({ 
    isOpen: false, 
    id: null, 
    feedback: "" 
  });

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://127.0.0.1:5000/api/update-status", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setBusinesses(data.users);
      } else {
        setError(data.error || "Failed to fetch businesses");
      }
    } catch (error) {
      console.error("Error fetching businesses:", error);
      setError("Error fetching businesses. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      setLoading(true);
      
      const response = await fetch("http://127.0.0.1:5000/api/update-status", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ user_id: id, status: "approved" }),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Update the specific business in state
        setBusinesses(prevBusinesses => 
          prevBusinesses.map(biz => 
            biz._id === id ? { ...biz, status: "approved" } : biz
          )
        );
        
        // Small delay for smooth UI transition
        await new Promise(resolve => setTimeout(resolve, 300));
        setSelectedBusiness(null);
      } else {
        setError(data.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      setError("Error updating status.");
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    const { id, feedback } = rejectionModal;
    if (!feedback.trim()) {
      setError("Feedback is required for rejection.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("http://127.0.0.1:5000/api/update-status", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ user_id: id, status: "rejected", feedback }),
      });
      const data = await response.json();
      if (response.ok) {
        // Update the specific business in state
        setBusinesses(prevBusinesses => 
          prevBusinesses.map(biz => 
            biz._id === id ? { ...biz, status: "rejected", feedback } : biz
          )
        );
        setRejectionModal({ isOpen: false, id: null, feedback: "" });
        setSelectedBusiness(null);
      } else {
        setError(data.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Error rejecting business:", error);
      setError("Error rejecting business.");
    } finally {
      setLoading(false);
    }
  };

  const openDetailsModal = (business) => {
    setSelectedBusiness(business);
  };

  const closeDetailsModal = () => {
    setSelectedBusiness(null);
  };

  const openMediaModal = (mediaUrl, index, mediaItems) => {
    setSelectedMedia(mediaUrl);
    setCurrentMediaIndex(index);
    setMediaArray(mediaItems);
    setIsZoomed(false);
  };
  
  const nextImage = () => {
    if (currentMediaIndex < mediaArray.length - 1) {
      setCurrentMediaIndex(currentMediaIndex + 1);
      setSelectedMedia(`http://127.0.0.1:5000${mediaArray[currentMediaIndex + 1]}`);
      setIsZoomed(false);
    }
  };
  
  const prevImage = () => {
    if (currentMediaIndex > 0) {
      setCurrentMediaIndex(currentMediaIndex - 1);
      setSelectedMedia(`http://127.0.0.1:5000${mediaArray[currentMediaIndex - 1]}`);
      setIsZoomed(false);
    }
  };
  
  const toggleZoom = () => {
    setIsZoomed(!isZoomed);
  };

  const filterBusinesses = () => {
    let filtered = businesses.filter(biz => {
      return biz._id !== "687f626193c13e1bdd342e6b" && biz.role !== "admin";
    });

    if (activeTab === "Approved") {
      filtered = filtered.filter((biz) => biz.status.toLowerCase() === "approved");
    } else if (activeTab === "Pending") {
      filtered = filtered.filter((biz) => biz.status.toLowerCase() === "pending");
    }

    if (searchTerm.trim()) {
      filtered = filtered.filter((biz) =>
        biz.businessName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    return filtered;
  };

  if (loading) {
    return (
      <div className="view-businesses-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading businesses...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="view-businesses-container">
        <div className="error-state">
          <div className="error-message">
            <span className="error-icon">!</span>
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="view-businesses-container">
      <div className="header-wrapper">
        <div className="header-content">
          <h1>Business Management</h1>
          <div className="search-wrapper">
            <input
              type="text"
              placeholder="Search businesses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="search-icon" viewBox="0 0 24 24">
              <path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 0 0 1.48-5.34c-.47-2.78-2.79-5-5.59-5.34a6.505 6.505 0 0 0-7.27 7.27c.34 2.8 2.56 5.12 5.34 5.59a6.5 6.5 0 0 0 5.34-1.48l.27.28v.79l4.25 4.25c.41.41 1.08.41 1.49 0 .41-.41.41-1.08 0-1.49L15.5 14zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="controls-wrapper">
        <div className="tabs-wrapper">
          <div className="tabs-list">
            <button
              className={`tab-btn ${activeTab === "All" ? "active-tab" : ""}`}
              onClick={() => setActiveTab("All")}
            >
              All Businesses
            </button>
            <button
              className={`tab-btn ${activeTab === "Approved" ? "active-tab" : ""}`}
              onClick={() => setActiveTab("Approved")}
            >
              Approved
            </button>
            <button
              className={`tab-btn ${activeTab === "Pending" ? "active-tab" : ""}`}
              onClick={() => setActiveTab("Pending")}
            >
              Pending Review
            </button>
          </div>
        </div>
      </div>

      <div className="business-list-wrapper">
        {filterBusinesses().length > 0 ? (
          <div className="business-grid">
            {filterBusinesses().map((biz) => (
              <div key={biz._id || biz.id} className="business-card">
                <div className="card-header">
                  <h4>{biz.businessName}</h4>
                  <div className={`status-tag status-${biz.status.toLowerCase()}`}>
                    {biz.status}
                  </div>
                </div>
                <div className="card-content">
                  <div className="business-info">
                    <div className="info-row">
                      <span className="info-label">Owner:</span>
                      <span className="info-value">{biz.businessOwner}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Category:</span>
                      <span className="info-value">{biz.businessCategory}</span>
                    </div>
                  </div>
                  
                  <div className="card-actions">
                    <button
                      className="btn-details"
                      onClick={() => openDetailsModal(biz)}
                      style={{ padding: '0.75rem', margin: '0.5rem 0' }}
                    >
                      View Details
                    </button>
                    
                    {biz.status.toLowerCase() === "pending" && (
                      <div className="action-group">
                        <button
                          className="btn-action btn-approve"
                          onClick={() => handleApprove(biz._id || biz.id)}
                        >
                          Approve
                        </button>
                        <button
                          className="btn-action btn-reject"
                          onClick={() =>
                            setRejectionModal({ isOpen: true, id: biz._id || biz.id, feedback: "" })
                          }
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No businesses found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Business Details Modal */}
      {selectedBusiness && (
        <div className="modal-backdrop">
          <div className="details-modal">
            <div className="modal-header">
              <h2>{selectedBusiness.businessName}</h2>
              <button onClick={closeDetailsModal} className="modal-close-btn2">
                X
              </button>
            </div>
            <div className="modal-body">
              <div className="section">
                <h3>Business Information</h3>
                <div className="details-grid">
                  <div className="detail-row">
                    <span className="detail-label">Category:</span>
                    <span className="detail-value">{selectedBusiness.businessCategory}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Owner:</span>
                    <span className="detail-value">{selectedBusiness.businessOwner}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Size:</span>
                    <span className="detail-value">{selectedBusiness.businessSize}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Established:</span>
                    <span className="detail-value">{selectedBusiness.businessSince}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Contact:</span>
                    <span className="detail-value">{selectedBusiness.contactNumber}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Email:</span>
                    <span className="detail-value">{selectedBusiness.businessEmail}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Location:</span>
                    <span className="detail-value">{selectedBusiness.businessLocation}</span>
                  </div>

                   {selectedBusiness.businessLink && (
            <div className="detail-row">
            <span className="detail-label">Business Link:</span>
            <span className="detail-value">
            <a 
            href={selectedBusiness.businessLink.startsWith('http') ? selectedBusiness.businessLink : `https://${selectedBusiness.businessLink}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="business-link"
            >
            {selectedBusiness.businessLink}
            </a>
            </span>
            </div>
            )}
                  <div className="detail-row">
                    <span className="detail-label">Status:</span>
                    <span className={`status-value status-${selectedBusiness.status.toLowerCase()}`}>
                      {selectedBusiness.status}
                    </span>
                  </div>
                  
                  {selectedBusiness.status.toLowerCase() === "rejected" && selectedBusiness.feedback && (
                    <div className="detail-row rejection-feedback">
                      <span className="detail-label">Rejection Reason:</span>
                      <span className="detail-value rejection-message">{selectedBusiness.feedback}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {selectedBusiness.media && (
                <div className="media-section">
                  <h3>Business Media</h3>
                  <div className="media-grid">
                    {Array.isArray(selectedBusiness.media) ? (
                      selectedBusiness.media.map((mediaItem, index) => (
                        <div 
                          key={index}
                          className="media-item"
                          onClick={() => openMediaModal(
                            `http://127.0.0.1:5000${mediaItem}`,
                            index,
                            selectedBusiness.media
                          )}
                        >
                          <img
                            src={`http://127.0.0.1:5000${mediaItem}`}
                            alt={`${selectedBusiness.businessName} ${index + 1}`}
                            className="media-thumbnail"
                          />
                        </div>
                      ))
                    ) : (
                      <div 
                        className="media-item"
                        onClick={() => openMediaModal(
                          `http://127.0.0.1:5000${selectedBusiness.media}`,
                          0,
                          [selectedBusiness.media]
                        )}
                      >
                        <img
                          src={`http://127.0.0.1:5000${selectedBusiness.media}`}
                          alt={selectedBusiness.businessName}
                          className="media-thumbnail"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
           
            {selectedBusiness.documents && Array.isArray(selectedBusiness.documents) && selectedBusiness.documents.length > 0 && (
            <div className="document-section">
            <h3>Business Documents</h3>
            <div className="document-list">
            {selectedBusiness.documents.map((docItem, index) => (
            <div key={index} className="document-item">
            <a 
            href={`http://127.0.0.1:5000${docItem}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="document-link"
            >
            {docItem.split('_').pop()} {/* Display filename without UUID prefix */}
            </a>
            </div>
            ))}
            </div>
            <br />
            <br />
            </div>
            )}
            
           
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Media Modal */}
      {selectedMedia && (
        <div className="modal-backdrop media-backdrop">
          <div className="media-modal">
            <div className="modal-header">
              <h2>Media Preview</h2>
              <button onClick={() => setSelectedMedia(null)} className="btn-close">
                &times;
              </button>
            </div>
            <div className="modal-body">
              <img
                src={selectedMedia}
                alt="Business Media"
                className={`media-fullsize ${isZoomed ? 'zoomed' : 'zoom-effect'}`}
                onClick={toggleZoom}
              />
              
              {mediaArray.length > 1 && (
                <div className="media-counter">
                  {currentMediaIndex + 1} / {mediaArray.length}
                </div>
              )}
              
              {mediaArray.length > 1 && !isZoomed && (
                <div className="media-controls">
                  <button 
                    className="media-nav-btn"
                    onClick={prevImage}
                    disabled={currentMediaIndex === 0}
                    style={{ opacity: currentMediaIndex === 0 ? 0.5 : 1 }}
                  >
                    &#10094;
                  </button>
                  <button 
                    className="media-nav-btn"
                    onClick={nextImage}
                    disabled={currentMediaIndex === mediaArray.length - 1}
                    style={{ opacity: currentMediaIndex === mediaArray.length - 1 ? 0.5 : 1 }}
                  >
                    &#10095;
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Rejection Modal */}
      {rejectionModal.isOpen && (
        <div className="modal-backdrop">
          <div className="feedback-modal">
            <div className="modal-header">
              <h2>Provide Feedback</h2>
              <button 
                onClick={() => setRejectionModal({ isOpen: false, id: null, feedback: "" })} 
                className="btn-close"
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              {error && <div className="error-text">{error}</div>}
              <textarea
                placeholder="Enter your feedback here..."
                value={rejectionModal.feedback}
                onChange={(e) =>
                  setRejectionModal({ ...rejectionModal, feedback: e.target.value })
                }
              />
              <div className="modal-footer">
                <button
                  className="btn-primary btn-reject"
                  onClick={handleReject}
                >
                  Submit Rejection
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => setRejectionModal({ isOpen: false, id: null, feedback: "" })}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewBusinesses;