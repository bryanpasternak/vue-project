<template>
  <div class="manager-container">
    <!-- 侧边栏 -->
    <el-menu
        default-active="1"
        class="el-menu-vertical-demo"
        @select="handleMenuSelect"
    >
      <el-menu-item index="1">
        <el-icon><home-filled /></el-icon>
        <span>主页</span>
      </el-menu-item>
      <el-menu-item index="2">
        <el-icon><document /></el-icon>
        <span>员工数据</span>
      </el-menu-item>
    </el-menu>

    <!-- 关键修复：标签名小写 + kebab-case -->
    <router-view class="content-view"></router-view>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { HomeFilled, Document } from '@element-plus/icons-vue'

const router = useRouter()

const handleMenuSelect = (index) => {
  if (index === '1') router.push('/manager/home')
  if (index === '2') router.push('/manager/employee')
}
</script>

<style scoped>
.manager-container {
  display: flex;
  height: 100vh;
}

.el-menu-vertical-demo {
  width: 200px;
  border-right: none;
  /* 可选：固定侧边栏不滚动 */
  flex-shrink: 0;
}

/* 正确方式：给 router-view 加 class，然后用 class 选择器 */
.content-view {
  flex: 1;
  padding: 20px;
  background: #fff;
  overflow: auto;
}

/* 如果你不想加 class，也可以用深度选择器（次选方案） */
/* ::v-deep(.router-view-container) { ... } */
/* 或 */
/* :deep(router-view) {
  flex: 1;
  padding: 20px;
  background: #fff;
  overflow: auto;
} */
</style>