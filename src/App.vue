vue<script setup>
// App.vue 只需要放 router-view 就够了
// 其他全局组件（比如 element-plus 提示、加载等）也可以放这里
</script>

<template>
  <!-- 这一行就是整个项目的路由出口！必须有！ -->
  <router-view />
</template>

<style scoped>
/* 可选：让页面占满视口，防止白边 */
body, html, #app {
  margin: 0;
  padding: 0;
  height: 100%;
}
</style>