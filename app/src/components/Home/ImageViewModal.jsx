const ImageViewModal = ({ viewImageModal, setViewImageModal }) => {
  // Check if viewImageModal is a full URL (Cloudinary) or just an ID (GridFS)
  const isCloudinaryUrl = viewImageModal && viewImageModal.startsWith('http');
  const imageUrl = isCloudinaryUrl 
    ? viewImageModal 
    : `http://localhost:5000/product/image/${viewImageModal}`;

  return (
    <div className="modal-overlay6">
      <div className="image-view-modal">
        <button
          className="close-btn"
          onClick={() => setViewImageModal(null)}
        >
          ×
        </button>
        <img
          src={imageUrl}
          alt="Full size preview"
          className="image-view"
        />
        
      </div>
    </div>
  );
};

export default ImageViewModal;