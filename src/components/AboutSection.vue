<template>
  <section class="about">
    <h2>Về Chúng Tôi</h2>
    <p>
      Pet không chỉ mang đến cho bạn chú cún cưng mà bạn yêu thích. Đến với SV Pet bạn sẽ tìm cho mình được một người bạn trung thành. Từ người bạn này, chúng ta thêm yêu thương cuộc sống và những người xung quanh. Hơn thế nữa, người bạn mới còn giúp bạn rèn luyện tính kiên trì, chăm chỉ, có trách nhiệm, giàu tình yêu thương, nhân ái
    </p>
    <div class="about-images">
      <div class="circle-image">
        <img :src="require('@/assets/image/thumb-1.jpg')" alt="Chó cảnh" />
        <div class="overlay">Chó cảnh</div>
      </div>
      <div class="circle-image">
        <img :src="require('@/assets/image/thumb-2.jpg')" alt="Mèo cảnh" />
        <div class="overlay">Mèo cảnh</div>
      </div>
      <div class="circle-image">
        <img :src="require('@/assets/image/thumb-3.jpg')" alt="Phụ kiện" />
        <div class="overlay">Phụ kiện</div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'AboutSection',
};
</script>

<style scoped>
.about {
  background: #f5f2ed;
  text-align: center;
  padding: 60px 20px;
}
.about h2 {
  font-size: 36px;
  color: #0c2b44;
  margin-bottom: 15px;
}
.about p {
  max-width: 600px;
  margin: 0 auto 30px;
  line-height: 1.6;
}
.about-images {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
}
.circle-image {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  transition: transform 0.3s;
  cursor: pointer;
}
.circle-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: 50%;
}
.circle-image .overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.4s;
  border-radius: 50%;
}
.circle-image:hover {
  transform: scale(1.1);
}
.circle-image:hover .overlay {
  opacity: 1;
}
</style>
