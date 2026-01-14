<template>
  <div class="auth-form">
    <h2>Đăng Ký Tài Khoản</h2>
    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <input v-model="ten" placeholder="Tên tài khoản" required type="text" />
      </div>
      <div class="form-group">
        <input v-model="matkhau" placeholder="Mật khẩu" required type="password" />
      </div>
      <div class="form-group">
        <input v-model="confirmMatkhau" placeholder="Xác nhận mật khẩu" required type="password" />
      </div>
      <div class="form-group">
        <input v-model="email" placeholder="Email" required type="email" />
      </div>
      <button type="submit" class="register-btn">Đăng Ký</button>
      <p v-if="error" class="error-message">{{ error }}</p>
      <p class="login-link">
        Đã có tài khoản? <router-link to="/login">Đăng Nhập</router-link>
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/userStore';

const ten = ref('');
const matkhau = ref('');
const confirmMatkhau = ref('');
const email = ref('');
const error = ref('');
const router = useRouter();
const userStore = useUserStore();

const handleRegister = async () => {
  if (matkhau.value !== confirmMatkhau.value) {
    error.value = 'Mật khẩu xác nhận không khớp';
    return;
  }

  try {
    console.log('Đang fetch /api/users...');
    const response = await fetch('/api/users', { mode: 'cors' });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const users = await response.json();
    console.log('Dữ liệu người dùng:', users);

    if (users.some(u => u.ten === ten.value || u.email === email.value)) {
      error.value = 'Tên tài khoản hoặc email đã tồn tại';
      return;
    }

    const newUser = { ten: ten.value, matkhau: matkhau.value, email: email.value };
    const postResponse = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
      mode: 'cors'
    });

    if (postResponse.ok) {
      const savedUser = await postResponse.json();
      userStore.setCurrentUser(savedUser);
      router.push('/');
    } else {
      error.value = 'Lỗi khi lưu tài khoản';
    }
  } catch (err) {
    console.error('Lỗi fetch:', err);
    error.value = 'Lỗi kết nối, vui lòng thử lại: ' + err.message;
  }
};
</script>

<style scoped>
.auth-form {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.form-group {
  margin-bottom: 15px;
}

input {
  display: block;
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  font-size: 1rem;
}

.register-btn {
  width: 100%;
  padding: 12px;
  background: #0c2b44;
  color: #fff;
  border: none;
  border-radius: 5px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.3s;
}

.register-btn:hover {
  background: #b30404;
}

.error-message {
  color: #b30404;
  font-size: 0.9rem;
  margin-top: 10px;
}

.login-link {
  margin-top: 15px;
  font-size: 0.9rem;
}

.login-link a {
  color: #0c2b44;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>