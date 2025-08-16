import React from 'react';

const ProductModal = ({
  formData,
  setFormData,
  handleSubmit,
  handleFileChange,
  setIsModalOpen,
  setViewImageModal,
  productCategory
}) => {
  // Subcategory options for each category
  const subcategoryOptions = {
    Pizza: [
      "Thin Crust", "Deep Dish", "Stuffed Crust", "Neapolitan", "Sicilian", "New York Style", "Chicago Style", "Other"
    ],
    Shoes: [
      "Heels", "School Shoes", "Casual Shoes", "Sports Shoes", "Formal Shoes", "Boots", "Sandals", "Slippers", "Other"
    ],
    Bakery: [
      "Cakes", "Pastries", "Breads", "Cookies", "Muffins", "Donuts", "Pies", "Other"
    ],
    Glasses: [
      "Sunglasses", "Reading Glasses", "Computer Glasses", "Fashion Glasses", "Sports Glasses", "Other"
    ],
    Watches: [
      "Analog", "Digital", "Smart Watches", "Luxury", "Sports", "Casual", "Formal", "Other"
    ],
    General: [
      "Featured", "New Arrival", "Best Seller", "Limited Edition", "Sale", "Clearance", "Other"
    ]
  };

  // Category-specific field configurations with placeholders
  const categoryFields = {
    Pizza: [
      { label: "Pizza Name", key: "name", placeholder: "e.g., Margherita Pizza", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", placeholder: "e.g., 1200", required: true },
      { label: "Subcategory", key: "subcategory", type: "select", options: subcategoryOptions.Pizza },
      { label: "Ingredients", key: "ingredients", type: "textarea", placeholder: "List ingredients separated by commas" },
      { label: "Dietary Info", key: "dietary", placeholder: "e.g., Vegetarian, Gluten-free" },
      { label: "Description", key: "description", type: "textarea", placeholder: "Describe the pizza (crust type, toppings, etc.)" }
    ],
    Shoes: [
      { label: "Shoe Name", key: "name", placeholder: "e.g., Running Shoes", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", placeholder: "e.g., 4500", required: true },
      { label: "Subcategory", key: "subcategory", type: "select", options: subcategoryOptions.Shoes },
      { label: "Brand", key: "brand", placeholder: "e.g., Nike, Adidas" },
      { label: "Size", key: "size", placeholder: "e.g., 8, 9, 10 or S, M, L" },
      { label: "Color", key: "color", placeholder: "e.g., Black, Red, Blue" },
      { label: "Material", key: "material", placeholder: "e.g., Leather, Canvas" },
      { label: "Description", key: "description", type: "textarea", placeholder: "Describe the shoes (features, comfort, etc.)" }
    ],
    Bakery: [
      { label: "Item Name", key: "name", placeholder: "e.g., Chocolate Cake", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", placeholder: "e.g., 800", required: true },
      { label: "Subcategory", key: "subcategory", type: "select", options: subcategoryOptions.Bakery },
      { label: "Ingredients", key: "ingredients", type: "textarea", placeholder: "List ingredients separated by commas" },
      { label: "Dietary Info", key: "dietary", placeholder: "e.g., Vegan, Nut-free" },
      { label: "Description", key: "description", type: "textarea", placeholder: "Describe the bakery item (flavor, texture, etc.)" }
    ],
    Glasses: [
      { label: "Glasses Name", key: "name", placeholder: "e.g., Aviator Sunglasses", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", placeholder: "e.g., 3500", required: true },
      { label: "Subcategory", key: "subcategory", type: "select", options: subcategoryOptions.Glasses },
      { label: "Brand", key: "brand", placeholder: "e.g., Ray-Ban, Oakley" },
      { label: "Model", key: "model", placeholder: "e.g., RB3025, Holbrook" },
      { label: "Color", key: "color", placeholder: "e.g., Black, Tortoise" },
      { label: "Description", key: "description", type: "textarea", placeholder: "Describe the glasses (frame, lens type, etc.)" }
    ],
    Watches: [
      { label: "Watch Name", key: "name", placeholder: "e.g., Chronograph Watch", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", placeholder: "e.g., 12000", required: true },
      { label: "Subcategory", key: "subcategory", type: "select", options: subcategoryOptions.Watches },
      { label: "Brand", key: "brand", placeholder: "e.g., Rolex, Casio" },
      { label: "Model", key: "model", placeholder: "e.g., Submariner, G-Shock" },
      { label: "Material", key: "material", placeholder: "e.g., Stainless Steel, Leather" },
      { label: "Description", key: "description", type: "textarea", placeholder: "Describe the watch (features, movement, etc.)" }
    ],
    General: [
      { label: "Product Name", key: "name", placeholder: "Enter product name", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", placeholder: "Enter price in rupees", required: true },
      { label: "Subcategory", key: "subcategory", type: "select", options: subcategoryOptions.General },
      { label: "Description", key: "description", type: "textarea", placeholder: "Describe the product features" }
    ]
  };

  const fields = categoryFields[productCategory] || categoryFields.General;

  const imageLabel =
    productCategory === 'Pizza' || productCategory === 'Bakery'
      ? 'Food Photo'
      : productCategory === 'Shoes'
      ? 'Shoe Photo'
      : productCategory === 'Glasses'
      ? 'Glasses Photo'
      : productCategory === 'Watches'
      ? 'Watch Photo'
      : 'Product Image';

  return (
    <div className="modal-overlay6">
      <div className={`edit-modal ${productCategory}`}>
        <div className="modal-header2">
          <h3 className='modal-title2'>{formData._id ? 'Edit Product' : 'Add New Product'}</h3>
          <button 
            className="close-button10" 
            onClick={() => setIsModalOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="modal-content-scrollable">
          <form onSubmit={handleSubmit}>
            {fields.map((field) => (
              <div key={field.key} className="form-group">
                <label>{field.label}{field.required && <span className="required">*</span>}</label>
                {field.type === 'textarea' ? (
                  <textarea
                    value={formData[field.key] || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, [field.key]: e.target.value })
                    }
                    placeholder={field.placeholder}
                    required={field.required}
                  />
                ) : field.type === 'select' ? (
                  <select
                    value={formData[field.key] || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, [field.key]: e.target.value })
                    }
                    required={field.required}
                  >
                    <option value="">Select {field.label}</option>
                    {field.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type || 'text'}
                    value={formData[field.key] || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, [field.key]: e.target.value })
                    }
                    placeholder={field.placeholder}
                    required={field.required}
                  />
                )}
              </div>
            ))}

            <div className="form-group">
              <label>{imageLabel}</label>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
              />
               <div className="modal-actions">
              {formData._id && formData.image && (
                <button
                  type="button"
                  className="view-image-btn secondary-button"
                  onClick={() => setViewImageModal(formData.image)}
                >
                  View Current Image
                </button>
              )}
            </div>
<br />
           
              <button type="submit" className="primary-button">
                {formData._id ? 'Update' : 'Create'}
              </button>
             
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;