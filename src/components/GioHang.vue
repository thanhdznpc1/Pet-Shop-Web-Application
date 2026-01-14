<template>
  <div class="gio-hang">
    <h2>Giỏ Hàng Của Bạn</h2>
    <div class="cart-content">
      <ul v-if="cart.items.length" class="cart-items">
        <li v-for="item in cart.items" :key="item.id">
          <img :src="itemImageSrc(item.hinh)" :alt="item.tensp" style="width: 100px; height: 100px;" @error="handleImageError" />
          {{ item.tensp }} - Size: {{ item.selectedSize ? item.selectedSize.tensize : 'Không chọn' }} - Toppings: {{ item.selectedToppings.length > 0 ? item.selectedToppings.map(t => t.tentopping).join(', ') : 'Không chọn' }} - Tổng: {{ item.total.toLocaleString('vi-VN') }} đ
          <button @click="cart.removeItem(item.id)">Xóa</button>
        </li>
      </ul>
      <p v-else class="cart-empty">Giỏ hàng đang trống. Vui lòng thêm sản phẩm!</p>
    </div>
    <p class="cart-total">Tổng tiền giỏ hàng: {{ totalCartPrice }} đ</p>
    <div class="payment-section">
      <div class="accordion" @click="isOpen = !isOpen">
        <h3 class="accordion-title">Phương thức thanh toán <span>{{ isOpen ? '▼' : '▶' }}</span></h3>
      </div>
      <div class="accordion-content" :class="{ 'open': isOpen }">
        <button @click="handlePayment('cash')" class="payment-btn cash-btn">Thanh toán bằng Tiền mặt</button>
        <button @click="handlePayment('qr')" class="payment-btn">Thanh toán bằng QR</button>
      </div>
    </div>
    <AddressForm 
      v-if="showAddressForm" 
      @close="showAddressForm = false" 
      @submit="handleAddressSubmit" 
      :isCashPayment="paymentMethod === 'cash'" 
    />
    <div v-if="showQR && paymentMethod === 'qr'" class="qr-code">
      <img :src="qrImageSrc" alt="QR Code" style="width: 300px; height: 300px; border: 2px solid #ccc; border-radius: 10px;" @error="handleQRImageError" />
      <p>Quét mã QR để thanh toán {{ totalCartPrice }} đ (Nhập thủ công số tiền)</p>
      <p>Thông tin: Thanh toán - {{ userName }}</p>
      <button @click="confirmPayment" class="confirm-btn" :disabled="confirming">Xác nhận thanh toán</button>
    </div>
     
    <div class="order-history" v-if="userOrders.length > 0">
      <h3>Lịch Sử Đơn Hàng</h3>
      <ul class="order-list">
        <li v-for="order in userOrders" :key="order.id" class="order-item">
          <p><strong>Đơn hàng #{{ order.id }}</strong> - Ngày: {{ formatDate(order.ngayhd) }} - Trạng thái: {{ order.tranthai }}</p>
          <ul class="order-details">
            <li v-for="detail in order.orderDetails" :key="detail.id">
              {{ detail.product.tensp }} - Size: {{ detail.size ? detail.size.tensize : 'Không chọn' }} - Số lượng: {{ detail.soluongmua }} - Toppings: {{ detail.toppings.map(t => t.tentopping).join(', ') || 'Không chọn' }} - Tổng: {{ detail.price.toLocaleString('vi-VN') }} đ
            </li>
          </ul>
          <p><strong>Tổng tiền: {{ order.total.toLocaleString('vi-VN') }} đ</strong></p>
        </li>
      </ul>
    </div>
    <p v-else class="no-orders">Không có lịch sử đơn hàng.</p>
  </div>
</template>

<script setup>
import { useCartStore } from '../stores/cartStore';
import { computed, ref } from 'vue';
import { useUserStore } from '../stores/userStore';
import { useRouter } from 'vue-router';
import { useProductsStore } from '../stores/productsAPI';  
import AddressForm from '../views/AddressForm.vue';

const cart = useCartStore();
const userStore = useUserStore();
const router = useRouter();
const productsStore = useProductsStore();
const showQR = ref(false);
const showAddressForm = ref(false);
const confirming = ref(false);
const paymentMethod = ref('qr');  
const isOpen = ref(false);  

const totalCartPrice = computed(() => {
  return cart.items.reduce((sum, item) => sum + (item.total || 0), 0).toLocaleString('vi-VN');
});

const itemImageSrc = (hinh) => {
  try {
    return require(`@/assets/image/${hinh}`);
  } catch (error) {
    console.error('Image require error:', error);
    return '/default-placeholder.png';  
  }
};

const handleImageError = (event) => {
  console.error('Image load error for:', event.target.alt);
  event.target.src = '/default-placeholder.png';  
};

const qrImageSrc = computed(() => {
  try {
    return require('@/assets/image/MB-0961957584-compact.png');
  } catch (error) {
    console.error('QR image require error:', error);
    return '/default-placeholder.png';  
  }
});

const handleQRImageError = (event) => {
  console.error('QR image load error:', event.target.alt);
  event.target.src = '/default-placeholder.png';  
};

const handlePayment = async (method) => {
  if (!cart.items.length) {
    alert('Giỏ hàng trống!');
    return;
  }
  if (!userStore.currentUser) {
    showAddressForm.value = false;
    router.push('/login?redirect=/cart');
    return;
  }
  paymentMethod.value = method;
  showAddressForm.value = true;
};

const handleAddressSubmit = (addressData) => {
  console.log('Địa chỉ nhận hàng:', addressData);
  showAddressForm.value = false;
  if (paymentMethod.value === 'qr') {
    showQR.value = true;
  } else if (paymentMethod.value === 'cash') {
    confirmCashPayment(addressData);
  }
};

const confirmCashPayment = async (addressData) => {
  if (confirming.value) return;
  confirming.value = true;
  try {
    const rawTotal = cart.items.reduce((sum, item) => sum + (item.total || 0), 0);
    const orderData = {
      ...addressData,
      paymentMethod: 'cash',
      tranthai: 'Đang xử lý',  
      name: addressData.name || userStore.currentUser.ten,
      email: addressData.email,
      phone: addressData.phone,
      total: rawTotal
    };
    console.log('Sending order data (Cash):', orderData);  
    const savedOrder = await productsStore.saveOrder(cart.items, userStore.currentUser.id, rawTotal, orderData);
    console.log('Received order data:', savedOrder);  
    cart.clearCart();  
    alert('Đơn hàng đã được lưu. Trạng thái: Đang xử lý. Vui lòng chuẩn bị tiền mặt khi giao hàng!');
  } catch (error) {
    console.error('Error confirming cash payment:', error);
    alert('Thanh toán thất bại. Vui lòng thử lại.');
  } finally {
    confirming.value = false;
  }
};

const confirmPayment = async () => {
  if (confirming.value || !showQR.value) return;
  confirming.value = true;
  try {
    const rawTotal = cart.items.reduce((sum, item) => sum + (item.total || 0), 0);
    const orderData = {
      paymentMethod: 'qr',
      total: rawTotal
    };
    console.log('Sending order data (QR):', orderData);  
    const savedOrder = await productsStore.saveOrder(cart.items, userStore.currentUser.id, rawTotal, orderData);
    console.log('Received order data:', savedOrder);  
    cart.clearCart();  
    showQR.value = false;
    alert('Thanh toán thành công! Đơn hàng đã được lưu.');
  } catch (error) {
    console.error('Error confirming payment:', error);
    alert('Thanh toán thất bại. Vui lòng thử lại.');
  } finally {
    confirming.value = false;
  }
};

const userOrders = computed(() => {
  if (!userStore.currentUser) return [];
  const userId = userStore.currentUser.id;
  const orders = productsStore.orders || [];
  const orderDetails = productsStore.order_details || [];
  const sizes = productsStore.sizes || [];
  const toppings = productsStore.toppings || [];

  return orders
    .filter(order => order.user_id === userId)
    .map(order => ({
      ...order,
      orderDetails: orderDetails
        .filter(detail => detail.order_id === order.id)
        .map(detail => {
          const product = productsStore.products.find(p => p.id === detail.product_id);
          const size = sizes.find(s => s.id === detail.size_id);
          const toppingIds = productsStore.order_detail_toppings
            .filter(t => t.order_detail_id === detail.id)
            .map(t => t.topping_id);
          const toppingsList = toppings.filter(t => toppingIds.includes(t.id));
          return {
            ...detail,
            product,
            size,
            toppings: toppingsList
          };
        })
    }));
});

const userName = computed(() => userStore.currentUser?.ten || 'Khách hàng');
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('vi-VN');
};
</script>

<style scoped>
.gio-hang {
  max-width: 800px;
  margin: 80px auto;
  padding: 40px;
  background: #fff;
  border-radius: 20px;
  border: 2px solid #ddd;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  min-height: 60vh;
}

.cart-content {
  min-height: 300px;
}

.cart-items {
  list-style: none;
  padding: 0;
}

.cart-items li {
  display: flex;
  align-items: center;
  gap: 25px;
  margin-bottom: 30px;
  border-bottom: 2px solid #ddd;
  padding-bottom: 25px;
  font-size: 1.2rem;
}

.cart-empty {
  font-size: 1.5rem;
  color: #666;
  text-align: center;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 10px;
  margin: 20px 0;
}

button {
  background: #b30404;
  color: #fff;
  border: none;
  padding: 8px 15px;
  cursor: pointer;
  font-size: 1.1rem;
  border-radius: 8px;
}

.payment-btn {
  background: #0c2b44;
  color: #fff;
  border: none;
  padding: 10px 20px;
  cursor: pointer;
  border-radius: 5px;
  font-size: 1rem;
  transition: background 0.3s;
}

.payment-btn.cash-btn {
  background: #28a745;
}

.payment-btn:hover {
  background: #08223a;
}

.payment-btn.cash-btn:hover {
  background: #218838;
}

.qr-code {
  margin-top: 20px;
  text-align: center;
  padding: 20px;
  background: #f9f9f9;
  border-radius: 10px;
}

.qr-code img {
  display: block;
  margin: 0 auto;
  width: 300px;
  height: 300px;
  border: 2px solid #ccc;
  border-radius: 10px;
}

.confirm-btn {
  background: #28a745;
  color: #fff;
  border: none;
  padding: 8px 15px;
  cursor: pointer;
  margin-top: 10px;
  border-radius: 5px;
}

.confirm-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.confirm-btn:hover:not(:disabled) {
  background: #218838;
}

.order-history {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #ccc;
}

.order-list {
  list-style: none;
  padding: 0;
}

.order-item {
  margin-bottom: 20px;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 5px;
}

.order-details {
  list-style: none;
  padding-left: 20px;
}

.order-details li {
  margin-bottom: 10px;
}

.no-orders {
  margin-top: 20px;
  color: #666;
  text-align: center;
}

.cart-total {
  font-size: 1.5rem;
  font-weight: 700;
  color: #0c2b44;
  margin-top: 20px;
  text-align: right;
}

.payment-section {
  margin-top: 20px;
  padding: 0;  
}

.accordion {
  background: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 10px;
  cursor: pointer;
  padding: 15px;
  margin-bottom: 5px;
  transition: background 0.3s;
}

.accordion:hover {
  background: #f0f0f0;
}

.accordion-title {
  font-size: 1.3rem;
  color: #0c2b44;
  margin: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.accordion-content {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease-out;
}

.accordion-content.open {
  max-height: 300px;  
  padding: 15px;
}

.accordion-content button {
  width: 100%;
  margin-bottom: 10px;
}
</style>