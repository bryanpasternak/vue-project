<!-- src/views/Home.vue -->
<template>
  <div class="home-page">
    <el-container style="height: 100vh;">
      <el-header style="text-align: center; font-size: 24px; background: #f5f7fa;">
        员工管理系统
      </el-header>
      <el-main style="text-align: center; padding-top: 100px;">
        <el-card>
          <h2>欢迎使用员工数据管理平台</h2>
          <p style="margin-top: 20px; color: #666;">点击左侧菜单查看/操作员工数据</p>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
// 主页无需复杂逻辑，空的setup即可
</script>

<style scoped>
.home-page {
  width: 100%;
  height: 100%;
}
</style>