<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <h2>Điền Địa Chỉ Nhận Hàng</h2>
      <form @submit.prevent="submitAddress">
        <p><strong>Tên:</strong> {{ userName }}</p>
        <div class="form-group">
          <label for="address">Địa chỉ:</label>
          <input v-model="address" id="address" required type="text" placeholder="Nhập địa chỉ" />
        </div>
        <div class="form-group">
          <label for="phone">Số điện thoại:</label>
          <input v-model="phone" id="phone" required type="tel" placeholder="Nhập số điện thoại" />
        </div>
        <button type="submit" class="submit-btn">Xác Nhận Địa Chỉ</button>
        <button @click="$emit('close')" class="close-btn">Hủy</button>
      </form>
      <p v-if="error" class="error-message">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useUserStore } from '../stores/userStore';
import { defineEmits } from 'vue';

const emit = defineEmits(['close', 'submit']);

const userStore = useUserStore();
const userName = computed(() => userStore.currentUser?.ten || 'Khách hàng');

const address = ref('');
const phone = ref('');
const error = ref('');

const submitAddress = () => {
  if (!address.value || !phone.value) {
    error.value = 'Vui lòng điền đầy đủ thông tin!';
    return;
  }
  console.log('Địa chỉ nhận hàng:', { name: userName.value, address: address.value, phone: phone.value });
  emit('submit', { name: userName.value, address: address.value, phone: phone.value });
  emit('close');
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  padding: 30px;
  border-radius: 15px;
  max-width: 500px;
  text-align: center;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.form-group {
  margin-bottom: 20px;
  text-align: left;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #0c2b44;
}

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 1rem;
}

.submit-btn {
  background: #0c2b44;
  color: #fff;
  border: none;
  padding: 12px 25px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1.2rem;
  margin-right: 10px;
}

.submit-btn:hover {
  background: #b30404;
}

.close-btn {
  background: #6c757d;
  color: #fff;
  border: none;
  padding: 12px 25px;
  border-radius: 8px;
  cursor: pointer;
}

.close-btn:hover {
  background: #5a6268;
}

.error-message {
  color: #b30404;
  margin-top: 10px;
  text-align: center;
}
</style>