import React, { useState, useRef } from "react";
import html2canvas from "html2canvas";
import "./ImageEditor.css";

const ImageEditor = ({ imageUrl, onSave }) => {
  const [text, setText] = useState("Special Offer");
  const [fontSize, setFontSize] = useState(36);
  const [textColor, setTextColor] = useState("#ffffff");
  const [bgColor, setBgColor] = useState("#ff0000");
  const [fontFamily, setFontFamily] = useState("Poppins");
  const [bgStyle, setBgStyle] = useState("solid");
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [dragging, setDragging] = useState(false);
  const editorRef = useRef(null);

  const handleMouseDown = () => setDragging(true);
  const handleMouseMove = (e) => {
    if (dragging && editorRef.current) {
      const rect = editorRef.current.getBoundingClientRect();
      setPosition({
        x: e.clientX - rect.left - 50,
        y: e.clientY - rect.top - 20,
      });
    }
  };
  const handleMouseUp = () => setDragging(false);

  const saveImage = () => {
    if (!editorRef.current) return;
    const img = editorRef.current.querySelector('.editable-image');
    
    // Create a temporary div for rendering at original size
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    document.body.appendChild(tempDiv);
    
    // Clone the editor
    const clone = editorRef.current.cloneNode(true);
    const cloneImg = clone.querySelector('.editable-image');
    const cloneText = clone.querySelector('.draggable-text');
    
    // Set exact dimensions based on original image
    clone.style.width = img.naturalWidth + 'px';
    clone.style.height = img.naturalHeight + 'px';
    clone.style.position = 'relative';
    clone.style.overflow = 'hidden';
    
    // Ensure image is at original size
    cloneImg.style.width = img.naturalWidth + 'px';
    cloneImg.style.height = img.naturalHeight + 'px';
    cloneImg.style.maxHeight = 'none';
    cloneImg.style.maxWidth = 'none';
    cloneImg.style.objectFit = 'none';
    
    // Scale text position proportionally
    const editorRect = editorRef.current.getBoundingClientRect();
    const scaleX = img.naturalWidth / editorRect.width;
    const scaleY = img.naturalHeight / editorRect.height;
    
    // Adjust text position and size for the original dimensions
    cloneText.style.top = (position.y * scaleY) + 'px';
    cloneText.style.left = (position.x * scaleX) + 'px';
    cloneText.style.fontSize = (fontSize * Math.min(scaleX, scaleY)) + 'px';
    
    // Add to temporary div
    tempDiv.appendChild(clone);
    
    // Capture with html2canvas
    html2canvas(clone, { 
      scale: 1,
      backgroundColor: null,
      useCORS: true,
      logging: false,
      imageTimeout: 0
    }).then((canvas) => {
      canvas.toBlob((blob) => {
        if (blob) onSave(blob);
        // Clean up
        document.body.removeChild(tempDiv);
      }, "image/png");
    });
  };

  const backgroundStyles = {
    solid: { backgroundColor: bgColor },
    badge: {
      backgroundColor: bgColor,
      borderRadius: "12px",
      padding: "10px 20px",
    },
    bubble: {
      backgroundColor: bgColor,
      borderRadius: "30px",
      padding: "10px 20px",
    },
    tag: {
      backgroundColor: bgColor,
      borderRadius: "8px 0 0 8px",
      borderLeft: `4px solid ${textColor}`,
      padding: "10px 20px",
    },
    cloud: {
      backgroundColor: bgColor,
      clipPath: "ellipse(60% 40% at 50% 50%)",
      padding: "12px 24px",
    },
    burst: {
      backgroundColor: bgColor,
      clipPath:
        "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
      padding: "14px 20px",
    },
    shadow: {
      backgroundColor: bgColor,
      boxShadow: "4px 4px 12px rgba(0,0,0,0.4)",
      padding: "10px 20px",
    },
    outline: {
      backgroundColor: "transparent",
      color: textColor,
      border: `2px solid ${textColor}`,
      padding: "10px 20px",
    },
    gradient: {
      background: "linear-gradient(to right, #ff416c, #ff4b2b)",
      color: "#fff",
      padding: "10px 20px",
    },
    ribbon: {
      backgroundColor: bgColor,
      clipPath: "polygon(0 0, 100% 0, 90% 100%, 0% 100%)",
      padding: "10px 20px",
    },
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
    sky: {
      background: "linear-gradient(to bottom, #87ceeb, #ffffff)",
      color: "#000",
      borderRadius: "8px",
      padding: "10px 20px",
    },
    circleOutline: {
      backgroundColor: "transparent",
      border: `4px dashed ${textColor}`,
      borderRadius: "50%",
      padding: "16px 24px",
      color: textColor,
    },
    glow: {
      backgroundColor: bgColor,
      boxShadow: `0 0 15px ${bgColor}`,
      color: textColor,
      borderRadius: "12px",
      padding: "10px 20px",
    },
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
      backgroundImage: `repeating-linear-gradient(
        45deg,
        ${bgColor},
        ${bgColor} 10px,
        #ffffff 10px,
        #ffffff 20px
      )`,
      color: textColor,
      padding: "12px 20px",
    },
    radial: {
      background: `radial-gradient(circle, ${bgColor} 0%, #000000 100%)`,
      color: "#fff",
      padding: "10px 20px",
      borderRadius: "12px",
    },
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
        onMouseLeave={handleMouseUp} // Prevent sticky drag on mouse leave
        style={{ position: "relative", userSelect: "none" }}
      >
        <img src={imageUrl} alt="Editable" className="editable-image" />

        <div
          className="draggable-text"
          style={{
            position: "absolute",
            top: position.y,
            left: position.x,
            fontSize: `${fontSize}px`,
            color: textColor,
            fontFamily: fontFamily,
            cursor: dragging ? "grabbing" : "grab",
            userSelect: "none",
            boxShadow: dragging ? "0 4px 8px rgba(0,0,0,0.3)" : "none",
            opacity: dragging ? 0.85 : 1,
            ...backgroundStyles[bgStyle],
          }}
          onMouseDown={handleMouseDown}
        >
          {text}
        </div>
      </div>

      <div className="controls" style={{ marginTop: 20 }}>
        <label>Enter Text:</label>
        <input
          type="text"
          placeholder="Enter your text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{
            padding: "12px 16px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            fontSize: "16px",
            width: "100%",
            maxWidth: "400px",
            marginBottom: "12px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            outline: "none",
            transition: "border-color 0.3s",
          }}
          onFocus={(e) => (e.target.style.borderColor = "#007BFF")}
          onBlur={(e) => (e.target.style.borderColor = "#ccc")}
        />

        <label>Font Size:</label>
        <input
          type="range"
          min="12"
          max="72"
          value={fontSize}
          onChange={(e) => setFontSize(Number(e.target.value))}
          style={{ width: "100%", maxWidth: "400px", marginBottom: "12px" }}
        />

        <label>Text Color:</label>
        <div
          style={{ display: "flex", gap: "10px", marginBottom: "10px" }}
          aria-label="Choose text color"
        >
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
              style={{
                width: "30px",
                height: "30px",
                backgroundColor: color,
                borderRadius: "50%",
                border:
                  textColor === color
                    ? "3px solid #333"
                    : "2px solid transparent",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
        <input
          type="color"
          value={textColor}
          onChange={(e) => setTextColor(e.target.value)}
          style={{ marginBottom: "12px" }}
        />

        <label>Background Color:</label>
        <div
          style={{ display: "flex", gap: "10px", marginBottom: "10px" }}
          aria-label="Choose background color"
        >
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
              style={{
                width: "30px",
                height: "30px",
                backgroundColor: color,
                borderRadius: "50%",
                border:
                  bgColor === color
                    ? "3px solid #007BFF"
                    : "2px solid transparent",
                cursor: "pointer",
              }}
            />
          ))}
        </div>
        <input
          type="color"
          value={bgColor}
          onChange={(e) => setBgColor(e.target.value)}
          style={{ marginBottom: "12px" }}
        />

        <label>Font Family:</label>
        <select
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
          style={{
            padding: "8px 12px",
            fontSize: "16px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            marginBottom: "12px",
            maxWidth: "400px",
          }}
        >
          {fontOptions.map((font) => (
            <option key={font} value={font}>
              {font}
            </option>
          ))}
        </select>

        <label>Background Design:</label>
        <div
          className="design-selector"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "16px",
            maxWidth: "400px",
          }}
        >
          {designOptions.map((design) => (
            <div
              key={design}
              className={`design-option ${
                bgStyle === design ? "selected" : ""
              }`}
              style={{
                ...backgroundStyles[design],
                padding: "8px 12px",
                cursor: "pointer",
                border:
                  bgStyle === design
                    ? "3px solid #007BFF"
                    : "2px solid transparent",
                borderRadius: "6px",
                userSelect: "none",
                fontSize: "12px",
                color:
                  design === "outline" || design === "neon" || design === "circleOutline"
                    ? textColor
                    : "#000",
                minWidth: "50px",
                textAlign: "center",
              }}
              onClick={() => setBgStyle(design)}
            >
              {design}
            </div>
          ))}
        </div>

        <button
          onClick={saveImage}
          style={{
            padding: "12px 24px",
            backgroundColor: "#007BFF",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "16px",
            maxWidth: "400px",
            width: "100%",
          }}
        >
          Save Image
        </button>
      </div>
    </div>
  );
};

export default ImageEditor;
