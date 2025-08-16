import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";
import { ClipLoader } from "react-spinners";
import Sidebar from './components/Home/Sidebar';
import "./PricingPlan.css";

const stripePromise = loadStripe("pk_test_51QlpiQ06xEZj1ZhfAESxSg7cZxmw1fgWn6PYGrtIO7h7IaXa4jKcX4fn6lxcxRKbl9otIMbkArLqKx10cEKxqknj00bHV4uclJ");

const MarketingPlan = ({ isLoggedIn }) => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [sliderPosition, setSliderPosition] = useState(0);
  const [isSliderActive, setIsSliderActive] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [isBusinessApproved, setIsBusinessApproved] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const sliderRef = useRef(null);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const navigate = useNavigate();

  // Fetch user profile data
  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;
      
      try {
        const response = await fetch("http://127.0.0.1:5000/api/profile", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          setUserProfile(data.user);
          setIsBusinessApproved(data.user.status === "approved");
        } else {
          console.error("Error fetching profile:");
        }
      } catch (error) {
        console.error("Network error:", error);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:5000/plans/plans");
        setPlans(response.data);
      } catch (error) {
        console.error("Error fetching plans:", error);
        setError("Failed to load plans. Please try again later.");
      }
    };

    fetchPlans();
  }, []);

  useEffect(() => {
    const email = localStorage.getItem("email");
    if (!email) return;

    const checkSubscription = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:5000/check-subscription", { 
          params: { email } 
        });
        if (response.data.subscribed) {
          setSubscription(response.data);
        }
      } catch (error) {
        console.error("Error checking subscription:", error);
      }
    };

    checkSubscription();
  }, []);

  const handleSubscribe = async (plan) => {
    try {
      const email = localStorage.getItem("email");
      if (!email) {
        alert("Please log in to subscribe");
        navigate("/login");
        return;
      }

      if (isNaN(plan.price)) {
        alert("Invalid plan price. Please try again.");
        return;
      }

      setLoading(true);

      const response = await axios.post("http://127.0.0.1:5000/create-checkout-session", {
        plan_price: plan.price,
        plan_name: plan.name,
        plan_email: email,
        plan_duration: plan.duration,
        num_posts: plan.numberOfPosts,
        platforms: plan.platforms,
      });

      const { id } = response.data;

      if (id) {
        const stripe = await stripePromise;
        const { error } = await stripe.redirectToCheckout({ sessionId: id });

        if (error) {
          console.error("Stripe redirect error:", error);
          alert("Failed to redirect to payment. Please try again.");
        } else {
          setSuccessMessage("Subscription successful! Redirecting to payment...");
        }
      } else {
        alert("Failed to create session. Please try again.");
      }
    } catch (error) {
      console.error("Error creating checkout session:", error.response?.data || error.message);
      setError("Failed to subscribe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePlan = async (plan) => {
    try {
      const email = localStorage.getItem("email");
      if (!email) {
        alert("Please log in to update your plan");
        navigate("/login");
        return;
      }

      if (isNaN(plan.price)) {
        alert("Invalid plan price. Please try again.");
        return;
      }

      setLoading(true);

      const response = await axios.post("http://127.0.0.1:5000/update-subscription", {
        plan_price: plan.price,
        plan_name: plan.name,
        plan_email: email,
        plan_duration: plan.duration,
        num_posts: plan.numberOfPosts,
        platforms: plan.platforms,
      });

      const { id } = response.data;

      if (id) {
        const stripe = await stripePromise;
        const { error } = await stripe.redirectToCheckout({ sessionId: id });

        if (error) {
          console.error("Stripe redirect error:", error);
          alert("Failed to redirect to payment. Please try again.");
        } else {
          setSuccessMessage("Plan update initiated! Redirecting to payment...");
        }
      } else {
        alert("Failed to create session. Please try again.");
      }
    } catch (error) {
      console.error("Error updating plan:", error.response?.data || error.message);
      setError("Failed to update plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const session_id = urlParams.get("session_id");
    const isUpdate = urlParams.get("update") === "true";
    
    if (!session_id) return;

    const confirmPayment = async () => {
      try {
        await axios.get("http://127.0.0.1:5000/handle-success", {
          params: { session_id },
        });
        navigate("/plan");
        if (isUpdate) {
          alert("Your plan has been successfully updated!");
        }
        window.location.reload();
      } catch (error) {
        console.error("Payment confirmation failed:", error);
        navigate("/plan");
      }
    };

    confirmPayment();
  }, [navigate]);

  const handleMouseDown = (e) => {
    isDragging.current = true;
    startX.current = e.clientX || e.touches[0].clientX;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleMouseMove);
    document.addEventListener('touchend', handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!isDragging.current) return;
    
    const currentX = e.clientX || e.touches[0].clientX;
    const sliderWidth = sliderRef.current.offsetWidth - 60;
    const newPosition = Math.min(Math.max(0, currentX - startX.current), sliderWidth);
    
    setSliderPosition(newPosition);
    setIsSliderActive(newPosition >= sliderWidth * 0.9);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    document.removeEventListener('touchmove', handleMouseMove);
    document.removeEventListener('touchend', handleMouseUp);
    
    if (isSliderActive) {
      navigate("/customize");
    } else {
      setSliderPosition(0);
    }
  };

  const handleOpenModal = () => {
    navigate('/');
  };

  return (
    <div className="pricing-plan-container">
      {isLoggedIn && (
        <Sidebar
          showSidebar={showSidebar}
          setShowSidebar={setShowSidebar}
          userProfile={userProfile}
          navigate={navigate}
          handleOpenModal={handleOpenModal}
          className={`sidebar2 ${showSidebar ? 'expanded' : 'collapsed'}`}
        />
      )}
      <main className="pricing-main-container">
        <h1>Our Pricing Plans</h1>
        {error && <p className="error-message">{error}</p>}
        {successMessage && <p className="success-message">{successMessage}</p>}

        {userProfile && userProfile.status !== "approved" && (
          <div className="business-pending-message">
            <p>Your business is currently {userProfile.status}. You need admin approval before subscribing to any plans.</p>
          </div>
        )}

        {subscription && (
          <div className="active-subscription">
            <p>
              You have an active subscription with {subscription.num_posts} posts. Expires on{" "}
              {new Date(subscription.expiry_date).toLocaleDateString()}.
            </p>
          </div>
        )}

        <div className="pricing-plan-cards">
          {plans.map((plan) => (
            <div className="pricing-card" key={plan._id || plan.name}>
              <h3>{plan.name}</h3>
              <h2>Price: Rs.{plan.price}</h2>
              <p>Number of Posts: {plan.numberOfPosts}</p>
              <p>Duration: {plan.duration}</p>
              
              {isLoggedIn && !subscription && isBusinessApproved && (
                <button
                  onClick={() => handleSubscribe(plan)}
                  disabled={loading}
                >
                  {loading ? (
                    <ClipLoader color="#ffffff" size={20} />
                  ) : (
                    "Subscribe"
                  )}
                </button>
              )}
              
              {isLoggedIn && subscription && isBusinessApproved &&  (
                <button
                  onClick={() => handleUpdatePlan(plan)}
                  disabled={loading}
                 
                >
                  {loading ? (
                    <ClipLoader color="#ffffff" size={20} />
                  ) : (
                    "Update Plan"
                  )}
                </button>
              )}
            </div>
          ))}

          {plans.length === 0 && !error && (
            <div className="callback-container">
              <div className="loading-spinner"></div>
              <p className="loading-text">Plan Loading...</p>
            </div>
          )}
        </div>

        {isLoggedIn && !subscription && isBusinessApproved && (
          <div className="customize-slider-container">
            <div 
              className="slider-track" 
              ref={sliderRef}
              onMouseDown={handleMouseDown}
              onTouchStart={handleMouseDown}
            >
              <p className="slider-message">
                {isSliderActive 
                  ? "Plan customization unlocked!" 
                  : "Slide to unlock custom plan options"}
              </p>
              <div 
                className="slider-thumb" 
                style={{ left: `${sliderPosition}px` }}
              >
                {isSliderActive ? '✓' : '→'}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default MarketingPlan;