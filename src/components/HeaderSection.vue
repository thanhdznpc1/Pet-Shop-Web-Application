<template>
  <header class="hero">
    <div class="navbar">
      <div class="logo">SV&PET</div>
      <nav>
        <ul>
          <li><router-link to="/">TRANG CHỦ</router-link></li>
          <li><router-link to="/cart">GIỎ HÀNG</router-link></li>
          <li><router-link to="/menu-pet">MENU</router-link></li>
          <template v-if="!isLoggedIn">
            <li><router-link to="/login">ĐĂNG NHẬP</router-link></li>
            <li><router-link to="/register">ĐĂNG KÝ</router-link></li>
          </template>
          <template v-else>
            <li><a>Xin chào, {{ currentUser.ten }}</a></li>
            <li><a href="#" @click.prevent="logout">ĐĂNG XUẤT</a></li>
          </template>
        </ul>
      </nav>
      <div class="search-container">
        <input v-model="query" placeholder="Tìm kiếm sản phẩm..." @input="debouncedFetchSuggestions" />
        <button @click="fetchSuggestions">Tìm</button>
        <ul v-if="suggestions.length" class="suggestions">
          <li v-for="(suggestion, index) in suggestions" :key="index" @click="selectSuggestion(suggestion)">
            {{ suggestion }}
          </li>
        </ul>
      </div>
    </div>
    <div class="banner" v-if="$route.path === '/'">
      <img :src="require('@/assets/image/Banner_1.jpg')" alt=" " />
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/userStore';
import { useProductsStore } from '../stores/productsAPI';
import _ from 'lodash'; // Cần cài: npm install lodash

const router = useRouter();
const userStore = useUserStore();
const productsStore = useProductsStore();
const query = ref('');
const suggestions = ref([]);
const currentUser = computed(() => userStore.currentUser);
const isLoggedIn = computed(() => !!userStore.currentUser);

// Sử dụng dữ liệu từ store sau khi fetch
const fetchSuggestions = () => {
  if (!query.value.trim() || productsStore.products.length === 0) {
    suggestions.value = [];
    return;
  }
  const keyword = query.value.toLowerCase();
  suggestions.value = productsStore.products
    .filter(product => product.tensp.toLowerCase().includes(keyword))
    .map(product => product.tensp)
    .slice(0, 3); // Giới hạn 3 gợi ý
};

const debouncedFetchSuggestions = _.debounce(fetchSuggestions, 500); // Debounce 500ms

const selectSuggestion = (suggestion) => {
  query.value = suggestion;
  productsStore.filterProducts(suggestion); // Lọc sản phẩm
  suggestions.value = [];
  router.push('/'); // Chuyển về trang chủ để hiển thị kết quả
};

const logout = () => {
  userStore.logout();
  router.push('/');
};

// Sử dụng onMounted để fetch dữ liệu ban đầu
onMounted(async () => {
  console.log('Header mounted');
  await productsStore.fetchProducts(); // Đảm bảo products được tải trước
  await productsStore.fetchCategories();
  await productsStore.fetchSizes();
  await productsStore.fetchToppings();
  await productsStore.fetchOrders();
  await productsStore.fetchOrderDetails();
  await productsStore.fetchOrderDetailToppings();
});

// Theo dõi thay đổi trang để làm mới gợi ý
watch(() => productsStore.currentPage, () => {
  fetchSuggestions();
});

onUnmounted(() => {
  debouncedFetchSuggestions.cancel();
  console.log('Header unmounted');
});
</script>

<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f5f2ed 0%, #e0e7ff 100%);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.navbar {
  background: #0c2b44;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 50px;
  position: relative;
  z-index: 10;
}

.navbar .logo {
  font-size: 32px;
  color: #d39e63;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  transition: color 0.3s;
}

.navbar .logo:hover {
  color: #f4b183;
}

.navbar nav ul {
  list-style: none;
  display: flex;
  margin: 0;
  padding: 0;
}

.navbar nav li {
  margin: 0 20px;
  position: relative;
}

.navbar nav a {
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  font-size: 1.1rem;
  padding: 5px 10px;
  transition: all 0.3s ease;
}

.navbar nav a:hover,
.navbar nav a.router-link-active {
  color: #d39e63;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 5px;
}

.search-container {
  display: flex; /* Sử dụng flexbox để sắp xếp ngang */
  align-items: center; /* Căn giữa theo chiều dọc */
  width: auto; /* Loại bỏ chiều rộng cố định, linh hoạt theo nội dung */
}

.search-container input {
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px 0 0 4px; /* Bo góc trái */
  font-size: 1rem;
  background: #fff;
  color: #333;
  border-right: none; /* Loại viền phải để nối với button */
  flex: 1; /* Cho input chiếm phần lớn không gian */
}

.search-container button {
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-left: none; /* Loại viền trái để nối với input */
  border-radius: 0 4px 4px 0; /* Bo góc phải */
  background: #0c2b44;
  color: #fff;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s ease;
}

.search-container button:hover {
  background: #08223a;
}

.suggestions {
  position: absolute;
  top: 100%; /* Hiển thị dưới input */
  left: 0;
  width: 100%; /* Phủ toàn bộ chiều rộng của input và button */
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 4px;
  max-height: 200px;
  overflow-y: auto;
  z-index: 1001;
}

.suggestions li {
  padding: 8px;
  cursor: pointer;
  color: #333;
}

.suggestions li:hover {
  background: #f0f0f0;
}

.banner {
  position: relative;
  overflow: hidden;
  height: 300px;
}

.banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(90%);
  transition: transform 0.5s ease;
}

.banner:hover img {
  transform: scale(1.1);
}

@keyframes dropDownSmooth {
  from { transform: translateY(-50px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

/* Media query cho responsive */
@media (max-width: 768px) {
  .navbar {
    padding: 10px 20px;
  }
  .navbar .logo {
    font-size: 24px;
  }
  .navbar nav li {
    margin: 0 10px;
  }
  .navbar nav a {
    font-size: 1rem;
    padding: 3px 8px;
  }
  .search-container {
    flex-direction: column; /* Chuyển thành cột trên mobile */
    width: 100%;
  }
  .search-container input {
    width: 100%; /* Chiếm toàn bộ chiều rộng */
    border-radius: 4px; /* Bo tất cả các góc */
    border-right: 1px solid #ccc; /* Khôi phục viền phải */
    margin-bottom: 5px; /* Khoảng cách với button */
  }
  .search-container button {
    width: 100%; /* Chiếm toàn bộ chiều rộng */
    border-radius: 4px; /* Bo tất cả các góc */
    border-left: 1px solid #ccc; /* Khôi phục viền trái */
  }
  .banner {
    height: 200px;
  }
}
</style>