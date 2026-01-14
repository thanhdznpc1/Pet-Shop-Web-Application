<template>
  <section class="menu-pet">
    <h2>Menu Thú Cưng</h2>
    <div class="filter-container">
      <label for="price-filter">Sắp xếp theo giá:</label>
      <select id="price-filter" v-model="priceSort" @change="sortProducts">
        <option value="none">Mặc định</option>
        <option value="high-to-low">Giá cao → thấp</option>
        <option value="low-to-high">Giá thấp → cao</option>
      </select>
    </div>
    <div v-if="loading" class="loading">Đang tải sản phẩm...</div>
    <div v-else-if="error" class="error-message">{{ error }}</div>
    <div v-else-if="sortedProducts.length === 0" class="no-products">Không có sản phẩm nào.</div>
    <div v-else class="product-grid">
      <ProductSection v-for="sp in paginatedSortedProducts" :key="sp.id" :product="sp" />
     
    </div>
    <div class="pagination" v-if="sortedProducts.length > 0">
      <button v-if="currentPage > 1" @click="prevPage">&lt;</button>
      <button v-for="page in totalPages" :key="page" @click="goToPage(page)" :class="{ active: currentPage === page }">
        {{ page }}
      </button>
      <button v-if="currentPage < totalPages" @click="nextPage">&gt;</button>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import ProductSection from '../components/ProductSection.vue';
import { useProductsStore } from '../stores/productsAPI';




const store = useProductsStore();
const loading = ref(true);
const error = ref(null);
const priceSort = ref('none');
const currentPage = ref(1);
const itemsPerPage = 4; 

const products = computed(() => store.products);

const sortedProducts = computed(() => {
  const productsCopy = [...products.value];
  console.log('Sorting with priceSort:', priceSort.value, 'Products with gia:', productsCopy.map(p => ({ name: p.tensp, gia: p.gia })));
  if (priceSort.value === 'high-to-low') {
    return productsCopy.sort((a, b) => {
      const giaA = a.gia || 0;
      const giaB = b.gia || 0;
      return giaB - giaA;
    });
  } else if (priceSort.value === 'low-to-high') {
    return productsCopy.sort((a, b) => {
      const giaA = a.gia || 0;
      const giaB = b.gia || 0;
      return giaA - giaB;
    });
  }
  return productsCopy;
});

const paginatedSortedProducts = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  return sortedProducts.value.slice(start, end);
});

const totalPages = computed(() => Math.ceil(sortedProducts.value.length / itemsPerPage));





const prevPage = () => {
  if (currentPage.value > 1) currentPage.value--;
};
const nextPage = () => {
  if (currentPage.value < totalPages.value) currentPage.value++;
};
const goToPage = (page) => {
  currentPage.value = page;
};


const sortProducts = () => {
  console.log('Sort triggered with:', priceSort.value);
  currentPage.value = 1;
};


onMounted(async () => {
  try {
    await store.fetchProducts();
    console.log('Fetched products with gia:', store.products.map(p => p.gia));
  } catch (err) {
    error.value = 'Lỗi tải sản phẩm: ' + err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.menu-pet {
  background: linear-gradient(135deg, #f5f2ed 0%, #ffffff 100%);
  padding: 60px 20px;
  text-align: center;
  min-height: 80vh;
}

.menu-pet h2 {
  font-size: 2.5rem;
  color: #0c2b44;
  margin-bottom: 40px;
  font-family: 'Arial', sans-serif;
  text-transform: uppercase;
  letter-spacing: 2px;
  position: relative;
}

.menu-pet h2::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 4px;
  background: #b30404;
}

.filter-container {
  margin-bottom: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

.filter-container label {
  font-size: 1.1rem;
  color: #0c2b44;
}

.filter-container select {
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  background: #fff;
  cursor: pointer;
}

.loading,
.error-message,
.no-products {
  font-size: 1.2rem;
  color: #333;
  padding: 20px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  max-width: 600px;
  margin: 0 auto;
}

.error-message {
  color: #b30404;
  border: 1px solid #b30404;
}

.no-products {
  color: #666;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.debug-info {
  font-size: 0.9rem;
  color: #666;
  margin-top: 10px;
  white-space: nowrap; 
  overflow-x: auto; 
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

.pagination button {
  padding: 5px 10px;
  background: #0c2b44;
  color: #fff;
  border: none;
  border-radius: 3px;
  cursor: pointer;
}

.pagination button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.pagination button.active {
  background: #d39e63;
  cursor: default;
}

.pagination button:hover:not(:disabled):not(.active) {
  background: #08223a;
}

@media (max-width: 768px) {
  .menu-pet h2 {
    font-size: 2rem;
  }
  .product-grid {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 20px;
  }
  .filter-container {
    flex-direction: column;
    gap: 5px;
  }
}
</style>