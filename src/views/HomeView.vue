<template>
  <section class="products">
    <h2>Thú Cưng Nổi Bật</h2>
    <div v-if="loading" class="loading">Đang tải sản phẩm...</div>
    <div v-else-if="error" class="error-message">{{ error }}</div>
    <div v-else-if="store.paginatedProducts.length === 0" class="no-products">Không có sản phẩm nào.</div>
    <div v-else class="product-grid">
      <ProductSection v-for="sp in store.paginatedProducts" :key="sp.id" :product="sp" />
    </div>
    <div class="pagination" v-if="store.products.length > 0">
      <button v-if="store.currentPage > 1" @click="store.prevPage">&lt;</button>
      <button v-for="page in store.totalPages" :key="page" @click="store.goToPage(page)" :class="{ active: store.currentPage === page }">
        {{ page }}
      </button>
      <button v-if="store.currentPage < store.totalPages" @click="store.nextPage">&gt;</button>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from "vue";
import ProductSection from "../components/ProductSection.vue";
import { useProductsStore } from '../stores/productsAPI'; 

const store = useProductsStore();
const loading = ref(true);
const error = ref(null);

onMounted(async () => {
  try {
    await store.fetchProducts();
  } catch (err) {
    error.value = 'Lỗi tải sản phẩm: ' + err.message;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.products {
  background: linear-gradient(135deg, #f5f2ed 0%, #ffffff 100%);
  padding: 60px 20px;
  text-align: center;
  min-height: 80vh;
}

.products h2 {
  font-size: 2.5rem;
  color: #0c2b44;
  margin-bottom: 40px;
  font-family: 'Arial', sans-serif;
  text-transform: uppercase;
  letter-spacing: 2px;
  position: relative;
}

.products h2::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 50px;
  height: 4px;
  background: #b30404;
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

.pagination {
  margin-top: 20px;
  text-align: center;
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
  .products h2 {
    font-size: 2rem;
  }
  .product-grid {
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 20px;
  }
}
</style>