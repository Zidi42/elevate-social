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
    onSave(blob, productId);
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-con">
        <button className="close-button" onClick={onClose}>
          ×
        </button>
        <ImageEditor imageUrl={imageUrl} onSave={handleSave} />
      </div>
    </div>
  );
};

export default ImageEditorModal;