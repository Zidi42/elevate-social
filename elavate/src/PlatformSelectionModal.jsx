// PlatformSelectionModal.jsx
import React from 'react';

const PlatformSelectionModal = ({
  selectedPlatforms,
  handlePlatformChange,
  setIsPlatformModalOpen,
  handleGenerateContent,
  availablePlatforms
}) => {
  return (
    <div className="modal-overlay">
      <div className="platform-modal">
        <h2>Select Platforms</h2>
        <p>Choose where you want to post this content</p>
        
        <div className="platform-options">
          {availablePlatforms.facebook && (
            <div className="platform-option">
              <input
                type="checkbox"
                id="facebook"
                checked={selectedPlatforms.includes('facebook')}
                onChange={() => handlePlatformChange('facebook')}
              />
              <label htmlFor="facebook">Facebook</label>
            </div>
          )}
          
          {availablePlatforms.instagram && (
            <div className="platform-option">
              <input
                type="checkbox"
                id="instagram"
                checked={selectedPlatforms.includes('instagram')}
                onChange={() => handlePlatformChange('instagram')}
              />
              <label htmlFor="instagram">Instagram</label>
            </div>
          )}
        </div>
        
        <div className="modal-actions">
          <button onClick={() => setIsPlatformModalOpen(false)} className="cancel-btn">
            Cancel
          </button>
          <button onClick={handleGenerateContent} className="generate-btn">
            Generate Content
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlatformSelectionModal;