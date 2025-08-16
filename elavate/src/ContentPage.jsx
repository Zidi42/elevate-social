import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import './AllGenerateContent.css';

const ContentPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = state?.product;

  const [content, setContent] = useState(
    product
      ? `Experience the delightful taste of our ${product.name}, a perfect blend of spices on a ${product.size} crust. Now available at just Rs. ${product.price - product.discount} after discount!`
      : "No product details available."
  );

  const [isEditing, setIsEditing] = useState(false);

  const handleRegenerate = () => {
    if (product) {
      setContent(
        `Treat yourself to our delicious ${product.name} on a ${product.size} crust. Get it for Rs. ${product.price - product.discount}!`
      );
    }
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleCancel = () => {
    alert("Post has been canceled successfully.");
    navigate("/");
  };

  const handleScheduleNow = () => {
    navigate("/schedule-post", { state: { content, product } });
  };

  const handlePostNow = () => {
    alert("Post has been published successfully.");
    navigate("/");
  };

  return (
    <div className="content-page-container bg-gray-100 p-4 rounded-md shadow-md">
      <div className="about-us-content">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Generated Content</h2>

        <div className="content-edit-section">
          {isEditing ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows="5"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400"
            />
          ) : (
            <p className="text-gray-700 bg-white p-4 rounded-md shadow-sm">{content}</p>
          )}
        </div>

        <div className="action-buttons mt-4 flex flex-wrap space-x-3">
          <button
            onClick={handleRegenerate}
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 focus:ring-2 focus:ring-blue-400"
          >
            Regenerate
          </button>
          <button
            onClick={handleEditToggle}
            className="bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 focus:ring-2 focus:ring-yellow-400"
          >
            {isEditing ? "Save" : "Edit Text"}
          </button>
          <button
            onClick={handleCancel}
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 focus:ring-2 focus:ring-red-400"
          >
            Cancel
          </button>
          <button
            onClick={handleScheduleNow}
            className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 focus:ring-2 focus:ring-orange-400"
          >
            Schedule Now
          </button>
          <button
            onClick={handlePostNow}
            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 focus:ring-2 focus:ring-green-400"
          >
            Post Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContentPage;
