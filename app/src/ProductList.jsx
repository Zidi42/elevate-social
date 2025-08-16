import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import './ProductList.css';

const ProductList = () => {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  const products = [
    { id: 1, name: 'Pizza', description: '13 inches Pizza', image: pizza },
    { id: 2, name: 'Bottle', description: 'Water Bottle', image: bottle },
    { id: 3, name: 'Beefburger', description: 'Delicious Beef Burger', image: beefburger },
  ];

  const handleShow = () => {
    setShow(!show);
  };

  return (
    <section id="marketers-section" className="marketers-section">
      <h2>Real Marketers, Surreal Results</h2>
      <p className="subtitle">
        Thrive alongside other members of the 100K+ strong Elevate Social
        community as you journey toward success.
      </p>

      <div className="product-list-cards">
        {products.slice(0, show ? products.length : 2).map((product) => (
          <div key={product.id} className="product-card">
            <img src={product.image} alt={product.name} className="w-32 h-32 object-cover rounded-md" />
            <div className="text-center">
              <h2 className="text-lg font-semibold text-gray-800">{product.name}</h2>
              <p className="text-gray-600">{product.description}</p>
            </div>
          </div>
        ))}
      </div>

      <button className="btn btn-info my-3" onClick={handleShow}>
        {show ? 'Show Less' : 'Show More'}
      </button>
    </section>
  );
};

export default ProductList;
