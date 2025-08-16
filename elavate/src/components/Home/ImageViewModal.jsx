const ImageViewModal = ({ viewImageModal, setViewImageModal }) => {
  return (
    <div className="modal-overlay">
      <div className="image-view-modal">
        <button
          className="close-btn"
          onClick={() => setViewImageModal(null)}
        >
          ×
        </button>
        <img
          src={`http://localhost:5000/product/image/${viewImageModal}`}
          alt="Full size preview"
          className="image-view"
        />
      </div>
    </div>
  );
};

export default ImageViewModal;