// TODO (You write this!):
// Sync REST Client to product-service:
// 1. Use axios.get(`${PRODUCT_SERVICE_URL}/api/products/${productId}`)
// 2. Return product details (name, price, stock) or throw error if not found


import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:4002';

export const getProductById = async (productId: string) =>{
    const response = await axios.get(`${PRODUCT_SERVICE_URL}/api/products/${productId}`);

    return response.data.product || response.data.data;
}