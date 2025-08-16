import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';

// Define API_BASE_URL
const API_BASE_URL = 'http://localhost:5000';

const ContentGenerationModal = ({
  generatedContent,
  setGeneratedContent,
  isLoading,
  handleRegenerate,
  handleApprove,
  setIsGenerateModalOpen,
  onEditImage,
  productImage,
  productId,
  fbConnectionError,
  handleConnectFacebook,
  generationOption
}) => {
  // Add state for image approval visibility
  const [showGeneratedImageApproval, setShowGeneratedImageApproval] = useState(true);
  // Add state to track if we're showing the original secondary image after rejection
  const [showOriginalImage, setShowOriginalImage] = useState(false);
  // Add state to store the secondary image URL after approval
  const [secondaryImageUrl, setSecondaryImageUrl] = useState(null);
  // Add state to track if we're returning from image editor
  const [returningFromEditor, setReturningFromEditor] = useState(false);
  // Add refs for image processing
  const imageWrapperRef = useRef(null);
  const imageRef = useRef(null);

  // Add effect to refresh the secondary image when returning from editor
  useEffect(() => {
    // If we're returning from editor, fetch the latest secondary image
    if (returningFromEditor && productId) {
      // Reset the flag
      setReturningFromEditor(false);
      
      // Force a refresh of the image by adding a timestamp to the URL
      const timestamp = new Date().getTime();
      setSecondaryImageUrl(`${API_BASE_URL}/product/secondary-image/${productId}?email=${localStorage.getItem('email')}&t=${timestamp}`);
    }
  }, [returningFromEditor, productId]);

  const handleEditImage = () => {
    // Set flag that we're going to edit
    setReturningFromEditor(true);
    onEditImage(productImage, productId);
    setIsGenerateModalOpen(false); 
  };

  // New function to handle approval of generated image
  const handleApproveGeneratedImage = async () => {
    try {
      // Hide the approval buttons
      setShowGeneratedImageApproval(false);
      
      // Make API call to update the product image in the database
      const formData = new FormData();
      
      // Handle different types of productImage
      if (productImage instanceof Blob || productImage instanceof File) {
        formData.append("image", productImage, "generated-image.png");
      } else if (typeof productImage === 'string' && productImage.startsWith('blob:')) {
        // Handle blob URL - fetch it first
        try {
          const response = await fetch(productImage);
          const blob = await response.blob();
          formData.append("image", blob, "generated-image.png");
        } catch (error) {
          console.error("Error fetching blob URL:", error);
          toast.error("Error processing image");
          return;
        }
      } else if (typeof productImage === 'string') {
        // It's a URL, let the server handle it
        formData.append("image_url", productImage);
      }
      
      formData.append("email", localStorage.getItem("email"));
      
      const response = await fetch(`${API_BASE_URL}/product/${productId}/secondary-image`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: formData
      });
  
      if (response.ok) {
        // Get the response data to extract the Cloudinary URL
        const data = await response.json();
        // Store the secondary image URL if available in the response
        if (data && data.secondary_image_url) {
          setSecondaryImageUrl(data.secondary_image_url);
        }
        // Show success message
        toast.success("Secondary image updated successfully!");
      } else {
        toast.error("Failed to update secondary image");
      }
    } catch (error) {
      console.error("Error updating secondary image:", error);
      toast.error("Error updating secondary image");
    }
  };

  // Function to reject generated image and show original
  const handleRejectGeneratedImage = () => {
    setShowGeneratedImageApproval(false);
    setShowOriginalImage(true);
    toast.info("Generated image rejected. Showing original image.");
  };

  // New function to handle combined approval (image + content)
  const handleCombinedApprove = async () => {
    // If we have a generated image that needs approval, update it first
    if ((generationOption === 'image' || generationOption === 'both') && showGeneratedImageApproval) {
      await handleApproveGeneratedImage();
    }
    
    // Get the most up-to-date secondary image URL
    const currentImageUrl = secondaryImageUrl || 
      ((generationOption === 'image' || generationOption === 'both') ? 
        productImage : 
        `${API_BASE_URL}/product/secondary-image/${productId}?email=${localStorage.getItem('email')}&t=${new Date().getTime()}`);
    
    // Then call the original handleApprove function to handle content approval and navigation
    handleApprove(currentImageUrl);
  };

  return (
    <div className="modal-overlay5">
      <div className="modal-content10">
        <div className="modal-header2">
          <h2 className="modal-title2">Generated Content</h2>
          <button className="close-button10" onClick={() => setIsGenerateModalOpen(false)}>×</button>
        </div>

        {fbConnectionError ? (
          <div className="connection-alert">
            <div className="alert-icon">⚠️</div>
            <h3 className="alert-heading">Facebook Connection Required</h3>
            <p className="alert-message">You need to connect your Facebook account to generate and post content.</p>
            <button 
              onClick={handleConnectFacebook}
              className="button primary-button"
            >
              Connect Facebook Account
            </button>
          </div>
        ) : (
          <>
            {/* Display image section */}
            {productImage && (
              <div className="image-preview-container">
                <div className="image-wrapper" ref={imageWrapperRef}>
                  {/* Show generated image or original based on state */}
                  <img 
                    ref={imageRef}
                    src={showOriginalImage 
                      ? `${API_BASE_URL}/product/secondary-image/${productId}?email=${localStorage.getItem('email')}` 
                      : secondaryImageUrl || ((generationOption === 'image' || generationOption === 'both') 
                        ? productImage 
                        : `${API_BASE_URL}/product/secondary-image/${productId}?email=${localStorage.getItem('email')}&t=${new Date().getTime()}`)
                    }
                    alt="Product Image" 
                    onError={(e) => {
                      console.error("Image failed to load:", e);
                      // Fallback to the primary image if secondary fails
                      e.target.src = `${API_BASE_URL}/product/image/${productId}?email=${localStorage.getItem('email')}`;
                    }}
                  />
                  
                  {/* Show approval buttons only for newly generated images and if not yet approved/rejected */}
                  {(generationOption === 'image' || generationOption === 'both') && showGeneratedImageApproval && !secondaryImageUrl && (
                    <div className="image-approval-buttons">
                      <button 
                        onClick={handleApproveGeneratedImage}
                        className="approve-image-button"
                        title="Update secondary image"
                      >
                        ✓
                      </button>
                      <button 
                        onClick={handleRejectGeneratedImage}
                        className="reject-image-button"
                        title="Keep existing secondary image"
                      >
                        ✗
                      </button>
                    </div>
                  )}
                  
                  {/* Always show edit button */}
                  <button 
                    onClick={handleEditImage}
                    className="edit-image-button"
                  >
                    Edit Image
                  </button>
                </div>
              </div>
            )}

            {/* Only show content area if generationOption is not 'image' */}
            {generationOption !== 'image' && (
              <div className="content-area">
                {isLoading ? (
                  <div className="loading-indicator">Generating content... Please wait.</div>
                ) : (
                  <textarea
                    value={generatedContent}
                    onChange={(e) => setGeneratedContent(e.target.value)}
                    className="content-textarea"
                  />
                )}
              </div>
            )}

            <div className="modal-footer">
              <button className="button secondary-button" onClick={handleRegenerate} disabled={isLoading}>
                Regenerate
              </button>
              <button className="button primary-button" onClick={handleCombinedApprove} disabled={isLoading}>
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