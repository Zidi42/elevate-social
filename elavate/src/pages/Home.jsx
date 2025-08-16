import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserCircle } from 'react-icons/fa';
import axios from 'axios';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../services/productService';
import {
  getFbLoginUrl,
  fetchSocialAccounts,
  postToSocialMedia,
  decreasePostCount
} from '../services/socialService';
import FbLoginModal from '../components/SocialIntegration/FbLoginModal';
import SocialAccountModal from '../components/SocialIntegration/SocialAccountModal';
import PostConfirmationModal from '../components/SocialIntegration/PostConfirmationModal';
import ProductFormModal from '../components/ProductManagement/ProductFormModal';
import PlatformSelectionModal from '../components/AIGeneration/PlatformSelectionModal';
import ContentGenerationModal from '../components/AIGeneration/ContentGenerationModal';
import ScheduleModal from '../components/AIGeneration/ScheduleModal';
import '../styles/Home.css';

const Home = () => {
  const navigate = useNavigate();
  const [state, setState] = useState({
    showAll: false,
    productList: [],
    isModalOpen: false,
    viewImageModal: null,
    formData: {
      _id: null,
      name: "",
      price: "",
      description: "",
      image: null,
      imageFile: null,
      existingImage: ""
    },
    userProfile: null,
    subscriptionInfo: null,
    isGenerateModalOpen: false,
    isPlatformModalOpen: false,
    isScheduleModalOpen: false,
    isPostOrScheduleModalOpen: false,
    isFbLoginModalOpen: false,
    selectedProduct: null,
    selectedPlatforms: [],
    selectedAccount: null,
    socialAccounts: null,
    scheduleDate: "",
    scheduleTime: "",
    generatedContent: "",
    isLoading: false,
    showSidebar: false
  });

  const email = localStorage.getItem("email");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsResponse, subscriptionResponse] = await Promise.all([
          getProducts(email),
          axios.get("http://localhost:5000/check-subscription", { params: { email } })
        ]);

        setState(prev => ({
          ...prev,
          productList: productsResponse,
          subscriptionInfo: subscriptionResponse.data,
          userProfile: subscriptionResponse.data.user
        }));
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [email]);

  const handleOpenModal = (product = null) => {
    if (product) {
      setState(prev => ({
        ...prev,
        formData: {
          _id: product._id,
          name: product.name,
          price: product.price,
          description: product.description,
          image: product.image,
          imageFile: null,
          existingImage: product.image
            ? `http://localhost:5000/product/image/${product.image}`
            : ""
        },
        isModalOpen: true,
        showSidebar: false
      }));
    } else {
      setState(prev => ({
        ...prev,
        formData: {
          _id: null,
          name: "",
          price: "",
          description: "",
          image: null,
          imageFile: null,
          existingImage: ""
        },
        isModalOpen: true,
        showSidebar: false
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setState(prev => ({
          ...prev,
          formData: {
            ...prev.formData,
            imageFile: file,
            existingImage: reader.result
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return alert("Authentication required");

    try {
      if (state.formData._id) {
        const response = await updateProduct(state.formData._id, {
          ...state.formData,
          email
        });
        setState(prev => ({
          ...prev,
          productList: prev.productList.map(p => 
            p._id === state.formData._id ? response : p
          ),
          isModalOpen: false
        }));
      } else {
        const response = await createProduct({
          ...state.formData,
          email
        });
        setState(prev => ({
          ...prev,
          productList: [...prev.productList, response],
          isModalOpen: false
        }));
      }
    } catch (error) {
      console.error("Operation failed:", error);
      alert("Operation failed");
    }
  };

  const handleDelete = async (productId) => {
    try {
      await deleteProduct(productId, email);
      setState(prev => ({
        ...prev,
        productList: prev.productList.filter(p => p._id !== productId)
      }));
      alert("Product deleted successfully");
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Delete failed");
    }
  };

  const handleGenerateClick = (product) => {
    setState(prev => ({
      ...prev,
      selectedProduct: product,
      isPlatformModalOpen: true,
      showSidebar: false
    }));
  };

  const handlePlatformChange = (platform) => {
    setState(prev => {
      if (prev.selectedPlatforms.includes(platform)) {
        return {
          ...prev,
          selectedPlatforms: prev.selectedPlatforms.filter(p => p !== platform)
        };
      } else {
        if (prev.selectedPlatforms.length >= 2) {
          alert("Maximum 2 platforms allowed");
          return prev;
        }
        return {
          ...prev,
          selectedPlatforms: [...prev.selectedPlatforms, platform]
        };
      }
    });
  };

  const handleGenerateContent = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const response = await axios.post("http://localhost:5000/predict", {
        prompt: `Generate caption for the product: ${state.selectedProduct.name}, price is $${state.selectedProduct.price}. Description: ${state.selectedProduct.description}`
      });
      
      setState(prev => ({
        ...prev,
        generatedContent: response.data.response,
        isPlatformModalOpen: false,
        isGenerateModalOpen: true,
        isLoading: false
      }));
    } catch (error) {
      console.error("Error generating content:", error);
      setState(prev => ({
        ...prev,
        generatedContent: "Failed to generate content. Please try again.",
        isLoading: false
      }));
    }
  };

  const handleRegenerate = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      const response = await axios.post("http://localhost:5000/predict", {
        prompt: `Regenerate caption for the product: ${state.selectedProduct.name}, price is $${state.selectedProduct.price}. Description: ${state.selectedProduct.description}`
      });
      
      setState(prev => ({
        ...prev,
        generatedContent: response.data.response,
        isLoading: false
      }));
    } catch (error) {
      console.error("Error regenerating content:", error);
      setState(prev => ({
        ...prev,
        generatedContent: "Failed to regenerate content. Please try again.",
        isLoading: false
      }));
    }
  };

  const handleApprove = () => {
    setState(prev => ({
      ...prev,
      isGenerateModalOpen: false,
      isPostOrScheduleModalOpen: true
    }));
  };

  const handlePostNow = async () => {
    try {
      await decreasePostCount(email);
      
      const imageUrl = state.selectedProduct.image 
        ? `http://localhost:5000/product/image/${state.selectedProduct.image}`
        : null;

      await postToSocialMedia(
        state.selectedAccount.id,
        state.generatedContent,
        imageUrl
      );

      setState(prev => ({
        ...prev,
        isPostOrScheduleModalOpen: false,
        isGenerateModalOpen: false
      }));
      alert('Posted successfully!');
    } catch (error) {
      console.error('Error posting content:', error);
      alert('Failed to post content. Please try again.');
    }
  };

  const handleScheduleNow = () => {
    setState(prev => ({
      ...prev,
      isPostOrScheduleModalOpen: false,
      isScheduleModalOpen: true
    }));
  };

  const handleScheduleSubmit = async () => {
    try {
      await decreasePostCount(email);
      
      // Here you would typically send the scheduled post to your backend
      // For now we'll just log it
      console.log('Scheduled post:', {
        destination_id: state.selectedAccount.id,
        message: state.generatedContent,
        image_url: state.selectedProduct.image 
          ? `http://localhost:5000/product/image/${state.selectedProduct.image}`
          : null,
        schedule_time: new Date(`${state.scheduleDate}T${state.scheduleTime}`).toISOString()
      });

      setState(prev => ({
        ...prev,
        isScheduleModalOpen: false,
        scheduleDate: "",
        scheduleTime: ""
      }));
      alert('Post scheduled successfully!');
    } catch (error) {
      console.error('Error scheduling content:', error);
      alert('Failed to schedule content. Please try again.');
    }
  };

  const sidebarItems = [
    { title: "My Profile", link: "/profile" },
    { title: "Product List", action: () => document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' }) },
    { title: "Add Product", action: () => handleOpenModal() },
    { title: "Post History", link: "/postedhistory" },
    { title: "Post Scheduling", link: "/post-scheduling" },
    { title: "Connect Social Media", action: () => setState(prev => ({ ...prev, isFbLoginModalOpen: true })) },
  ];

  const aiOptions = [
    "Generate Product Content",
    "Generate Product Image",
    "Generate Product Content and Image"
  ];

  const renderWelcomeHeader = () => {
    if (!state.userProfile || !state.subscriptionInfo) return null;

    return (
      <section className="header-section">
        <div className="user-info">
          <h2>Welcome, {state.userProfile.businessName}</h2>
          <div className="info-grid">
            <div className="info-item">
              <span>Name:</span>
              <span>{state.userProfile.yourName}</span>
            </div>
            <div className="info-item">
              <span>Contact:</span>
              <span>{state.userProfile.contactNumber}</span>
            </div>
            <div className="info-item">
              <span>Location:</span>
              <span>{state.userProfile.businessLocation}</span>
            </div>
          </div>
        </div>
        
        <div className="subscription-info">
          <h3>Subscription Details</h3>
          <div className="info-grid">
            <div className="info-item">
              <span>Plan:</span>
              <span>{state.subscriptionInfo.num_posts} posts</span>
            </div>
            <div className="info-item">
              <span>Remaining:</span>
              <span>{state.subscriptionInfo.num_posts - state.subscriptionInfo.posts_used}</span>
            </div>
            <div className="info-item">
              <span>Expiry:</span>
              <span>{new Date(state.subscriptionInfo.expiry_date).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="homepage">
      <div className={`sidebar2 ${state.showSidebar ? 'expanded' : 'collapsed'}`}>
        <div className="sidebar-profile" onClick={() => setState(prev => ({ ...prev, showSidebar: !prev.showSidebar }))}>
          <FaUserCircle className="profile-icon" />
          {state.showSidebar && <span>Manage Business Profile</span>}
        </div>
        
        {state.showSidebar && (
          <div className="sidebar-menu">
            {sidebarItems.map((item, index) => (
              <div 
                key={index} 
                className="sidebar-item"
                onClick={() => {
                  if (item.link) {
                    navigate(item.link);
                  } else if (item.action) {
                    item.action();
                  }
                  setState(prev => ({ ...prev, showSidebar: false }));
                }}
              >
                {item.title}
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="main-content">
        {renderWelcomeHeader()}

        <div className="ai-generation-container">
          <h2 className="section-title">Generate Your AI Driven Content</h2>
          <div className="ai-options-row">
            {aiOptions.map((option, index) => (
              <div 
                key={index} 
                className="ai-option-card"
                onClick={() => document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' })}
              >
                {option}
              </div>
            ))}
          </div>
        </div>

        <section id="products-section" className="product-management">
          <div className="section-header">
            <h2>Product Management</h2>
            <div className="action-buttons">
              <button 
                id="primary-btn"
                onClick={() => document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' })}
              >
                Product List
              </button>
              <button 
                id="primary-btn1"
                onClick={() => handleOpenModal()}
              >
                Add Product
              </button>
            </div>
          </div>

          <div className="product-grid">
            {state.productList.slice(0, state.showAll ? state.productList.length : 3).map((product) => (
              <div key={product._id} className="product-card">
                {product.image && (
                  <img
                    src={`http://localhost:5000/product/image/${product.image}`}
                    alt={product.name}
                    className="product-image"
                    onClick={() => setState(prev => ({ ...prev, viewImageModal: product.image }))}
                  />
                )}
                <div className="product-details">
                  <h3>{product.name}</h3>
                  <p className="price">${product.price}</p>
                  <p className="description">{product.description}</p>
                </div>
                <div className="product-actions">
                  <button
                    onClick={() => handleGenerateClick(product)}
                    className="action-btn generate"
                  >
                    Generate
                  </button>
                  <button
                    onClick={() => handleOpenModal(product)}
                    className="action-btn edit"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product._id)}
                    className="action-btn delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {state.productList.length > 3 && (
            <div className="show-more">
              <button
                onClick={() => setState(prev => ({ ...prev, showAll: !prev.showAll }))}
                className="show-more-btn"
              >
                {state.showAll ? "Show Less" : "Show More"}
              </button>
            </div>
          )}
        </section>

        {state.isModalOpen && (
          <div className="modal-overlay">
            <div className="edit-modal">
              <h4 id="h4">{state.formData._id ? "Edit Product" : "New Product"}</h4>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label id="label10">Product Name</label>
                  <input id="input10"
                    type="text"
                    value={state.formData.name}
                    onChange={(e) => setState(prev => ({
                      ...prev,
                      formData: { ...prev.formData, name: e.target.value }
                    }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label id="label10">Price ($)</label>
                  <input id="input10"
                    type="number"
                    value={state.formData.price}
                    onChange={(e) => setState(prev => ({
                      ...prev,
                      formData: { ...prev.formData, price: e.target.value }
                    }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label id="label10">Description</label>
                  <textarea id="input10"
                    value={state.formData.description}
                    onChange={(e) => setState(prev => ({
                      ...prev,
                      formData: { ...prev.formData, description: e.target.value }
                    }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label id="label10">Product Image</label>
                  <input id="input10"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                  {state.formData.existingImage && (
                    <button
                      type="button"
                      className="view-image-btn"
                      onClick={() => setState(prev => ({
                        ...prev,
                        viewImageModal: state.formData.image
                      }))}
                    >
                      View Current Image
                    </button>
                  )}
                </div>

                <div className="modal-actions">
                  <button type="submit" id="confirm-btn">
                    {state.formData._id ? "Update" : "Create"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setState(prev => ({ ...prev, isModalOpen: false }))}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {state.viewImageModal && (
          <div className="modal-overlay">
            <div className="image-view-modal">
              <button
                className="close-btn"
                onClick={() => setState(prev => ({ ...prev, viewImageModal: null }))}
              >
                ×
              </button>
              <img
                src={`http://localhost:5000/product/image/${state.viewImageModal}`}
                alt="Full size preview"
                className="image-view"
              />
            </div>
          </div>
        )}

        {state.isFbLoginModalOpen && (
          <FbLoginModal onClose={() => setState(prev => ({ ...prev, isFbLoginModalOpen: false }))} />
        )}

        {state.socialAccounts && (
          <SocialAccountModal
            accounts={state.socialAccounts}
            selectedAccount={state.selectedAccount}
            onSelect={(account) => setState(prev => ({ ...prev, selectedAccount: account }))}
            onClose={() => setState(prev => ({ ...prev, socialAccounts: null }))}
          />
        )}

        {state.isPlatformModalOpen && (
          <PlatformSelectionModal
            selectedPlatforms={state.selectedPlatforms}
            onPlatformChange={handlePlatformChange}
            onGenerate={handleGenerateContent}
            onClose={() => setState(prev => ({ ...prev, isPlatformModalOpen: false }))}
          />
        )}

        {state.isGenerateModalOpen && (
          <ContentGenerationModal
            content={state.generatedContent}
            isLoading={state.isLoading}
            onContentChange={(content) => setState(prev => ({ ...prev, generatedContent: content }))}
            onRegenerate={handleRegenerate}
            onApprove={handleApprove}
            onClose={() => setState(prev => ({ ...prev, isGenerateModalOpen: false }))}
          />
        )}

        {state.isPostOrScheduleModalOpen && (
          <PostConfirmationModal
            selectedAccount={state.selectedAccount}
            generatedContent={state.generatedContent}
            onPostNow={handlePostNow}
            onSchedule={handleScheduleNow}
            onClose={() => setState(prev => ({ ...prev, isPostOrScheduleModalOpen: false }))}
          />
        )}

        {state.isScheduleModalOpen && (
          <ScheduleModal
            scheduleDate={state.scheduleDate}
            scheduleTime={state.scheduleTime}
            onDateChange={(date) => setState(prev => ({ ...prev, scheduleDate: date }))}
            onTimeChange={(time) => setState(prev => ({ ...prev, scheduleTime: time }))}
            onSubmit={handleScheduleSubmit}
            onClose={() => setState(prev => ({ ...prev, isScheduleModalOpen: false }))}
          />
        )}
      </div>
    </div>
  );
};

export default Home;