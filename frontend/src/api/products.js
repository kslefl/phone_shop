import { api } from 'C:/projects/phone_shop/frontend/src/store/authStore'

export const getProducts = () => api.get('/products/')
export const getProduct = (id) => api.get(`/products/${id}/`)
export const createRepair = (data) => api.post('/repair/', data)