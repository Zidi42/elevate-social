const ContentGenerationModal = ({
  generatedContent,
  setGeneratedContent,
  isLoading,
  handleRegenerate,
  handleApprove,
  setIsGenerateModalOpen,
  onEditImage,
  productImage,
  productId,          // Add productId prop
  fbConnectionError,
  handleConnectFacebook
}) => {
  return (
    <div className="modal-overlay">
      <div className="repost-modal">
        <h2 id="h2">Generated Content</h2>
        <button className="close-btn" onClick={() => setIsGenerateModalOpen(false)}>×</button>

        {fbConnectionError ? (
          <div className="connection-error">
            <div className="error-icon">⚠️</div>
            <h3>Facebook Connection Required</h3>
            <p>You need to connect your Facebook account to generate and post content.</p>
            <button 
              onClick={handleConnectFacebook}
              className="connect-facebook-btn"
            >
              Connect Facebook Account
            </button>
          </div>
        ) : (
          <>
            {/* Display the product image */}
            {productImage && (
              <div className="product-image-container">
                <img 
                  src={productImage} 
                  alt="Product" 
                  className="product-image"
                />
               
                <button 
                  onClick={() => onEditImage(productImage, productId)}
                  className="edit-image-btn"
                >
                  Edit Image
                </button>
              </div>
            )}

            <div className="generated-content">
              {isLoading ? (
                <div className="loading-message">Generating content... Please wait.</div>
              ) : (
                <textarea
                  value={generatedContent}
                  onChange={(e) => setGeneratedContent(e.target.value)}
                  id="generated-textarea"
                />
              )}
            </div>

            <div className="modal-actions">
              <button id="neon-button" onClick={handleRegenerate} disabled={isLoading}>
                Regenerate
              </button>
              <button id="neon-button1" onClick={handleApprove} disabled={isLoading}>
                Approve
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ContentGenerationModal;