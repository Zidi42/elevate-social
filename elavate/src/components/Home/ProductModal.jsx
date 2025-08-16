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
  // Category-specific field configurations
  const categoryFields = {
    Pizza: [
      { label: "Pizza Name", key: "name", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", required: true },
      { label: "Ingredients", key: "ingredients", type: "textarea" },
      { label: "Dietary Info", key: "dietary" },
      { label: "Description", key: "description", type: "textarea" }
    ],
    Shoes: [
      { label: "Shoe Name", key: "name", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", required: true },
      { label: "Brand", key: "brand" },
      { label: "Size", key: "size" },
      { label: "Color", key: "color" },
      { label: "Material", key: "material" },
      { label: "Description", key: "description", type: "textarea" }
    ],
    Bakery: [
      { label: "Item Name", key: "name", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", required: true },
      { label: "Ingredients", key: "ingredients", type: "textarea" },
      { label: "Dietary Info", key: "dietary" },
      { label: "Description", key: "description", type: "textarea" }
    ],
    Glasses: [
      { label: "Glasses Name", key: "name", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", required: true },
      { label: "Brand", key: "brand" },
      { label: "Model", key: "model" },
      { label: "Color", key: "color" },
      { label: "Description", key: "description", type: "textarea" }
    ],
    Watches: [
      { label: "Watch Name", key: "name", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", required: true },
      { label: "Brand", key: "brand" },
      { label: "Model", key: "model" },
      { label: "Material", key: "material" },
      { label: "Description", key: "description", type: "textarea" }
    ],
    General: [
      { label: "Product Name", key: "name", required: true },
      { label: "Price (Rs.)", key: "price", type: "number", required: true },
      { label: "Description", key: "description", type: "textarea" }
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
    <div className="modal-overlay">
      <div className={`edit-modal ${productCategory}`}>
        <div className="modal-header">
          <h4>{formData._id ? 'Edit Product' : 'Add New Product'}</h4>
        </div>

        <div className="modal-content-scrollable">
          <form onSubmit={handleSubmit}>
            {fields.map((field) => (
              <div key={field.key} className="form-group">
                <label>{field.label}</label>
                {field.type === 'textarea' ? (
                  <textarea
                    value={formData[field.key] || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, [field.key]: e.target.value })
                    }
                    required={field.required !== false}
                  />
                ) : (
                  <input
                    type={field.type || 'text'}
                    value={formData[field.key] || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, [field.key]: e.target.value })
                    }
                    required={field.required !== false}
                  />
                )}
              </div>
            ))}

            <div className="form-group">
              <label>{imageLabel}</label>
              <input type="file" accept="image/*" onChange={handleFileChange} />
              {formData.existingImage && (
                <button
                  type="button"
                  className="view-image-btn secondary-button"
                  onClick={() => setViewImageModal(formData.image)}
                >
                  View Current Image
                </button>
              )}
            </div>

            <div className="modal-actions">
              <button type="submit" className="primary-button">
                {formData._id ? 'Update' : 'Create'}
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="secondary-button"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
