import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./AllGenerateContent.css";

const ContentImage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = state?.product;

  const [content, setContent] = useState(
    product
      ? `Experience the delightful taste of our ${product.name}, a perfect blend of spices on a ${product.size} crust. Now available at just Rs. ${product.price - product.discount} after discount!`
      : "No product details available."
  );
  const [isEditing, setIsEditing] = useState(false);
  const [overlayText, setOverlayText] = useState("");
  const [template, setTemplate] = useState("template1");

  const handleRegenerate = () => {
    if (product) {
      setContent(
        `Treat yourself to our delicious ${product.name} on a ${product.size} crust. Get it for Rs. ${product.price - product.discount}!`
      );
    }
    alert("Content regenerated!");
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleCancel = () => {
    alert("Operation canceled.");
    navigate("/");
  };

  const handleSchedule = () => {
    navigate("/schedule-post", { state: { content, overlayText, template, product } });
  };

  const handlePostNow = () => {
    alert("Content & Image posted successfully!");
    navigate("/");
  };

  const handleSetTextOnImage = () => {
    const userText = prompt(
      "Enter the text to overlay on the image (e.g., Price, Discount):",
      `Price: Rs. ${product?.price}, Discount: Rs. ${product?.discount}`
    );
    if (userText !== null) {
      setOverlayText(userText);
    }
  };

  const renderTemplateStyle = () => {
    if (template === "template1") {
      return {
        position: "absolute",
        bottom: "10px",
        left: "10px",
        color: "white",
        fontSize: "18px",
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        padding: "5px 10px",
        borderRadius: "5px",
      };
    } else if (template === "template2") {
      return {
        position: "absolute",
        top: "10px",
        right: "10px",
        color: "yellow",
        fontSize: "20px",
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        padding: "5px 10px",
        borderRadius: "5px",
      };
    }
    return {};
  };

  return (
    <div className="content-image-page-container bg-gray-100 p-4 rounded-md shadow-md">
      {/* Content Section */}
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
        </div>
      </div>

      {/* Image Section */}
      <div className="image-section mt-4">
        <div className="post-image relative w-full max-w-md mb-4">
          {product?.image ? (
            <div className="relative">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-auto rounded-md shadow-md"
              />
              {overlayText && <div style={renderTemplateStyle()}>{overlayText}</div>}
            </div>
          ) : (
            <p className="text-gray-600">No image available.</p>
          )}
        </div>
        <div className="actions flex flex-wrap justify-start space-x-3">
          <button
            onClick={handleSetTextOnImage}
            className="bg-purple-500 text-white px-4 py-2 rounded-md hover:bg-purple-600 focus:ring-2 focus:ring-purple-400"
          >
            Set Text on Image
          </button>
          <button
            onClick={() => setTemplate("template1")}
            className="bg-indigo-500 text-white px-4 py-2 rounded-md hover:bg-indigo-600 focus:ring-2 focus:ring-indigo-400"
          >
            Template 1
          </button>
          <button
            onClick={() => setTemplate("template2")}
            className="bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600 focus:ring-2 focus:ring-teal-400"
          >
            Template 2
          </button>
        </div>
      </div>

      {/* Final Action Buttons */}
      <div className="final-actions flex flex-wrap justify-start space-x-3 mt-4">
        <button
          onClick={handleCancel}
          className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 focus:ring-2 focus:ring-red-400"
        >
          Cancel
        </button>
        <button
          onClick={handleSchedule}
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
  );
};

export default ContentImage;
