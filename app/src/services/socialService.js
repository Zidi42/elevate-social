import api from './api';

export const getFbLoginUrl = async () => {
  const response = await api.get('/');
  return response.data.login_url;
};

export const handleFbCallback = async (code) => {
  const response = await api.get(`/callback?code=${code}`);
  return response.data;
};

export const fetchSocialAccounts = async () => {
  const response = await api.get('/select_page');
  return response.data;
};

export const postToSocialMedia = async (destinationId, message, imageUrl) => {
  const response = await api.post('/post', {
    destination_id: destinationId,
    message,
    image_url: imageUrl
  });
  return response.data;
};

export const decreasePostCount = async (email) => {
  const response = await api.post('/decrease-post-count', { email });
  return response.data;
};