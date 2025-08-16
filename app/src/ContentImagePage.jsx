import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./AllGenerateContent.css";

const ContentImagePage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = state?.product;

  const [overlayText, setOverlayText] = useState("");
  const [template, setTemplate] = useState("template1");

  const handleRegenerate = () => {
    alert("Content regenerated!");
  };

  const handleCancel = () => {
    alert("Operation canceled.");
    navigate("/");
  };

  const handleSchedule = () => {
    navigate("/schedule-post", { state: { overlayText, template, product } });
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
    <div className="flex items-start justify-start min-h-screen bg-gray-100 p-8">
      <div className="content-image-wrapper w-full max-w-3xl bg-white p-6 rounded-md shadow-md">
        <div className="post flex flex-col items-start">
          {/* Image Section */}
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
        </div>

        {/* Action Buttons */}
        <div className="actions flex flex-wrap justify-start space-x-3">
          <button
            onClick={handleRegenerate}
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 focus:ring-2 focus:ring-blue-400"
          >
            Regenerate
          </button>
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
            Schedule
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

export default ContentImagePage;
