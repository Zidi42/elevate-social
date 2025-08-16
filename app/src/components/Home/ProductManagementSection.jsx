import React from 'react';
import { FaFacebook, FaPlus, FaEdit, FaTrash, FaMagic } from 'react-icons/fa';

const ProductManagementSection = ({
  productList,
  showAll,
  setShowAll,
  handleOpenModal,
  handleGenerateClick,
  handleDelete,
  hasFbToken,
  handleConnectFacebook,
  subscriptionInfo,
  productCategory
}) => {
  const categoryConfigs = {
    Pizza: {
      title: "Your Pizza Menu",
      emptyMessage: "No pizza items found. Add your first pizza!",
      fields: ['ingredients', 'dietary', 'subcategory']
    },
    Shoes: {
      title: "Your Shoe Collection",
      emptyMessage: "No shoes found. Add your first pair!",
      fields: ['brand', 'size', 'color', 'material', 'subcategory']
    },
    Bakery: {
      title: "Your Bakery Items",
      emptyMessage: "No bakery items found. Add your first item!",
      fields: ['ingredients', 'dietary', 'subcategory']
    },
    Glasses: {
      title: "Your Glasses Collection",
      emptyMessage: "No glasses found. Add your first pair!",
      fields: ['brand', 'model', 'color', 'subcategory']
    },
    Watches: {
      title: "Your Watch Collection",
      emptyMessage: "No watches found. Add your first watch!",
      fields: ['brand', 'model', 'material', 'subcategory']
    },
    General: {
      title: "Your Products",
      emptyMessage: "No products found. Add your first product!",
      fields: ['subcategory']
    }
  };

  const config = categoryConfigs[productCategory] || categoryConfigs.General;
  const displayedProducts = showAll ? productList : productList.slice(0, 3);
  const hasActiveSubscription = subscriptionInfo && 
                              new Date(subscriptionInfo.expiry_date) > new Date() && 
                              subscriptionInfo.posts_used < subscriptionInfo.num_posts;

  const renderFieldValue = (value) => {
    if (!value) return '-';
    if (Array.isArray(value)) return value.join(', ');
    return value;
  };

  return (
    <section id="products-section" className={`product-management ${productCategory}`}>
      <div className="section-header">
        <h2>{config.title}</h2>
        <div className="header-actions">
          {!hasFbToken && (
            <button 
              className="connect-facebook-btn"
              onClick={handleConnectFacebook}
            >
              <FaFacebook /> Connect Facebook
            </button>
          )}
          <button 
            className="add-product-btn"
            onClick={() => handleOpenModal()}
          >
            <FaPlus /> Add Product
          </button>
        </div>
      </div>

      {productList.length === 0 ? (
        <div className="empty-state">
          <p>{config.emptyMessage}</p>
        </div>
      ) : (
        <>
          <div className="product-grid">
            {displayedProducts.map((product) => (
              <div key={product._id} className="product-card">
                
                <div className="product-image">
                  {product.image && (
                    <>
                      <img 
                        src={
                           
product.image_url || `http://localhost:5000/product/image/${product.image}`} 
                        alt={product.name} 
                      />
                      <button 
                        className="copy-url-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          const imageUrl = product.secondary_image_url || product.secondary_image 
                            ? `http://localhost:5000/product/secondary-image/${product.secondary_image}` 
                            : product.image_url || `http://localhost:5000/product/image/${product.image}`;
                          navigator.clipboard.writeText(imageUrl);
                          toast.success('Image URL copied to clipboard!');
                        }}
                      >
                        Copy URL
                      </button>
                    </>
                  )}
                </div>
                <div className="product-details">
                  <h3>{product.name}</h3>
                  <p className="price">Rs. {product.price}</p>
                  {config.fields.map(field => (
                    product[field] && (
                      <div key={field} className="product-field">
                        <span className="field-label">{field.charAt(0).toUpperCase() + field.slice(1)}:</span>
                        <span className="field-value">{renderFieldValue(product[field])}</span>
                      </div>
                    )
                  ))}
                  <p className="description">{product.description}</p>
                </div>
                <div className="product-actions">
                  {hasActiveSubscription ? (
                    <div className="dropdown">
                      <button className="action-btn generate dropdown-toggle">
                        <FaMagic /> Generate
                      </button>
                      <div className="dropdown-menu">
                        <button onClick={() => handleGenerateClick(product, "text")}>
                          Text
                        </button>
                        <button onClick={() => handleGenerateClick(product, "image")}>
                          Image
                        </button>
                        <button onClick={() => handleGenerateClick(product, "both")}>
                          Both
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button 
                      className="action-btn generate disabled" 
                      disabled
                      title="Subscribe to enable content generation"
                    >
                      <FaMagic /> Generate
                    </button>
                  )}
                  <button 
                    className="action-btn edit"
                    onClick={() => handleOpenModal(product)}
                  >
                    <FaEdit /> Edit
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => handleDelete(product._id)}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {productList.length > 3 && (
            <div className="view-all">
              <button onClick={() => setShowAll(!showAll)}>
                {showAll ? 'View Less' : 'View All'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default ProductManagementSection;

// import React from 'react';

// const ProductManagementSection = ({
//   productList,
//   showAll,
//   setShowAll,
//   handleOpenModal,
//   handleGenerateClick,
//   handleDelete,
//   hasFbToken,
//   handleConnectFacebook,
//   subscriptionInfo,
//   productCategory
// }) => {
//   const categoryConfigs = {
//     Fashion: {
//       title: "Your Fashion Items",
//       emptyMessage: "No fashion items found. Add your first item!",
//       fields: ['brand', 'size', 'color', 'material']
//     },
//     Food: {
//       title: "Your Menu Items",
//       emptyMessage: "No food items found. Add your first item!",
//       fields: ['ingredients', 'dietary']
//     },
//     Electronics: {
//       title: "Your Electronics",
//       emptyMessage: "No electronics found. Add your first product!",
//       fields: ['brand', 'model', 'specs']
//     },
//     Beauty: {
//       title: "Your Beauty Products",
//       emptyMessage: "No beauty products found. Add your first item!",
//       fields: ['brand', 'skinType', 'benefits']
//     },
//     Home: {
//       title: "Your Home Items",
//       emptyMessage: "No home items found. Add your first product!",
//       fields: ['dimensions', 'material']
//     },
//     General: {
//       title: "Your Products",
//       emptyMessage: "No products found. Add your first product!",
//       fields: []
//     }
//   };

//   const config = categoryConfigs[productCategory] || categoryConfigs.General;
//   const displayedProducts = showAll ? productList : productList.slice(0, 3);
//   const hasActiveSubscription = subscriptionInfo && 
//                               new Date(subscriptionInfo.expiry_date) > new Date() && 
//                               subscriptionInfo.posts_used < subscriptionInfo.num_posts;

//   const renderFieldValue = (value) => {
//     if (!value) return '-';
//     if (Array.isArray(value)) return value.join(', ');
//     return value;
//   };

//   return (
//     <section id="products-section" className={`product-management ${productCategory}`}>
//       <div className="section-header">
//         <h2>{config.title}</h2>
//         <div className="header-actions">
//           {!hasFbToken && (
//             <button 
//               className="connect-facebook-btn"
//               onClick={handleConnectFacebook}
//             >
//               Connect Facebook
//             </button>
//           )}
//           <button 
//             className="add-product-btn"
//             onClick={() => handleOpenModal()}
//           >
//             Add Product
//           </button>
//         </div>
//       </div>

//       {productList.length === 0 ? (
//         <div className="empty-state">
//           <p>{config.emptyMessage}</p>
//         </div>
//       ) : (
//         <>
//           <div className="product-grid">
//             {displayedProducts.map((product) => (
//               <div key={product._id} className="product-card">
//                 <div className="product-image">
//                   {product.image && (
//                     <img 
//                       src={`http://localhost:5000/product/image/${product.image}`} 
//                       alt={product.name} 
//                     />
//                   )}
//                 </div>
//                 <div className="product-details">
//                   <h3>{product.name}</h3>
//                   <p className="price">${product.price}</p>
//                   {config.fields.map(field => (
//                     product[field] && (
//                       <div key={field} className="product-field">
//                         <span className="field-label">{field.charAt(0).toUpperCase() + field.slice(1)}:</span>
//                         <span className="field-value">{renderFieldValue(product[field])}</span>
//                       </div>
//                     )
//                   ))}
//                   <p className="description">{product.description}</p>
//                 </div>
//                 <div className="product-actions">
//                   {hasActiveSubscription ? (
//                     <div className="dropdown">
//                       <button className="action-btn generate dropdown-toggle">
//                         Generate
//                       </button>
//                       <div className="dropdown-menu">
//                         <button onClick={() => handleGenerateClick(product, "text")}>
//                           Text
//                         </button>
//                         <button onClick={() => handleGenerateClick(product, "image")}>
//                           Image
//                         </button>
//                         <button onClick={() => handleGenerateClick(product, "both")}>
//                           Both
//                         </button>
//                       </div>
//                     </div>
//                   ) : (
//                     <button 
//                       className="action-btn generate disabled" 
//                       disabled
//                       title="Subscribe to enable content generation"
//                     >
//                       Generate
//                     </button>
//                   )}
//                   <button 
//                     className="action-btn edit"
//                     onClick={() => handleOpenModal(product)}
//                   >
//                     Edit
//                   </button>
//                   <button 
//                     className="action-btn delete"
//                     onClick={() => handleDelete(product._id)}
//                   >
//                     Delete
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {productList.length > 3 && (
//             <div className="view-all">
//               <button onClick={() => setShowAll(!showAll)}>
//                 {showAll ? 'View Less' : 'View All'}
//               </button>
//             </div>
//           )}
//         </>
//       )}
//     </section>
//   );
// };

// export default ProductManagementSection;
