import React, { useState, useRef } from "react";
import html2canvas from "html2canvas";
import "./ImageEditor.css";

const ImageEditor = ({ imageUrl, onSave }) => {
  const [text, setText] = useState("Discount Offer");
  const [fontSize, setFontSize] = useState(36);
  const [textColor, setTextColor] = useState("#ffffff");
  const [bgColor, setBgColor] = useState("#ff0000");
  const [fontFamily, setFontFamily] = useState("Poppins");
  const [bgStyle, setBgStyle] = useState("solid");
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [dragging, setDragging] = useState(false);
  const editorRef = useRef(null);
  const imageRef = useRef(null);

  const handleMouseDown = () => setDragging(true);
  const handleMouseMove = (e) => {
    if (dragging && editorRef.current) {
      const rect = editorRef.current.getBoundingClientRect();
      setPosition({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      });
    }
  };
  const handleMouseUp = () => setDragging(false);

  const saveImage = () => {
    if (!editorRef.current || !imageRef.current) return;
    
    // Get the original image dimensions
    const originalWidth = imageRef.current.naturalWidth;
    const originalHeight = imageRef.current.naturalHeight;
    
    // Get the displayed dimensions
    const displayedWidth = imageRef.current.clientWidth;
    const displayedHeight = imageRef.current.clientHeight;
    
    // Calculate scaling factors
    const scaleX = originalWidth / displayedWidth;
    const scaleY = originalHeight / displayedHeight;
    
    // Use html2canvas with proper settings
    html2canvas(editorRef.current, {
      scale: 2, // Higher scale for better quality
      backgroundColor: null,
      useCORS: true,
      logging: false,
      imageTimeout: 0,
      allowTaint: true,
      width: displayedWidth,
      height: displayedHeight
    }).then((canvas) => {
      // Create a temporary canvas with the original dimensions
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = originalWidth;
      tempCanvas.height = originalHeight;
      
      // Draw the captured content onto our temp canvas at original size
      const tempCtx = tempCanvas.getContext('2d');
      
      // Clear the canvas with a transparent background
      tempCtx.clearRect(0, 0, originalWidth, originalHeight);
      
      // Draw the captured content scaled to match original dimensions
      tempCtx.drawImage(
        canvas, 
        0, 0, canvas.width, canvas.height, // Source dimensions
        0, 0, originalWidth, originalHeight // Destination dimensions (original size)
      );
      
      // Convert to blob at maximum quality
      tempCanvas.toBlob((blob) => {
        if (blob) onSave(blob);
      }, "image/png", 1.0);
    });
  };

  const backgroundStyles = {
    solid: { backgroundColor: bgColor },
    badge: { backgroundColor: bgColor, borderRadius: "12px", padding: "10px 20px" },
    bubble: { backgroundColor: bgColor, borderRadius: "30px", padding: "10px 20px" },
    tag: {
      backgroundColor: bgColor,
      borderRadius: "8px 0 0 8px",
      borderLeft: `4px solid ${textColor}`,
      padding: "10px 20px",
    },
    cloud: { backgroundColor: bgColor, clipPath: "ellipse(60% 40% at 50% 50%)", padding: "12px 24px" },
    burst: {
      backgroundColor: bgColor,
      clipPath:
        "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
      padding: "14px 20px",
    },
    shadow: { backgroundColor: bgColor, boxShadow: "4px 4px 12px rgba(0,0,0,0.4)", padding: "10px 20px" },
    outline: { backgroundColor: "transparent", color: textColor, border: `2px solid ${textColor}`, padding: "10px 20px" },
    gradient: { background: "linear-gradient(to right, #ff416c, #ff4b2b)", color: "#fff", padding: "10px 20px" },
    ribbon: { backgroundColor: bgColor, clipPath: "polygon(0 0, 100% 0, 90% 100%, 0% 100%)", padding: "10px 20px" },
    starburst: {
      backgroundColor: bgColor,
      clipPath:
        "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
      padding: "10px 20px",
    },
    glass: {
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      backdropFilter: "blur(4px)",
      border: "1px solid rgba(255,255,255,0.4)",
      color: "#000",
      padding: "10px 20px",
    },
    sky: { background: "linear-gradient(to bottom, #87ceeb, #ffffff)", color: "#000", borderRadius: "8px", padding: "10px 20px" },
    circleOutline: {
      backgroundColor: "transparent",
      border: `4px dashed ${textColor}`,
      borderRadius: "50%",
      padding: "16px 24px",
      color: textColor,
    },
    glow: { backgroundColor: bgColor, boxShadow: `0 0 15px ${bgColor}`, color: textColor, borderRadius: "12px", padding: "10px 20px" },
    neon: {
      backgroundColor: "transparent",
      border: `2px solid ${textColor}`,
      boxShadow: `0 0 8px ${textColor}, 0 0 16px ${textColor}`,
      color: textColor,
      padding: "10px 20px",
    },
    frosted: {
      backgroundColor: "rgba(255, 255, 255, 0.1)",
      backdropFilter: "blur(6px)",
      border: "1px solid rgba(255, 255, 255, 0.3)",
      color: "#000",
      padding: "12px 24px",
      borderRadius: "10px",
    },
    striped: {
      backgroundImage: `repeating-linear-gradient(45deg, ${bgColor}, ${bgColor} 10px, #ffffff 10px, #ffffff 20px)`,
      color: textColor,
      padding: "12px 20px",
    },
    radial: { background: `radial-gradient(circle, ${bgColor} 0%, #000000 100%)`, color: "#fff", padding: "10px 20px", borderRadius: "12px" },
  };

  const fontOptions = [
    "Arial",
    "Roboto",
    "Poppins",
    "Georgia",
    "Courier New",
    "Comic Sans MS",
    "Oswald",
    "Lobster",
    "Montserrat",
    "Playfair Display",
    "Open Sans",
    "Caveat",
    "Anton",
    "Dancing Script",
    "Raleway",
    "Bebas Neue",
    "Pacifico",
    "Indie Flower",
    "Merriweather",
    "Rubik",
  ];

  const designOptions = Object.keys(backgroundStyles);

  return (
    <div className="editor-wrapper">
      <div
        ref={editorRef}
        className="editor-canvas"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <img 
          src={imageUrl.includes('?') ? imageUrl : `${imageUrl}?email=${localStorage.getItem('email')}`} 
          alt="Editable" 
          className="editable-image" 
          ref={imageRef} 
          onError={(e) => {
            console.error("Image failed to load:", e);
            // If this is a secondary image URL that failed, try falling back to primary image
            if (imageUrl.includes('/secondary-image/')) {
              const productId = imageUrl.split('/secondary-image/')[1].split('?')[0];
              e.target.src = `http://localhost:5000/product/image/${productId}?email=${localStorage.getItem('email')}`;
            }
          }}
        />
        <div
          className={`draggable-text ${dragging ? "dragging" : ""}`}
          style={{
            position: 'absolute',
            top: `${position.y}%`,
            left: `${position.x}%`,
            transform: 'translate(-50%, -50%)',
            fontSize: `${fontSize}px`,
            color: textColor,
            fontFamily: fontFamily,
            ...backgroundStyles[bgStyle],
          }}
          onMouseDown={handleMouseDown}
        >
          {text}
        </div>
      </div>
      <div className="controls">
        <label>Enter Text:</label>
        <input
          type="text"
          placeholder="Enter your text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="text-input"
        />
        <label>Font Size:</label>
        <input
          type="range"
          min="12"
          max="72"
          value={fontSize}
          onChange={(e) => setFontSize(Number(e.target.value))}
          className="font-size-slider"
        />
        <label>Text Color:</label>
        <div className="color-swatches" aria-label="Choose text color">
          {[
            "#000000",
            "#ffffff",
            "#FF5733",
            "#33FF57",
            "#3357FF",
            "#FFC300",
          ].map((color) => (
            <div
              key={color}
              onClick={() => setTextColor(color)}
              className={`color-swatch ${textColor === color ? "selected" : ""}`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <input
          type="color"
          value={textColor}
          onChange={(e) => setTextColor(e.target.value)}
          className="color-input"
        />
        <label>Background Color:</label>
        <div className="color-swatches" aria-label="Choose background color">
          {[
            "#ffffff",
            "#f8f9fa",
            "#ffebcd",
            "#e0f7fa",
            "#fce4ec",
            "#f3e5f5",
          ].map((color) => (
            <div
              key={color}
              onClick={() => setBgColor(color)}
              className={`color-swatch ${bgColor === color ? "selected" : ""}`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <input
          type="color"
          value={bgColor}
          onChange={(e) => setBgColor(e.target.value)}
          className="color-input"
        />
        <label>Font Family:</label>
        <select
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
          className="font-select"
        >
          {fontOptions.map((font) => (
            <option key={font} value={font}>
              {font}
            </option>
          ))}
        </select>
        <label>Background Design:</label>
        <div className="design-selector">
          {designOptions.map((design) => (
            <div
              key={design}
              className={`design-option ${bgStyle === design ? "selected" : ""}`}
              style={{
                ...backgroundStyles[design],
                color:
                  design === "outline" || design === "neon" || design === "circleOutline"
                    ? textColor
                    : "#000",
              }}
              onClick={() => setBgStyle(design)}
            >
              {design}
            </div>
          ))}
        </div>
        <button onClick={saveImage} className="profile-button profile-button-edit">
          Save Image
        </button>
      </div>
    </div>
  );
};

export default ImageEditor;