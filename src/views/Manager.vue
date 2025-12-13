<template>
  <div class="manager-container">


    <!-- 侧边栏 -->
    <el-menu
        default-active="1"
        class="el-menu-vertical-demo"
        @select="handleMenuSelect"
    >

      <!-- 用户信息卡片（放在菜单顶部） -->
      <div class="user-info-panel">
        <el-avatar :src="userInfo.avatar || defaultAvatar" size="large" />
        <div class="user-text">
          <div class="name">{{ userInfo.username || '未知名称' }}</div>
          <div class="role">{{ userInfo.role || '未知角色' }}</div>
        </div>
      </div>

      <!-- 分割线 -->
      <el-divider style="margin: 10px 0;" />

      <el-menu-item index="1">
        <el-icon><home-filled /></el-icon>
        <span>主页</span>
      </el-menu-item>
      <el-menu-item index="4">
        <el-icon><document /></el-icon>
        <span>个人信息</span>
      </el-menu-item>
      <el-menu-item index="2">
        <el-icon><document /></el-icon>
        <span>员工数据</span>
      </el-menu-item>
      <el-menu-item index="3">
        <el-icon><document /></el-icon>
        <span>退出登录</span>
      </el-menu-item>
    </el-menu>

    <!-- 关键修复：标签名小写 + kebab-case -->
    <router-view class="content-view"></router-view>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { HomeFilled, Document } from '@element-plus/icons-vue'
import {onMounted, ref} from "vue";

const router = useRouter()

// 从 localStorage 或 Pinia 获取中获取用户信息（这里用 localStorage 示例）
const userInfo = ref({
  username: '',
  role: '',
  avatar: ''
})

onMounted(() => {
  const stored = localStorage.getItem('userInfo')
  if (stored) {
    userInfo.value = JSON.parse(stored)
  }
})

const handleMenuSelect = (index) => {
  if (index === '1') router.push('/manager/home')
  if (index === '2') router.push('/manager/employee')
  if (index === '3') router.push('/login')
  if (index === '4') router.push('/manager/person')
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

.user-info-panel {
  /* 核心：开启Flex布局 */
  display: flex;
  /* 内边距：控制面板内部与内容的间距，可调整 */
  padding: 15px 20px;
  /* 边框/背景：可选，方便看面板范围 */
  /* border-bottom: 1px solid #eee; */
  /* background: #f5f5f5; */
  /* 换行：防止内容溢出（可选） */
  flex-wrap: wrap;
  /* 盒模型：保证padding不影响宽度 */
  box-sizing: border-box;
}

/* 头像的样式：可选，调整头像与文本的间距 */
.user-info-panel .el-avatar {
  /* 与右侧文本的间距，可调整 */
  margin-right: 12px;
  /* 可选：调整头像垂直对齐方式 */
  align-self: center;
}

/* 文本容器：name和role的父容器 */
.user-text {
  /* 可选：让文本容器占满剩余空间（如果需要） */
  /* flex: 1; */
  /* 文本容器内部也可以用Flex垂直排列（默认是块级，已经垂直） */
  display: flex;
  flex-direction: column;
  justify-content: center; /* 让name和role垂直居中 */
  gap: 4px; /* name和role之间的间距，可调整 */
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