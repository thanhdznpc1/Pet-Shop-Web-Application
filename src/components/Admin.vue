<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div class="admin-container">
    <h2 class="admin-title">Admin Panel - Quản lý</h2>

    <!-- Tab Navigation -->
    <div class="tab-nav">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="currentTab = tab.id"
        :class="{ active: currentTab === tab.id }"
        class="tab-btn"
      >
        {{ tab.name }}
      </button>
    </div>

    <!-- Product Management Tab -->
    <div v-if="currentTab === 'products'" class="tab-content">
      <div class="product-form">
        <h3>Thêm/Sửa sản phẩm</h3>
        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label for="productId">ID Sản phẩm:</label>
            <input v-model="product.id" type="text" id="productId" required />
          </div>
          <div class="form-group">
            <label for="productName">Tên sản phẩm:</label>
            <input v-model="product.tensp" type="text" id="productName" required />
          </div>
          <div class="form-group">
            <label for="productPrice">Giá (VND):</label>
            <input v-model.number="product.gia" type="number" id="productPrice" required />
          </div>
          <div class="form-group">
            <label for="productCategory">ID Danh mục:</label>
            <input v-model.number="product.category_id" type="number" id="productCategory" required />
          </div>
          <div class="form-group">
            <label for="productImage">Tải ảnh lên:</label>
            <input ref="fileInput" type="file" id="productImage" @change="handleFileChange" accept="image/*" />
            <p v-if="product.hinh">Ảnh hiện tại: {{ product.hinh }}</p>
          </div>
          <button type="submit" class="submit-btn">Lưu sản phẩm</button>
        </form>
      </div>

      <div class="product-list">
        <h3>Danh sách sản phẩm</h3>
        <ul>
          <li v-for="prod in products" :key="prod.id" class="product-item">
            {{ prod.tensp }} (ID: {{ prod.id }}, Giá: {{ prod.gia }} VND, Ảnh: {{ prod.hinh }})
            <button @click="editProduct(prod)" class="edit-btn">Sửa</button>
            <button @click="deleteProduct(prod.id)" class="delete-btn">Xóa</button>
          </li>
        </ul>
        <p v-if="!products.length" class="no-products">Không có sản phẩm nào.</p>
      </div>
    </div>

    <!-- Order Management Tab -->
    <div v-if="currentTab === 'orders'" class="tab-content">
      <div class="order-list">
        <h3>Danh sách đơn hàng</h3>
        <ul>
          <li v-for="order in orders" :key="order.id" class="order-item">
            <div class="order-details">
              <strong>Đơn hàng #{{ order.id }}</strong>
              <p>Người dùng: {{ order.user_id ? `User ID: ${order.user_id}` : 'Guest' }}</p>
              <p>Tổng: {{ order.total }} VND</p>
              <p>Trạng thái: {{ order.tranthai }}</p>
              <p>Ngày: {{ new Date(order.ngayhd).toLocaleString() }}</p>
            </div>
            <div class="order-actions">
              <select v-model="order.tranthai" @change="updateOrderStatus(order.id, order.tranthai)" class="status-select">
                <option value="Đang xử lý">Đang xử lý</option>
                <option value="Đã thanh toán">Đã thanh toán</option>
                <option value="Đang giao">Đang giao</option>
                <option value="Đã giao">Đã giao</option>
                <option value="Đã hủy">Đã hủy</option>
              </select>
              <button @click="deleteOrder(order.id)" class="delete-btn">Xóa</button>
            </div>
          </li>
        </ul>
        <p v-if="!orders.length" class="no-orders">Không có đơn hàng nào.</p>
      </div>
    </div>

    <!-- Review Management Tab -->
    <div v-if="currentTab === 'reviews'" class="tab-content">
      <div class="review-list">
        <h3>Danh sách đánh giá</h3>
        <ul>
          <li v-for="review in reviews" :key="review.id" class="review-item">
            <div class="review-details">
              <strong>Đánh giá #{{ review.id }}</strong>
              <p>Sản phẩm ID: {{ review.product_id }}</p>
              <p>User ID: {{ review.user_id }}</p>
              <p>Rating: {{ review.rating }} / 5</p>
              <p>Nhận xét: {{ review.comment }}</p>
              <p>Ngày: {{ new Date(review.createdAt).toLocaleString() }}</p>
            </div>
            <div class="review-actions">
              <button @click="deleteReview(review.id)" class="delete-btn">Xóa</button>
            </div>
          </li>
        </ul>
        <p v-if="!reviews.length" class="no-reviews">Không có đánh giá nào.</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import axios from 'axios';

export default {
  name: 'AdminPanel',
  setup() {
    const products = ref([]);
    const product = ref({
      id: '',
      tensp: '',
      gia: 0,
      category_id: 0,
      hinh: ''
    });
    const fileInput = ref(null);
    const orders = ref([]);
    const reviews = ref([]);
    const currentTab = ref('products');
    const tabs = [
      { id: 'products', name: 'Quản lý sản phẩm' },
      { id: 'orders', name: 'Quản lý đơn hàng' },
      { id: 'reviews', name: 'Quản lý đánh giá' }
    ];

    onMounted(async () => {
      await fetchProducts();
      await fetchOrders();
      await fetchReviews();
    });

    const fetchProducts = async () => {
      try {
        const response = await axios.get('http://localhost:3000/products');
        products.value = response.data;
        console.log('Fetched products:', products.value);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    const fetchOrders = async () => {
      try {
        const response = await axios.get('http://localhost:3000/orders');
        orders.value = response.data;
        console.log('Fetched orders:', orders.value);
      } catch (error) {
        console.error('Error fetching orders:', error);
      }
    };

    const fetchReviews = async () => {
      try {
        const response = await axios.get('http://localhost:3000/reviews');
        reviews.value = response.data;
        console.log('Fetched reviews:', reviews.value);
      } catch (error) {
        console.error('Error fetching reviews:', error);
      }
    };

    const handleFileChange = (event) => {
      const file = event.target.files[0];
      if (file) {
        product.value.hinh = file.name;
        const reader = new FileReader();
        reader.onload = () => {
          console.log('File loaded:', file.name);
        };
        reader.readAsDataURL(file);
      }
    };

    const handleSubmit = async () => {
      try {
        const existingProductIndex = products.value.findIndex(p => p.id === product.value.id);
        if (existingProductIndex > -1) {
          await axios.put(`http://localhost:3000/products/${product.value.id}`, product.value);
          products.value[existingProductIndex] = { ...product.value };
        } else {
          await axios.post('http://localhost:3000/products', product.value);
          products.value.push({ ...product.value });
        }
        product.value = { id: '', tensp: '', gia: 0, category_id: 0, hinh: '' };
        fileInput.value.value = '';
        console.log('Product saved:', product.value);
      } catch (error) {
        console.error('Error saving product:', error);
      }
    };

    const editProduct = (prod) => {
      product.value = { ...prod };
    };

    const deleteProduct = async (id) => {
      try {
        await axios.delete(`http://localhost:3000/products/${id}`);
        products.value = products.value.filter(p => p.id !== id);
        console.log('Product deleted:', id);
      } catch (error) {
        console.error('Error deleting product:', error);
      }
    };

    const updateOrderStatus = async (id, tranthai) => {
      try {
        await axios.patch(`http://localhost:3000/orders/${id}`, { tranthai });
        console.log(`Order ${id} status updated to: ${tranthai}`);
      } catch (error) {
        console.error('Error updating order status:', error);
      }
    };

    const deleteOrder = async (id) => {
      try {
        await axios.delete(`http://localhost:3000/orders/${id}`);
        orders.value = orders.value.filter(o => o.id !== id);
        console.log('Order deleted:', id);
      } catch (error) {
        console.error('Error deleting order:', error);
      }
    };

    const deleteReview = async (id) => {
      try {
        await axios.delete(`http://localhost:3000/reviews/${id}`);
        reviews.value = reviews.value.filter(r => r.id !== id);
        console.log('Review deleted:', id);
      } catch (error) {
        console.error('Error deleting review:', error);
      }
    };

    return {
      products,
      product,
      fileInput,
      orders,
      reviews,
      currentTab,
      tabs,
      handleFileChange,
      handleSubmit,
      editProduct,
      deleteProduct,
      updateOrderStatus,
      deleteOrder,
      deleteReview
    };
  }
};
</script>

<style scoped>
.admin-container {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  font-family: 'Roboto', sans-serif;
}

.admin-title {
  text-align: center;
  color: #FFD700;
  margin-bottom: 20px;
}

.tab-nav {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.tab-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  background-color: #6B4C3A;
  color: #FFFFFF;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.2s ease;
}

.tab-btn.active,
.tab-btn:hover {
  background-color: #8B5E3C;
}

.tab-content {
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.product-form,
.order-list,
.review-list {
  display: block;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.form-group input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}

.form-group input[type="file"] {
  padding: 5px 0;
}

.submit-btn {
  background-color: #28A745;
  color: #fff;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.submit-btn:hover {
  background-color: #218838;
}

.product-item,
.order-item,
.review-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  border-bottom: 1px solid #ddd;
}

.edit-btn,
.delete-btn {
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-left: 10px;
}

.edit-btn {
  background-color: #6B4C3A;
  color: #fff;
}

.edit-btn:hover {
  background-color: #8B5E3C;
}

.delete-btn {
  background-color: #FF4500;
  color: #fff;
}

.delete-btn:hover {
  background-color: #E03A00;
}

.status-select {
  padding: 5px;
  border-radius: 4px;
  border: 1px solid #ddd;
  margin-right: 10px;
}

.no-products,
.no-orders,
.no-reviews {
  color: #777;
  text-align: center;
  padding: 10px;
}

.review-details p {
  margin-bottom: 5px;
}
</style>