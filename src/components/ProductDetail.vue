<template>
  <div class="product-detail" v-if="productDetail">
    <div class="detail-content">
      <div class="image-box">
        <img :src="imageSrc" :alt="productDetail.tensp" @error="handleImageError" />
      </div>
      <div class="info-box">
        <h1 class="product-title">{{ productDetail.tensp }}</h1>
        <p class="price">Tổng giá: {{ totalPrice }} đ</p>
        <div class="size-select">
          <label>Chọn size:</label>
          <div class="size-btn-group">
            <button
              v-for="size in sizes"
              :key="size.id"
              type="button"
              class="size-btn"
              :class="{ active: selectedSize && selectedSize.id === size.id }"
              @click="selectedSize = size"
            >
              {{ size.tensize }} ({{ size.price }} đ)
            </button>
          </div>
        </div>
        <div class="topping-select">
          <label>Chọn phụ kiện kèm theo:</label>
          <div class="topping-list">
            <label class="topping-item" v-for="topping in toppings" :key="topping.id">
              <input type="checkbox" :value="topping" v-model="selectedToppings" />
              {{ topping.tentopping }} ({{ topping.price }} đ)
            </label>
          </div>
        </div>
        <div class="quantity-select">
          <label>Số lượng:</label>
          <div class="quantity-controls">
            <button @click="decreaseQuantity">-</button>
            <span>{{ quantity }}</span>
            <button @click="increaseQuantity">+</button>
          </div>
        </div>
        <button class="add-cart-btn" @click="addToCart">Thêm vào giỏ hàng</button>
        <router-link to="/" class="back-btn">Quay lại</router-link>
      </div>
    </div>
  </div>
  <div v-else-if="loading">Đang tải...</div>
  <div v-else>
    <p>Sản phẩm không hợp lệ.</p>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useProductsStore } from '../stores/productsAPI';
import { useCartStore } from '../stores/cartStore';

const route = useRoute();
const productsStore = useProductsStore();
const cartStore = useCartStore();

const productDetail = computed(() => productsStore.productDetail);
const sizes = computed(() => productsStore.sizes);
const toppings = computed(() => productsStore.toppings);
const loading = ref(true);

const selectedSize = ref(null);
const selectedToppings = ref([]);
const quantity = ref(1);

onMounted(async () => {
  const id = Number(route.params.id);
  console.log('Fetching product ID:', id);
  try {
    await Promise.all([
      productsStore.fetchProductDetail(id),
      productsStore.fetchSizes(),
      productsStore.fetchToppings()
    ]);
    if (sizes.value.length) {
      selectedSize.value = sizes.value[0];
    }
  } catch (err) {
    console.error('Error in onMounted:', err);
  } finally {
    loading.value = false;
  }
});

const imageSrc = computed(() => {
  if (!productDetail.value || !productDetail.value.hinh) return '/assets/image/placeholder.png';
  try {
    return require(`@/assets/image/${productDetail.value.hinh}`);
  } catch (error) {
    console.error('Image require error:', error);
    return '/assets/image/placeholder.png';
  }
});

const handleImageError = (event) => {
  console.error('Image load error for:', event.target.alt);
  event.target.src = '/assets/image/placeholder.png';
};

const unitPrice = computed(() => {
  if (!productDetail.value) return 0;
  let price = productDetail.value.gia || 0;
  if (selectedSize.value) price += selectedSize.value.price || 0;
  selectedToppings.value.forEach(topping => price += topping.price || 0);
  return price;
});

const totalPrice = computed(() => {
  return (unitPrice.value * quantity.value).toLocaleString('vi-VN');
});

const decreaseQuantity = () => {
  if (quantity.value > 1) quantity.value--;
};

const increaseQuantity = () => {
  quantity.value++;
};

const addToCart = () => {
  if (!productDetail.value) return;
  const cartItem = {
    id: productDetail.value.id,
    tensp: productDetail.value.tensp,
    hinh: productDetail.value.hinh,
    gia: productDetail.value.gia,
    selectedSize: selectedSize.value ? { tensize: selectedSize.value.tensize, price: selectedSize.value.price } : null,
    selectedToppings: selectedToppings.value.map(t => ({ tentopping: t.tentopping, price: t.price })),
    quantity: quantity.value,
    total: unitPrice.value * quantity.value
  };
  console.log('Adding to cart:', cartItem);  
  cartStore.addItemToCart(cartItem);  
  alert('Đã thêm vào giỏ hàng!');
};
</script>

<style scoped>
.product-detail {
  width: 100%;
  max-width: 900px;
  margin: 40px auto;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.10);
  padding: 40px 32px;
}

.detail-content {
  display: flex;
  gap: 40px;
  align-items: flex-start;
}

.image-box {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-box img {
  width: 320px;
  height: 520px;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.info-box {
  flex: 2;
  text-align: left;
}

.product-title {
  font-size: 2.2rem;
  color: #0c2b44;
  margin-bottom: 18px;
}

.price {
  font-size: 1.3rem;
  color: #b30404;
  margin-bottom: 18px;
}

.size-select, .topping-select, .quantity-select {
  margin-bottom: 22px;
}

.size-btn-group {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.size-btn {
  padding: 8px 18px;
  border: 1px solid #b30404;
  background: #fff;
  color: #b30404;
  border-radius: 20px;
  cursor: pointer;
  font-size: 1rem;
  transition: background 0.2s, color 0.2s;
}

.size-btn.active, .size-btn:hover {
  background: #b30404;
  color: #fff;
}

.topping-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 24px;
  margin-top: 8px;
}

.topping-item {
  font-size: 1rem;
  color: #333;
  display: flex;
  align-items: center;
  gap: 6px;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
}

.quantity-controls button {
  padding: 8px 12px;
  background: #f0f0f0;
  border: 1px solid #ccc;
  cursor: pointer;
  font-size: 1rem;
}

.quantity-controls span {
  font-size: 1.2rem;
  min-width: 30px;
  text-align: center;
}

.add-cart-btn {
  margin-top: 28px;
  padding: 12px 32px;
  background: #0c2b44;
  color: #fff;
  border: none;
  border-radius: 24px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.2s;
}

.add-cart-btn:hover {
  background: #b30404;
}

.back-btn {
  display: inline-block;
  margin-left: 20px;
  padding: 12px 32px;
  background: #ccc;
  color: #333;
  text-decoration: none;
  border-radius: 24px;
  font-size: 1.1rem;
  transition: background 0.2s;
}

.back-btn:hover {
  background: #aaa;
}
</style>