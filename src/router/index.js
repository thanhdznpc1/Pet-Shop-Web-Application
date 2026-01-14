import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import CartView from '../views/CartView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import ProductDetail from '../components/ProductDetail.vue';
import MenuPet from '../components/MenuPet.vue';
import Admin from '../components/Admin.vue';
import { useUserStore } from '../stores/userStore';

const routes = [
  { path: '/', component: HomeView },
  { path: '/cart', component: CartView },
  { path: '/products/:id', name: 'ProductDetail', component: ProductDetail },
  { 
    path: '/login', 
    component: LoginView,
    beforeEnter: (to, from, next) => {
      const userStore = useUserStore();
      if (userStore.currentUser) next('/'); else next();
    }
  },
  {
    path: '/admin',
    component: Admin,
    meta: { requiresAuth: true, requiresAdmin: true },
    beforeEnter: (to, from, next) => {
      const userStore = useUserStore();
      if (!userStore.currentUser) {
        next({ path: '/login', query: { redirect: to.fullPath } });
      } else if (userStore.getRole() !== 'admin') {
        next('/');
      } else {
        next();
      }
    }
  },
  { 
    path: '/register', 
    component: RegisterView,
    beforeEnter: (to, from, next) => {
      const userStore = useUserStore();
      if (userStore.currentUser) next('/'); else next();
    }
  },
  { path: '/menu-pet', component: MenuPet }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;