import React, { useState, useRef } from "react";
import "./App.css";
import './AddProduct.css';
import { AiOutlineUpload } from "react-icons/ai";
import { useNavigate } from "react-router-dom";

function EditProduct() {
  const fileInputRef = useRef(null);
  const [fileName, setFileName] = useState("smartwatch.jpg");
  const [productTitle, setProductTitle] = useState("Smart Watch");
  const [productPrice, setProductPrice] = useState(150);
  const [discount, setDiscount] = useState(10);
  const [color, setColor] = useState("Black");
  const [description, setDescription] = useState(
    "A feature-rich smartwatch with health tracking and notifications."
  );

  const navigate = useNavigate();

  // Check if all fields are filled to enable the "Update Product" button
  const isFormValid =
    productTitle && productPrice && discount && color && description && fileName;

  const handleFileUpload = () => {
    fileInputRef.current.click(); // Trigger the file input click event
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFileName(e.target.files[0].name); // Update state with the file name
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Here you can perform the logic to update the product details
    // Navigate to the Product List page after successful submission
    if (isFormValid) {
      navigate("/product");
    } else {
      alert("Please fill in all fields before submitting.");
    }
  };

  return (
    <div className="min-h-screen bg-[#e0fbfc] text-[#293241] flex items-center justify-center">
      {/* Centered Content Wrapper */}
      <div className="w-full max-w-4xl p-10 bg-white rounded-lg shadow-md">
        {/* Form Wrapper */}
        <div className="add-product-form">
          <h2 className="text-3xl font-bold text-[#1E2761] mb-4 text-center">
            Edit Product
          </h2>
          <p className="text-sm mb-6 text-gray-600 text-center">
            Modify the details of your existing product
          </p>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4">
              {/* Product Title */}
              <input
                type="text"
                placeholder="Product Title"
                className="border border-gray-300 rounded-lg p-3 w-full"
                value={productTitle}
                onChange={(e) => setProductTitle(e.target.value)}
              />{" "}
              <br />

              {/* Product Price */}
              <input
                type="number"
                placeholder="Product Price"
                className="border border-gray-300 rounded-lg p-3 w-full"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
              />
              <br />

              {/* Upload Image */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Upload Image:</label>
                <div className="relative">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={handleFileUpload}
                    className="flex items-center justify-center bg-[#98c1d9] text-white p-3 rounded-lg shadow hover:bg-[#3d5a80]"
                  >
                    <AiOutlineUpload className="mr-2" />{" "}
                    {fileName ? fileName : "Upload"}
                  </button>
                </div>
              </div>
              <br />

              {/* Discount */}
              <input
                type="number"
                placeholder="Discount (%)"
                className="border border-gray-300 rounded-lg p-3 w-full"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />{" "}
              <br />

              {/* Color Available (Dropdown) */}
              <select
                className="w-full bg-[#98c1d9] text-white p-3 rounded-lg shadow hover:bg-[#3d5a80]"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              >
                <option value="">Select Color</option>
                <option value="Red">Red</option>
                <option value="Blue">Blue</option>
                <option value="Green">Green</option>
                <option value="Black">Black</option>
                <option value="White">White</option>
                <option value="Yellow">Yellow</option>
                {/* Add more colors as needed */}
              </select>{" "}
              <br />

              {/* Product Description */}
              <textarea
                placeholder="Product Description"
                rows="4"
                className="border border-gray-300 rounded-lg p-3 w-full"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              ></textarea>
            </div>{" "}
            <br />

            <div className="flex justify-end gap-4 mt-6">
              {/* Update Product Button */}
              <button
                type="submit"
                className={`bg-[#3d5a80] text-white px-6 py-2 rounded-lg hover:bg-[#293241] ${
                  !isFormValid && "cursor-not-allowed opacity-50"
                }`}
                disabled={!isFormValid}
              >
                Update Product
              </button>

              {/* Cancel Button */}
              <button
                type="button"
                className="bg-[#FF6B6B] text-white px-6 py-2 rounded-lg hover:bg-[#D65F5F]"
                onClick={() => navigate("/product")}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
      <br />
      <br />
    </div>
  );
}

export default EditProduct;
