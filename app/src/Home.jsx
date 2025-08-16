import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Home.css';
import { FaUserCircle } from 'react-icons/fa';
// Add this import at the top with your other imports
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Import the CSS for styling

// Import components
import WelcomeHeader from './components/Home/WelcomeHeader';
import ProductManagementSection from './components/Home/ProductManagementSection';
import Sidebar from './components/Home/Sidebar';
import ProductModal from './components/Home/ProductModal';
import ImageViewModal from './components/Home/ImageViewModal';
import ContentGenerationModal from './components/Home/ContentGenerationModal';
import ImageEditorModal from './components/editer/ImageEditorModal';

// API configuration
const API_BASE_URL = 'http://localhost:5000';

const Home = () => {
  const navigate = useNavigate();
  const email = localStorage.getItem('email');
  const [productCategory, setProductCategory] = useState(
    localStorage.getItem("productCategory") );
  const [tone, setTone] = useState(localStorage.getItem("tone") );
  // State management
  // State management
  const [state, setState] = useState({
    showAll: false,
    productList: [],
    isModalOpen: false,
    viewImageModal: null,
    formData: {
      _id: null,
      name: '',
      price: '',
      description: '',
      image: null,
      imageFile: null,
      existingImage: '',
    },
    userProfile: null,
    subscriptionInfo: null,
    isGenerateModalOpen: false,
    generatedContent: '',
    generatedImage: null, // Add this line for storing generated image path
    isLoading: false,
    showSidebar: false,
    isImageEditorOpen: false,
    imageToEdit: null,
    hasFbToken: !!localStorage.getItem('fb_access_token'),
    fbConnectionError: false,
    selectedProduct: null,
    generationOption: 'text'
  });

  // Helper function to update state
  const updateState = (updates) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  // Data fetching
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsResponse, subscriptionResponse, profileResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/product/products`, { params: { email } }),
          axios.get(`${API_BASE_URL}/check-subscription`, { params: { email } }),
          axios.get(`${API_BASE_URL}/api/profile`, { 
            headers: { 
              'Authorization': `Bearer ${localStorage.getItem('authToken')}` 
            } 
          }).catch(() => ({ data: { user: null } })) // Gracefully handle profile fetch errors
        ]);

        updateState({
          productList: productsResponse.data,
          subscriptionInfo: subscriptionResponse.data,
          userProfile: profileResponse.data.user // Will be null if not available
        });
      } catch (error) {
        console.error('Error fetching data:', error);
        if (!error.response || error.response.status !== 401) {
          alert('Failed to load some data. Please try again.');
        }
      }
    };

    if (email) fetchData();
  }, [email]);

  // Modal handlers
  const handleOpenModal = (product = null) => {
    const formData = product
      ? {
          _id: product._id,
          name: product.name,
          price: product.price,
          description: product.description,
          image: product.image,
          imageFile: null,
          existingImage: product.image_url || (product.image ? `${API_BASE_URL}/product/image/${product.image}` : ''),
        // Add category-specific fields if they exist in the product
        ...(product.brand && { brand: product.brand }),
        ...(product.size && { size: product.size }),
        ...(product.color && { color: product.color }),
        ...(product.material && { material: product.material }),
        ...(product.ingredients && { ingredients: product.ingredients }),
        ...(product.dietary && { dietary: product.dietary }),
        ...(product.model && { model: product.model }),
      }
    : {
        _id: null,
        name: '',
        price: '',
        description: '',
        image: null,
        imageFile: null,
        existingImage: '',
      };

    updateState({
      formData,
      isModalOpen: true,
      showSidebar: false,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      updateState({
        formData: {
          ...state.formData,
          imageFile: file,
          existingImage: reader.result,
        },
      });
    };
    reader.readAsDataURL(file);
  };

  // Product CRUD operations
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Authentication required');
      return;
    }

    const data = new FormData();
    data.append('name', state.formData.name);
    data.append('price', state.formData.price);
    data.append('description', state.formData.description);
    data.append('email', email);
    // Add the category from localStorage
    data.append('category', productCategory || 'General');

    // Add any category-specific fields from formData
    if (productCategory === 'Shoes') {
      if (state.formData.brand) data.append('brand', state.formData.brand);
      if (state.formData.size) data.append('size', state.formData.size);
      if (state.formData.color) data.append('color', state.formData.color);
      if (state.formData.material) data.append('material', state.formData.material);
    } else if (productCategory === 'Pizza' || productCategory === 'Bakery') {
      if (state.formData.ingredients) data.append('ingredients', state.formData.ingredients);
      if (state.formData.dietary) data.append('dietary', state.formData.dietary);
    } else if (productCategory === 'Glasses') {
      if (state.formData.brand) data.append('brand', state.formData.brand);
      if (state.formData.model) data.append('model', state.formData.model);
      if (state.formData.color) data.append('color', state.formData.color);
    } else if (productCategory === 'Watches') {
      if (state.formData.brand) data.append('brand', state.formData.brand);
      if (state.formData.model) data.append('model', state.formData.model);
      if (state.formData.material) data.append('material', state.formData.material);
    }

    if (state.formData.imageFile) {
      data.append('image', state.formData.imageFile);
      // Also store the same image as secondary_image initially
      data.append('secondary_image', state.formData.imageFile);
    }

    try {
      const endpoint = state.formData._id
        ? `${API_BASE_URL}/product/products/${state.formData._id}`
        : `${API_BASE_URL}/product/products`;

      const method = state.formData._id ? 'put' : 'post';

      const response = await axios[method](endpoint, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // If we're updating a product and have a new image, also update the secondary image
      if (state.formData._id && state.formData.imageFile) {
        // Create a new FormData for the secondary image update
        const secondaryData = new FormData();
        secondaryData.append('image', state.formData.imageFile);
        secondaryData.append('email', email);
        
        // Make a separate call to update the secondary image
        await axios.put(
          `${API_BASE_URL}/product/${state.formData._id}/secondary-image`,
          secondaryData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
          }
        );
      }

      const updatedProducts = state.formData._id
        ? state.productList.map((p) =>
            p._id === state.formData._id ? response.data : p
          )
        : [...state.productList, response.data];

      updateState({
        productList: updatedProducts,
        isModalOpen: false,
      });
      
      // Show toast notification
      toast.success(state.formData._id ? 'Product updated successfully' : 'Product added successfully');
      
      // Show window alert
      window.alert(state.formData._id ? 'Product updated successfully' : 'Product added successfully');
      
      // Reload the page after successful operation
      window.location.reload();
    } catch (error) {
      console.error('Operation failed:', error);
      // Replace alert with toast notification
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await axios.delete(`${API_BASE_URL}/product/products/${productId}`, {
        params: { email },
      });

      updateState({
        productList: state.productList.filter((p) => p._id !== productId),
      });

      // Show toast notification
      toast.success('Product deleted successfully');
      
      // Show window alert
      window.alert('Product deleted successfully');
      
      // Reload the page after successful deletion
      window.location.reload();
    } catch (error) {
      console.error('Delete failed:', error);
      // Replace alert with toast notification
      toast.error('Delete failed');
    }
  };

  // Content generation
  const handleGenerateClick = async (product, option = 'text') => {
    if (!state.hasFbToken) {
      updateState({
        fbConnectionError: true,
        selectedProduct: product,
        isGenerateModalOpen: true,
        generationOption: option,
      });
      return;
    }

    updateState({
      selectedProduct: product,
      isGenerateModalOpen: true,
      showSidebar: false,
      generationOption: option,
    });

    await generateContent(product, option);
  };

  const generateContent = async (product, option) => {
    updateState({ isLoading: true, fbConnectionError: false });

    try {
      // Prepare product data for API requests
      const productData = {
        name: product.name,
        price: product.price,
        description: product.description,
        category: productCategory || 'General',
        ...(product.brand && { brand: product.brand }),
        ...(product.size && { size: product.size }),
        ...(product.color && { color: product.color }),
        ...(product.material && { material: product.material }),
        ...(product.ingredients && { ingredients: product.ingredients }),
        ...(product.dietary && { dietary: product.dietary }),
        ...(product.model && { model: product.model }),
      };
      
      let textResponse = '';
      let imageResponse = '';
      
      // Category-specific prompts for text generation
      const textPrompts = {
        Pizza: `Create an engaging social media post for our delicious ${product.name} pizza${product.subcategory ? ` (${product.subcategory})` : ''}. Highlight its unique ingredients (${product.ingredients || 'special ingredients'}) and any dietary information (${product.dietary || 'suitable for everyone'}). The price is Rs. ${product.price}. Additional details: ${product.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
        
        Shoes: `Create an attractive social media post for our stylish ${product.name} shoes${product.subcategory ? ` (${product.subcategory})` : ''}. Highlight the brand (${product.brand || 'exclusive brand'}), available sizes (${product.size || 'various sizes'}), colors (${product.color || 'trendy colors'}), and materials (${product.material || 'quality materials'}). Priced at Rs. ${product.price}. Additional details: ${product.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
        
        Bakery: `Create a mouth-watering social media post for our freshly baked ${product.name}${product.subcategory ? ` (${product.subcategory})` : ''}. Highlight its ingredients (${product.ingredients || 'premium ingredients'}) and dietary information (${product.dietary || 'suitable for everyone'}). Available at just Rs. ${product.price}. Additional details: ${product.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
        
        Glasses: `Create a stylish social media post for our fashionable ${product.name} glasses${product.subcategory ? ` (${product.subcategory})` : ''}. Highlight the brand (${product.brand || 'designer brand'}), model (${product.model || 'latest model'}), and available colors (${product.color || 'various colors'}). Priced at Rs. ${product.price}. Additional details: ${product.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
        
        Watches: `Create an elegant social media post for our sophisticated ${product.name} watch${product.subcategory ? ` (${product.subcategory})` : ''}. Highlight the brand (${product.brand || 'luxury brand'}), model (${product.model || 'exclusive model'}), and materials (${product.material || 'premium materials'}). Available at Rs. ${product.price}. Additional details: ${product.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
        
        General: `Create an engaging social media post for our ${product.name}${product.subcategory ? ` (${product.subcategory})` : ''}. Priced at Rs. ${product.price}. Product details: ${product.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`
      };
      
      // Category-specific prompts for image generation
      const imagePrompts = {
        Pizza: `A professional, appetizing photo of a ${product.name} pizza with ${product.ingredients || 'various toppings'} on a wooden serving board with a restaurant ambiance in the background. The pizza should look freshly baked with melted cheese and garnishes.`,
        
        Shoes: `A professional product photo of ${product.color || 'stylish'} ${product.brand || ''} ${product.name} shoes made of ${product.material || 'quality material'}, displayed on a clean, minimal background with soft lighting highlighting the texture and design details.`,
        
        Bakery: `A close-up, mouth-watering photo of a freshly baked ${product.name} with ${product.ingredients || 'delicious ingredients'} visible, placed on a rustic wooden table with a bakery cafe atmosphere in the background. The lighting should be warm and inviting.`,
        
        Glasses: `A professional product photo of ${product.color || 'stylish'} ${product.brand || ''} ${product.model || ''} ${product.name} glasses on a clean, gradient background that highlights the frame design and lens quality. The lighting should be soft and flattering.`,
        
        Watches: `An elegant, detailed photo of a ${product.brand || 'luxury'} ${product.model || ''} ${product.name} watch with ${product.material || 'premium'} materials, displayed on a dark, sophisticated background with dramatic lighting that highlights the watch face and craftsmanship.`,
        
        General: `A professional product photo of ${product.name} on a clean background with soft lighting highlighting its features and details.`
      };
      
      // Select the appropriate prompt based on category
      const textPrompt = textPrompts[productCategory] || textPrompts.General;
      const imagePrompt = imagePrompts[productCategory] || imagePrompts.General;
      
      // Make API calls based on the selected option
      if (option === 'text' || option === 'both') {
        // Call text generation API with category-specific prompt
        const textResult = await axios.post('http://127.0.0.1:5001/generate', {
          prompt: textPrompt
        });

        textResponse = textResult.data.response || '';
      }
      
      if (option === 'image' || option === 'both') {
        // Call image generation API with category-specific prompt
        const response = await axios.post('http://127.0.0.1:5002/generate', {
          prompt: imagePrompt
        }, {
          responseType: 'blob' // Get image as blob
        });

        const imageBlob = response.data;
        const imageURL = URL.createObjectURL(imageBlob); // Convert blob to object URL
        imageResponse = imageURL;
        console.log('Generated Image URL', imageURL);
      }
      
      updateState({
        generatedContent: option === 'image' ? '' : textResponse,  // Don't put image URL in text content
        generatedImage: option === 'text' ? null : imageResponse
      });
    } catch (error) {
      console.error('Error generating content:', error);
      updateState({
        generatedContent: 'Failed to generate content. Please try again.'
      });
    } finally {
      updateState({ isLoading: false });
    }
  };

  const handleRegenerate = async () => {
    if (state.generationOption === 'text') {
      // For text regeneration, call the predict endpoint with category-specific prompt
      try {
        updateState({ isLoading: true });
        
        const productData = {
          name: state.selectedProduct.name,
          price: state.selectedProduct.price,
          description: state.selectedProduct.description,
          category: productCategory || 'General',
          // Include any additional product properties
          ...(state.selectedProduct.brand && { brand: state.selectedProduct.brand }),
          ...(state.selectedProduct.size && { size: state.selectedProduct.size }),
          ...(state.selectedProduct.color && { color: state.selectedProduct.color }),
          ...(state.selectedProduct.material && { material: state.selectedProduct.material }),
          ...(state.selectedProduct.ingredients && { ingredients: state.selectedProduct.ingredients }),
          ...(state.selectedProduct.dietary && { dietary: state.selectedProduct.dietary }),
          ...(state.selectedProduct.model && { model: state.selectedProduct.model }),
        };
        
        // Category-specific prompts for text regeneration
        const textPrompts = {
          Pizza: `Create an engaging social media post for our delicious ${state.selectedProduct.name} pizza${state.selectedProduct.subcategory ? ` (${state.selectedProduct.subcategory})` : ''}. Highlight its unique ingredients (${state.selectedProduct.ingredients || 'special ingredients'}) and any dietary information (${state.selectedProduct.dietary || 'suitable for everyone'}). The price is Rs. ${state.selectedProduct.price}. Additional details: ${state.selectedProduct.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
          
          Shoes: `Create an attractive social media post for our stylish ${state.selectedProduct.name} shoes${state.selectedProduct.subcategory ? ` (${state.selectedProduct.subcategory})` : ''}. Highlight the brand (${state.selectedProduct.brand || 'exclusive brand'}), available sizes (${state.selectedProduct.size || 'various sizes'}), colors (${state.selectedProduct.color || 'trendy colors'}), and materials (${state.selectedProduct.material || 'quality materials'}). Priced at Rs. ${state.selectedProduct.price}. Additional details: ${state.selectedProduct.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
          
          Bakery: `Create a mouth-watering social media post for our freshly baked ${state.selectedProduct.name}${state.selectedProduct.subcategory ? ` (${state.selectedProduct.subcategory})` : ''}. Highlight its ingredients (${state.selectedProduct.ingredients || 'premium ingredients'}) and dietary information (${state.selectedProduct.dietary || 'suitable for everyone'}). Available at just Rs. ${state.selectedProduct.price}. Additional details: ${state.selectedProduct.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
          
          Glasses: `Create a stylish social media post for our fashionable ${state.selectedProduct.name} glasses${state.selectedProduct.subcategory ? ` (${state.selectedProduct.subcategory})` : ''}. Highlight the brand (${state.selectedProduct.brand || 'designer brand'}), model (${state.selectedProduct.model || 'latest model'}), and available colors (${state.selectedProduct.color || 'various colors'}). Priced at Rs. ${state.selectedProduct.price}. Additional details: ${state.selectedProduct.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
          
          Watches: `Create an elegant social media post for our sophisticated ${state.selectedProduct.name} watch${state.selectedProduct.subcategory ? ` (${state.selectedProduct.subcategory})` : ''}. Highlight the brand (${state.selectedProduct.brand || 'luxury brand'}), model (${state.selectedProduct.model || 'exclusive model'}), and materials (${state.selectedProduct.material || 'premium materials'}). Available at Rs. ${state.selectedProduct.price}. Additional details: ${state.selectedProduct.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`,
          
          General: `Create an engaging social media post for our ${state.selectedProduct.name}${state.selectedProduct.subcategory ? ` (${state.selectedProduct.subcategory})` : ''}. Priced at Rs. ${state.selectedProduct.price}. Product details: ${state.selectedProduct.description} with the business tone is ${tone}. Include 2-3 relevant hashtags at the end. Do not include any links, bold text, or special formatting in the generated content.`
        };
        
        // Select the appropriate prompt based on category
        const textPrompt = textPrompts[productCategory] || textPrompts.General;
        
        const textResult = await axios.post('http://localhost:5001/generate', {
          prompt: textPrompt
        });
        
        updateState({
          generatedContent: textResult.data.text || textResult.data.response || ''
        });
      } catch (error) {
        console.error('Error regenerating text:', error);
        toast.error('Failed to regenerate text content');
      } finally {
        updateState({ isLoading: false });
      }
    } else {
      // For image or both, use the original function
      await generateContent(state.selectedProduct, state.generationOption);
    }
  };

  const handleApprove = (secondaryImageUrl) => {
    if (!state.hasFbToken) {
      updateState({ fbConnectionError: true });
      return;
    }

    const contentData = {
      content: state.generatedContent,
      image: state.generationOption === 'text' ? 
        (state.selectedProduct?.image ? `${API_BASE_URL}/product/image/${state.selectedProduct.image}` : null) : 
        state.generatedImage,
      generationOption: state.generationOption,
    };

    updateState({ isGenerateModalOpen: false });
    // When navigating to Dashboard or content generation
    navigate('/dashboard', {
      state: {
        content: state.generatedContent,
        // Use the secondary image URL if available, otherwise fall back to the primary image
        image: secondaryImageUrl || 
               state.selectedProduct.secondary_image_url || 
               `${API_BASE_URL}/product/secondary-image/${state.selectedProduct.secondary_image}` || 
               state.selectedProduct.image_url || 
               `${API_BASE_URL}/product/image/${state.selectedProduct.image}`,
        // Pass the Cloudinary URL explicitly
        image_url: secondaryImageUrl || 
                  state.selectedProduct.secondary_image_url || 
                  state.selectedProduct.image_url
      }
    });
  };

  // Other handlers
  // Update the handleEditImage function to include product ID
  const handleEditImage = (imageUrl, productId) => {
    updateState({
      imageToEdit: imageUrl,
      editingProductId: productId, // Store the product ID being edited
      isImageEditorOpen: true
    });
  };
  
  // Add this function to fetch products
  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/product/products`, { params: { email } });
      updateState({
        productList: response.data
      });
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to refresh product list');
    }
  };
  
  // Update the handleSaveEditedImage function to save to secondary_image and reopen the content modal
  const handleSaveEditedImage = async (blob, productId) => {
    try {
      updateState({ isLoading: true });
      
      const formData = new FormData();
      formData.append("image", blob, "edited-image.png");
      formData.append("email", email);
      
      // Use the secondary image endpoint
      const response = await fetch(`${API_BASE_URL}/product/${productId}/secondary-image`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });
      
      if (response.ok) {
        fetchProducts();
        updateState({ 
          isImageEditorOpen: false,
          // Reopen the content generation modal with the same content
          isGenerateModalOpen: true 
        });
        toast.success("Secondary image updated successfully!");
      } else {
        toast.error("Failed to update secondary image");
      }
    } catch (error) {
      console.error("Error saving edited image:", error);
      toast.error("Error saving edited image");
    } finally {
      updateState({ isLoading: false });
    }
  };

  const handleConnectFacebook = () => {
    navigate('/facebook-redirect');
  };

  return (
    <div className="homepage">
      <Sidebar
        showSidebar={state.showSidebar}
        setShowSidebar={(show) => updateState({ showSidebar: show })}
        userProfile={state.userProfile}
        navigate={navigate}
        handleOpenModal={handleOpenModal}
      />

      <div className="main-content">
        <WelcomeHeader
          userProfile={state.userProfile}
          subscriptionInfo={state.subscriptionInfo}
        />

        <ProductManagementSection
          productList={state.productList}
          showAll={state.showAll}
          setShowAll={(show) => updateState({ showAll: show })}
          handleOpenModal={handleOpenModal}
          handleGenerateClick={handleGenerateClick}
          handleDelete={handleDelete}
          hasFbToken={state.hasFbToken}
          handleConnectFacebook={handleConnectFacebook}
          subscriptionInfo={state.subscriptionInfo}
          productCategory={productCategory}
        />

        {/* Modals */}
        {state.isModalOpen && (
          <ProductModal
            formData={state.formData}
            setFormData={(data) => updateState({ formData: data })}
            handleSubmit={handleSubmit}
            handleFileChange={handleFileChange}
            setIsModalOpen={(open) => updateState({ isModalOpen: open })}
            setViewImageModal={(img) => updateState({ viewImageModal: img })}
            productCategory={productCategory}  // Add this line
          />
        )}

        {state.viewImageModal && (
          <ImageViewModal
            viewImageModal={state.viewImageModal}
            setViewImageModal={(img) => updateState({ viewImageModal: img })}
          />
        )}

        {state.isImageEditorOpen && (
          <ImageEditorModal
            imageUrl={state.imageToEdit}
            onClose={() => updateState({ isImageEditorOpen: false })}
            onSave={handleSaveEditedImage}
            productId={state.editingProductId}
          />
        )}

        {state.isGenerateModalOpen && (
          <ContentGenerationModal
            generatedContent={state.generatedContent}
            setGeneratedContent={(content) =>
              updateState({ generatedContent: content })
            }
            isLoading={state.isLoading}
            handleRegenerate={handleRegenerate}
            handleApprove={handleApprove}
            setIsGenerateModalOpen={(open) =>
              updateState({ isGenerateModalOpen: open })
            }
            onEditImage={handleEditImage}
            // In the ContentGenerationModal JSX section
            productImage={
              state.generationOption === 'image' || state.generationOption === 'both' 
                ? state.generatedImage 
                : state.selectedProduct?.secondary_image
                  ? `${API_BASE_URL}/product/secondary-image/${state.selectedProduct._id}`
                  : state.selectedProduct?.image
                    ? `${API_BASE_URL}/product/image/${state.selectedProduct.image}`
                    : null
            }
            productId={state.selectedProduct?._id}
            fbConnectionError={state.fbConnectionError}
            handleConnectFacebook={handleConnectFacebook}
            generationOption={state.generationOption}
          />
        )}
      </div>
    </div>
  );
};

export default Home;
