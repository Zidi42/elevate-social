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
          existingImage: product.image
            ? `${API_BASE_URL}/product/image/${product.image}`
            : '',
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
    }

    try {
      const endpoint = state.formData._id
        ? `${API_BASE_URL}/product/products/${state.formData._id}`
        : `${API_BASE_URL}/product/products`;

      const method = state.formData._id ? 'put' : 'post';

      const response = await axios[method](endpoint, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const updatedProducts = state.formData._id
        ? state.productList.map((p) =>
            p._id === state.formData._id ? response.data : p
          )
        : [...state.productList, response.data];

      updateState({
        productList: updatedProducts,
        isModalOpen: false,
      });
      
      // Replace alert with toast notification
      toast.success(state.formData._id ? 'Product updated successfully' : 'Product added successfully');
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

      // Replace alert with toast notification
      toast.success('Product deleted successfully');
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
      
      // Make API calls based on the selected option
      if (option === 'text' || option === 'both') {
        // Call text generation API
        const textResult = await axios.post('http://localhost:5001/predict', productData);
        textResponse = textResult.data.text || '';
      }
      
      if (option === 'image' || option === 'both') {
        // Call image generation API
        const imageResult = await axios.post('http://localhost:5002/generate', productData);
        imageResponse = imageResult.data.image_url || '';
      }
      
      updateState({
        generatedContent: option === 'image' ? imageResponse : textResponse,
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
      // For text regeneration, call the predict endpoint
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
        
        const textResult = await axios.post('http://localhost:5001/predict', productData);
        updateState({
          generatedContent: textResult.data.text || ''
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

  const handleApprove = () => {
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
    navigate('/dashboard', { state: contentData });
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
  
  // Update the handleSaveEditedImage function to use the product's existing API
  const handleSaveEditedImage = async (blob, productId) => {
    try {
      updateState({ isLoading: true });
      
      const formData = new FormData();
      formData.append("image", blob, "edited-image.png");
      formData.append("email", email);  // Add this line to include the email
      
      // Use the product update API endpoint with the product ID
      const response = await fetch(`${API_BASE_URL}/product/${productId}/image`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });
      
      if (response.ok) {
        // Refresh the product list to show the updated image
        fetchProducts();
        updateState({ isImageEditorOpen: false });
        toast.success("Image updated successfully!");
      } else {
        toast.error("Failed to update image");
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
            productImage={
              state.generationOption === 'image' || state.generationOption === 'both' 
                ? state.generatedImage 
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