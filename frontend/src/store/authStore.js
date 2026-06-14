import { create } from 'zustand'
import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const useAuthStore = create((set) => ({
  user: null,
  loading: false,
  error: null,

  login: async (username, password) => {
    set({ loading: true, error: null })
    try {
      const res = await axios.post('/api/token/', { username, password })
      localStorage.setItem('access', res.data.access)
      localStorage.setItem('refresh', res.data.refresh)
      const profile = await api.get('/profile/')
      set({ user: profile.data, loading: false })
      return true
    } catch {
      set({ error: 'Неверный логин или пароль', loading: false })
      return false
    }
  },

  register: async (data) => {
    set({ loading: true, error: null })
    try {
      await axios.post('/api/register/', data)
      return true
      } catch (e) {
        const data = e.response?.data
        let msg = 'Ошибка регистрации'
        if (data?.username) msg = data.username[0]
        else if (data?.password) msg = 'Пароль должен быть не менее 6 символов'
        else if (data?.email) msg = data.email[0]
        else if (data?.phone) msg = data.phone[0]
        set({ error: msg, loading: false })
        return false
      }
  },


  fetchProfile: async () => {
    const token = localStorage.getItem('access')
    if (!token) return
    try {
      const res = await api.get('/profile/')
      set({ user: res.data })
    } catch {
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')
    }
  },

  logout: () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    set({ user: null })
  },
}))

export { api }