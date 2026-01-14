<template>
  <div class="product" v-if="product && product.hinh">
    <img :src="imageSrc" :alt="product.tensp" @error="handleImageError" />
    <h3>{{ product.tensp }}</h3>
    <p>Giá: {{ product.gia.toLocaleString('vi-VN') }} đ</p>
    <router-link :to="`/products/${product.id}`" class="detail-btn">Xem Chi Tiết</router-link>
  </div>
  <div v-else class="product product--empty">
    <span>Sản phẩm không hợp lệ</span>
  </div>
</template>

<script setup>
import { defineProps, computed } from 'vue';

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
});

const imageSrc = computed(() => {
  if (!props.product.hinh) return '/assets/image/placeholder.png';
  try {
    return require(`@/assets/image/${props.product.hinh}`);
  } catch (error) {
    console.error('Image require error:', error);
    return '/assets/image/placeholder.png';
  }
});

const handleImageError = (event) => {
  console.error('Image load error for:', event.target.alt);
  event.target.src = '/assets/image/placeholder.png';
};

</script>

<style scoped>
.product {
  background: #f5f2ed;
  padding: 20px;
  width: 220px;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  text-align: center;
}
.product:hover {
  transform: translateY(-10px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
}
.product img {
  width: 100%;
  height: auto;
  object-fit: cover;
}
.product h3 {
  margin-top: 15px;
  font-size: 18px;
  color: #333;
}
.product p {
  font-size: 16px;
  color: #b30404;
}
.detail-btn {
  display: block;
  margin-top: 10px;
  padding: 8px 12px;
  background-color: #0c2b44;
  color: white;
  text-decoration: none;
  border-radius: 20px;
  transition: background 0.3s;
}
.detail-btn:hover {
  background-color: #b30404;
}
.buy-btn {
  margin-top: 10px;
  padding: 8px 12px;
  background-color: #28a745;
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  transition: background 0.3s;
}
.buy-btn:hover {
  background-color: #218838;
}
.product::after {
  content: ""; 
}
</style>