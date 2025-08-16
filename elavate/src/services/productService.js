import api from './api';

export const getProducts = async (email) => {
  const response = await api.get('/product/products', { params: { email } });
  return response.data;
};

export const createProduct = async (productData) => {
  const formData = new FormData();
  Object.keys(productData).forEach(key => {
    if (key !== 'imageFile' && productData[key] !== null) {
      formData.append(key, productData[key]);
    }
  });
  if (productData.imageFile) {
    formData.append('image', productData.imageFile);
  }

  const response = await api.post('/product/products', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const formData = new FormData();
  Object.keys(productData).forEach(key => {
    if (key !== 'imageFile' && productData[key] !== null) {
      formData.append(key, productData[key]);
    }
  });
  if (productData.imageFile) {
    formData.append('image', productData.imageFile);
  }

  const response = await api.put(`/product/products/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const deleteProduct = async (id, email) => {
  const response = await api.delete(`/product/products/${id}`, {
    params: { email }
  });
  return response.data;
};