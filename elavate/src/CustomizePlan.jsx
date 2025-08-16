import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import "./Customize.css";

const stripePromise = loadStripe("pk_test_51QlpiQ06xEZj1ZhfAESxSg7cZxmw1fgWn6PYGrtIO7h7IaXa4jKcX4fn6lxcxRKbl9otIMbkArLqKx10cEKxqknj00bHV4uclJ");

const CustomizePlan = () => {
  const [formData, setFormData] = useState({
    name: "",
    numberOfPosts: "",
    numberOfPlatforms: 1.5,
    duration: "", // e.g., "15 days" or "1 month"
  });

  const [totalPrice, setTotalPrice] = useState(0);
  const navigate = useNavigate();

  const pricePerPost = 10; // in PKR

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedForm = { ...formData, [name]: value };

    setFormData(updatedForm);

    if (name === "numberOfPosts" || name === "numberOfPlatforms") {
      const posts = name === "numberOfPosts" ? value : formData.numberOfPosts;
      const platforms = name === "numberOfPlatforms" ? value : formData.numberOfPlatforms;
      const calculatedPrice = posts * platforms * pricePerPost;
      setTotalPrice(Number.isNaN(calculatedPrice) ? 0 : calculatedPrice);
    }
  };

  const validateDuration = (duration) => {
    const lower = duration.toLowerCase().trim();

    if (lower.includes("month")) {
      const num = parseInt(lower.split(" ")[0]);
      return num <= 1;
    }

    if (lower.includes("day")) {
      const num = parseInt(lower.split(" ")[0]);
      return num <= 30;
    }

    return false;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, numberOfPosts, numberOfPlatforms, duration } = formData;
    const email = localStorage.getItem("email");

    if (!name || !numberOfPosts || !numberOfPlatforms || !duration) {
      alert("Please fill in all fields!");
      return;
    }

    if (!validateDuration(duration)) {
      alert("Duration cannot exceed 30 days or 1 month.");
      return;
    }

    if (!email) {
      alert("Please log in to continue.");
      navigate("/login");
      return;
    }

    const planData = {
      plan_price: totalPrice,
      plan_name: name,
      plan_email: email,
      plan_duration: duration,
      num_posts: numberOfPosts,
      platforms: numberOfPlatforms,
      custom: true
    };

    try {
      const res = await fetch("http://127.0.0.1:5000/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(planData),
      });

      const result = await res.json();

      if (res.ok && result.id) {
        const stripe = await stripePromise;
        await stripe.redirectToCheckout({ sessionId: result.id });
      } else {
        alert(result.error || "Failed to start checkout session.");
      }
    } catch (err) {
      console.error("Error creating checkout session:", err);
      alert("Checkout session error.");
    }
  };

  return (
    <div className="edit-product-form">
      <h2>Customize Marketing Plan</h2>
      <p>Fill out the details below to create a plan tailored to your needs.</p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Plan Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter plan name"
            required
          />
        </div>

        <div className="form-group">
          <label>Number of Posts</label>
          <input
            type="number"
            name="numberOfPosts"
            value={formData.numberOfPosts}
            onChange={handleChange}
            placeholder="Enter number of posts"
            required
          />
        </div>

       
         

        <div className="form-group">
          <label>Duration (max 30 days or 1 month)</label>
          <input
            type="text"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            placeholder="e.g. 15 days or 1 month"
            required
          />
        </div>

        <div className="form-group total-price">
          <label>Total Price (PKR):</label>
          <span>Rs. {totalPrice}</span>
        </div>

        <div className="button-group">
          <button type="submit" className="bg-add-product">
            Proceed to Payment
          </button>
          <button
            type="button"
            className="bg-cancel"
            onClick={() => navigate("/plan")}
          >
            Cancel
          </button>
        </div>
      </form>
      <br />
      <br />
    </div>
  );
};

export default CustomizePlan;
