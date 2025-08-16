import React from "react";
import { useNavigate } from "react-router-dom";
import './ProductDetails.css';

const ProductDetail = () => {
  const product = {
    name: "Malia Boti Pizza",
    price: 2000,
    discount: 150,
    size: "13 inches",
    image: "https://via.placeholder.com/300", // Replace with your actual image URL
  };

  const navigate = useNavigate();

  const handleGenerateContent = () => {
    navigate("/content", { state: { product } });
  };

  const handleGenerateImage = () => {
    navigate("/image", { state: { product } });
  };

  const handleGenerateContentImage = () => {
    navigate("/content-image", { state: { product } });
  };

  return (
    <div className="productDetailContainer">
      <h2>Product Details</h2>
      <div className="productCard">
        <img src={product.image} alt={product.name} className="productImage" />
        <div className="productDetails">
          <p><strong>{product.name}</strong></p>
          <p>Price: {product.price}</p>
          <p>Discount: {product.discount} on {product.size}</p>
        </div>
      </div>

      <div className="buttons">
        <button onClick={handleGenerateContent} className="button">Generate Content</button>
        <button onClick={handleGenerateImage} className="button">Generate Image</button>
        <button onClick={handleGenerateContentImage} className="button">Generate Content & Image</button>
      </div>
    </div>
  );
};

export default ProductDetail;
