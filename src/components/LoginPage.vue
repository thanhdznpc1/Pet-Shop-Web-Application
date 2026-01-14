<template>
  <div class="auth-form">
    <h2>Đăng Nhập</h2>
    <form @submit.prevent="handleLogin">
      <div class="form-group">
        <input v-model="ten" placeholder="Tên tài khoản" required type="text" />
      </div>
      <div class="form-group">
        <input v-model="matkhau" placeholder="Mật khẩu" required type="password" />
      </div>
      <button type="submit" class="login-btn">Đăng Nhập</button>
      <p v-if="error" class="error-message">{{ error }}</p>
      <p class="register-link">
        Chưa có tài khoản? <router-link to="/register">Đăng Ký Ngay</router-link>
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
const error = ref('');
const router = useRouter();
const userStore = useUserStore();

const handleLogin = async () => {
  try {
    console.log('Đang fetch /api/users...');
    const response = await fetch('/api/users', { mode: 'cors' });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const users = await response.json();
    console.log('Dữ liệu người dùng:', users);

    const user = users.find(u => u.ten === ten.value && u.matkhau === matkhau.value);
    if (user) {
      userStore.setCurrentUser(user);
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    } else {
      error.value = 'Tên đăng nhập hoặc mật khẩu không đúng';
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

.login-btn {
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

.login-btn:hover {
  background: #b30404;
}

.error-message {
  color: #b30404;
  font-size: 0.9rem;
  margin-top: 10px;
}

.register-link {
  margin-top: 15px;
  font-size: 0.9rem;
}

.register-link a {
  color: #0c2b44;
  text-decoration: none;
}

.register-link a:hover {
  text-decoration: underline;
}
</style>