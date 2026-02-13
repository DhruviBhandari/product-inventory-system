import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/v1';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const productAPI = {
    getProducts: async (page = 1, limit = 10, searchTerm = '') => {
        try {
            const response = await api.get('/products', {
                params: { page, limit, searchTerm }
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    addProduct: async (productData) => {
        try {
            const response = await api.post('/add-product', productData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    getCategories: async () => {
        try {
            const response = await api.get('/categories');
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },

    deleteProduct: async (productId) => {
        try {
            const response = await api.delete(`/products/${productId}`);
            return response.data;
        } catch (error) {
            throw error.response?.data || error.message;
        }
    },
    
};

export default api;