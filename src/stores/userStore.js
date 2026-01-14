import { defineStore } from 'pinia';

const BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:3000';
const USERS_ENDPOINT = `${BASE_URL}/users`;

export const useUserStore = defineStore('user', {
  state: () => ({
    currentUser: null
  }),
  actions: {
    async login(ten, matkhau) {
      try {
        const response = await fetch(USERS_ENDPOINT);
        if (!response.ok) throw new Error('Lỗi khi lấy danh sách người dùng');
        const users = await response.json();

        const user = users.find(u => u.ten === ten && u.matkhau === matkhau);
        if (!user) {
          throw new Error('Tài khoản hoặc mật khẩu sai');
        }
        this.setCurrentUser(user); // Lưu user với role
        return user;
      } catch (err) {
        throw new Error(err.message);
      }
    },
    async register(ten, matkhau, confirmMatkhau, email, role = 'user') {
      if (matkhau !== confirmMatkhau) {
        throw new Error('Mật khẩu xác nhận không khớp');
      }
      try {
        const response = await fetch(USERS_ENDPOINT);
        if (!response.ok) throw new Error('Lỗi khi lấy danh sách người dùng');
        const users = await response.json();
        if (users.some(u => u.ten === ten || u.email === email)) {
          throw new Error('Tên tài khoản hoặc email đã tồn tại');
        }

        const newUser = { ten, matkhau, email, role }; // Thêm role
        const postResponse = await fetch(USERS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newUser)
        });

        if (!postResponse.ok) {
          throw new Error('Lỗi khi lưu tài khoản');
        }
        const savedUser = await postResponse.json();
        this.setCurrentUser(savedUser);
        return savedUser;
      } catch (err) {
        throw new Error(err.message);
      }
    },
    logout() {
      this.currentUser = null;
    },
    setCurrentUser(user) {
      this.currentUser = user;
    },
    // Getter cho role
    getRole() {
      return this.currentUser?.role || 'user';
    }
  },
  persist: true
});