<template>
  <div id="app" class="app-container">
    <HeaderSection />
    <main class="main-content">
      <router-view :key="$route.fullPath"/>
    </main>
    <FooterSection />
  </div>
</template>

<script setup>
import HeaderSection from './components/HeaderSection.vue';
import FooterSection from './components/FooterSection.vue';
</script>

<style>
@import "@/assets/global.css";
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  display: flex;
  flex-direction: column;
  min-height: 100vh;  
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;  
}

.main-content {
  flex: 1 0 auto;  
}

footer {
  flex-shrink: 0;  
  width: 100%;  
}


footer {
  margin-top: auto; 
}
</style>