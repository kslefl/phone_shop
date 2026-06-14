import { create } from 'zustand'

export const useCartStore = create((set, get) => ({
  items: [],

  addItem: (product) => {
    set(state => {
      const exists = state.items.find(i => i.id === product.id)
      if (exists) {
        return { items: state.items.map(i =>
          i.id === product.id ? {...i, qty: i.qty + 1} : i
        )}
      }
      return { items: [...state.items, {...product, qty: 1}] }
    })
  },

  removeItem: (id) => {
    set(state => ({ items: state.items.filter(i => i.id !== id) }))
  },

  updateQty: (id, qty) => {
    if (qty < 1) return
    set(state => ({ items: state.items.map(i =>
      i.id === id ? {...i, qty} : i
    )}))
  },

  clear: () => set({ items: [] }),

  total: () => get().items.reduce((sum, i) =>
    sum + Number(i.sale_price) * i.qty, 0
  ),

  count: () => get().items.reduce((sum, i) => sum + i.qty, 0),
}))