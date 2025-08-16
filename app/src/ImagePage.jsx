import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import './AllGenerateContent.css';

const ImagePage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = state?.product;

  const [overlayText, setOverlayText] = useState("");
  const [template, setTemplate] = useState("template1");

  const handleRegenerate = () => {
    alert("Image regenerated successfully!");
  };

  const handleCancel = () => {
    alert("Operation canceled.");
    navigate("/");
  };

  const handleSchedule = () => {
    navigate("/schedule-post", { state: { overlayText, template, product } });
  };

  const handlePostNow = () => {
    alert("Image posted successfully!");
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

  const renderTemplate = () => {
    if (template === "template1") {
      return { position: "absolute", bottom: "10px", left: "10px", color: "white", fontSize: "18px", backgroundColor: "rgba(0, 0, 0, 0.5)", padding: "5px" };
    } else if (template === "template2") {
      return { position: "absolute", top: "10px", right: "10px", color: "yellow", fontSize: "20px", backgroundColor: "rgba(0, 0, 0, 0.5)", padding: "5px" };
    }
    return {};
  };

  return (
    <div style={{ position: "relative", textAlign: "center", marginTop: "20px" }}>
      {product?.image ? (
        <div style={{ display: "inline-block", position: "relative" }}>
          <img src={product.image} alt={product.name} style={{ maxWidth: "100%", height: "auto" }} />
          {overlayText && <div style={renderTemplate()}>{overlayText}</div>}
        </div>
      ) : (
        <div style={{ display: "inline-block", position: "relative" }}>
          <img
            src="https://via.placeholder.com/600x400?text=Demo+Image"
            alt="Generated"
            style={{ maxWidth: "100%", height: "auto" }}
          />
          {overlayText && <div style={renderTemplate()}>{overlayText}</div>}
        </div>
      )}
      <div style={{ marginTop: "20px" }}>
        <button onClick={handleRegenerate} style={{ margin: "5px" }}>
          Regenerate
        </button>
        <button onClick={handleSetTextOnImage} style={{ margin: "5px" }}>
          Set Text on Image
        </button>
        <button onClick={() => setTemplate("template1")} style={{ margin: "5px" }}>
          Template 1
        </button>
        <button onClick={() => setTemplate("template2")} style={{ margin: "5px" }}>
          Template 2
        </button>
        <button onClick={handleCancel} style={{ margin: "5px", backgroundColor: "red", color: "white" }}>
          Cancel
        </button>
        <button onClick={handleSchedule} style={{ margin: "5px", backgroundColor: "orange", color: "white" }}>
          Schedule
        </button>
        <button onClick={handlePostNow} style={{ margin: "5px", backgroundColor: "green", color: "white" }}>
          Post Now
        </button>
      </div>
    </div>
  );
};

export default ImagePage;
