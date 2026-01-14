<template>
  <header class="hero">
    <div class="navbar">
      <div class="logo">SV&PET</div>
      <nav>
        <ul>
          <li><router-link to="/">TRANG CHỦ</router-link></li>
          <li><router-link to="/cart">GIỎ HÀNG</router-link></li>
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
    </div>
    <div class="banner">
      <img :src="require('@/assets/image/Banner_1.jpg')" alt=" " />
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useUserStore } from '../stores/userStore';
import { useRouter } from 'vue-router';


const userStore = useUserStore();
const router = useRouter();

const currentUser = computed(() => userStore.currentUser);
const isLoggedIn = computed(() => !!userStore.currentUser);

const logout = () => {
  userStore.logout();
  router.push('/');
};
</script>

<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f9e8d1 0%, #e0f0ff 100%);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.navbar {
  background: linear-gradient(90deg, #0c2b44, #1a4e78);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 60px;
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar .logo {
  font-size: 34px;
  color: #d39e63;
  font-weight: 800;
  letter-spacing: 3px;
  text-transform: uppercase;
  transition: all 0.3s ease;
}

.navbar .logo:hover {
  color: #e76f51;
}

.navbar nav ul {
  list-style: none;
  display: flex;
  margin: 0;
  padding: 0;
}

.navbar nav li {
  margin: 0 25px;
}

.navbar nav a {
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  font-size: 1.2rem;
  padding: 8px 15px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.navbar nav a:hover,
.navbar nav a.router-link-active {
  color: #d39e63;
  background: rgba(255, 255, 255, 0.2);
}

.banner {
  position: relative;
  overflow: hidden;
  height: 350px;
}

.banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(85%);
  transition: transform 0.6s ease;
}

.banner:hover img {
  transform: scale(1.15);
}
</style>