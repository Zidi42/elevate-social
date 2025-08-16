import React from "react";
import ImageEditor from "./ImageEditor";

import "./ImageEditor.css";

const ImageEditorModal = ({ imageUrl, onClose, onSave, productId }) => {
  const handleOverlayClick = (e) => {
    if (e.target.classList.contains("modal-overlay")) {
      onClose();
    }
  };

  const handleSave = (blob) => {
    // Pass the product ID along with the blob to ensure it's associated with the correct product
    onSave(blob, productId);
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content large-modal">
        <button className="close-button" onClick={onClose}>
          &times;
        </button>
        <ImageEditor imageUrl={imageUrl} onSave={handleSave} />
      </div>
    </div>
  );
};

export default ImageEditorModal;
