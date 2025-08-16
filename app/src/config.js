// API configuration
export const API_BASE_URL = 'http://localhost:5000';

// Function to get the image URL (handles both Cloudinary and local URLs)
export const getImageUrl = (image) => {
  // If image is a full URL (Cloudinary), return it directly
  if (image && (image.startsWith('http://') || image.startsWith('https://'))) {
    return image;
  }
  
  // Otherwise, construct the URL for the local server
  return `${API_BASE_URL}/product/image/${image}`;
};