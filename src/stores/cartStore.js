import { defineStore } from 'pinia';

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [] 
  }),
  actions: {
    addItemToCart(item) {
      const existingItem = this.items.find(i => i.id === item.id);
      if (existingItem) {
        existingItem.quantity = (existingItem.quantity || 1) + 1; 
      } else {
        this.items.push({ ...item, quantity: 1 }); 
      }
    },
    removeItem(id) {
      this.items = this.items.filter(item => item.id !== id);
    },
    clearCart() {
      this.items = []; 
    }
  },
  persist: {
    storage: localStorage, 
  }
});