import { defineStore } from 'pinia';
import axios from 'axios';

export const useProductsStore = defineStore('products', {
  state: () => ({
    products: [],
    productDetail: null,
    sizes: [],
    toppings: [],
    categories: [], 
    orders: [],
    order_details: [],
    order_detail_toppings: [],
    loading: false,
    error: null,
    currentPage: 1,
    itemsPerPage: 4
  }),
  getters: {
    paginatedProducts: (state) => {
      const start = (state.currentPage - 1) * state.itemsPerPage;
      const end = start + state.itemsPerPage;
      return state.products.slice(start, end);
    },
    totalPages: (state) => Math.ceil(state.products.length / state.itemsPerPage)
  },
  actions: {
    async fetchProducts() {
      this.loading = true;
      try {
        const response = await axios.get('http://localhost:3000/products');
        this.products = response.data;
        this.error = null;
        console.log('Fetched products:', this.products); 
      } catch (error) {
        this.error = error;
        console.error('Error fetching products:', error);
      } finally {
        this.loading = false;
      }
    },
    async fetchProductDetail(id) {
      this.loading = true;
      try {
        const response = await axios.get(`http://localhost:3000/products/${id}`);
        this.productDetail = response.data;
        this.error = null;
        console.log('Fetched product detail:', this.productDetail); 
      } catch (error) {
        this.error = error;
        console.error('Error fetching product detail:', error);
      } finally {
        this.loading = false;
      }
    },
    async fetchSizes() {
      try {
        const response = await axios.get('http://localhost:3000/sizes');
        this.sizes = response.data;
        console.log('Fetched sizes:', this.sizes); 
      } catch (error) {
        console.error('Error fetching sizes:', error);
      }
    },
    async fetchToppings() {
      try {
        const response = await axios.get('http://localhost:3000/toppings');
        this.toppings = response.data;
        console.log('Fetched toppings:', this.toppings); 
      } catch (error) {
        console.error('Error fetching toppings:', error);
      }
    },
    async fetchCategories() {
      try {
        const response = await axios.get('http://localhost:3000/categories');
        this.categories = response.data;
        console.log('Fetched categories:', this.categories); 
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    },
    async fetchOrders() {
      try {
        const response = await axios.get('http://localhost:3000/orders');
        this.orders = response.data;
        console.log('Fetched orders:', this.orders); 
      } catch (error) {
        console.error('Error fetching orders:', error);
      }
    },
    async fetchOrderDetails() {
      try {
        const response = await axios.get('http://localhost:3000/order_details');
        this.order_details = response.data;
        console.log('Fetched order details:', this.order_details); 
      } catch (error) {
        console.error('Error fetching order details:', error);
      }
    },
    async fetchOrderDetailToppings() {
      try {
        const response = await axios.get('http://localhost:3000/order_detail_toppings');
        this.order_detail_toppings = response.data;
        console.log('Fetched order detail toppings:', this.order_detail_toppings); 
      } catch (error) {
        console.error('Error fetching order detail toppings:', error);
      }
    },
    async saveOrder(cartItems, userId, total) {
      this.loading = true;
      try {
        const order = {
          user_id: userId,
          total: total,
          tranthai: "Đang xử lý",
          ngayhd: new Date().toISOString()
        };
        const response = await axios.post('http://localhost:3000/orders', order);
        const orderId = response.data.id;

        const orderDetails = cartItems.map((item) => ({
          order_id: orderId,
          product_id: item.id,
          size_id: item.selectedSize?.id || null,
          soluongmua: 1,  
          price: item.total
        }));

        await axios.post('http://localhost:3000/order_details', orderDetails);

        const orderDetailToppings = cartItems
          .flatMap(item => item.selectedToppings.map(topping => ({
            order_detail_id: orderDetails.find(d => d.product_id === item.id).id,  
            topping_id: topping.id
          })));
        await axios.post('http://localhost:3000/order_detail_toppings', orderDetailToppings);

        await this.fetchOrders();
        await this.fetchOrderDetails();
        await this.fetchOrderDetailToppings();
        console.log('Order saved successfully:', response.data);
      } catch (error) {
        this.error = error;
        console.error('Error saving order:', error);
      } finally {
        this.loading = false;
      }
    },
    filterProducts(query) {
      if (!query) {
        this.fetchProducts();  
        return;
      }
      this.products = this.products.filter(product =>
        product.tensp.toLowerCase().includes(query.toLowerCase())
      );
      this.currentPage = 1;  
    },
    nextPage() {
      if (this.currentPage < this.totalPages) this.currentPage++;
    },
    prevPage() {
      if (this.currentPage > 1) this.currentPage--;
    },
    goToPage(page) {
      if (page >= 1 && page <= this.totalPages) this.currentPage = page;
    }
  },
  persist: true
});