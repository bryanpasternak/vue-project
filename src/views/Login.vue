<template>
  <div class="login-container">
    <el-card class="login-card">
      <template #header>
        <div class="card-header">
          <h2>系统登录</h2>
        </div>
      </template>

      <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          label-width="0"
          status-icon
      >
        <!-- 新增角色选择 -->
        <el-form-item prop="role">
          <el-radio-group v-model="loginForm.role" size="large" style="width: 100%">
            <el-radio-button label="admin" style="width: 50%">管理员登录</el-radio-button>
            <el-radio-button label="user" style="width: 50%">员工登录</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item prop="username">
          <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon="User"
              size="large"
              clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="Lock"
              size="large"
              show-password
              @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item>
          <el-button
              type="primary"
              size="large"
              style="width: 100%"
              :loading="loading"
              @click="handleLogin"
          >
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form-item>
        <el-form-item style="text-align: right; margin-bottom: 0;">
          <span>没有账号？</span>
          <router-link to="/register" class="register-link">欢迎注册</router-link>
        </el-form-item>
      </el-form>
    </el-card>
  </div>

</template>

<script setup>

import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import axios from 'axios' // 或者你用的请求库：request、http 等


const router = useRouter()

// 表单数据
const loginForm = reactive({
  username: '',
  password: '',
  role: 'user'
})

// 表单校验规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 30, message: '长度在 6 到 30 个字符', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择登录角色', trigger: 'change' }
  ]
}

const loginFormRef = ref(null)
const loading = ref(false)

// 登录方法
const handleLogin = () => {
  loginFormRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      // 这里调用后端登录接口
      // 假设后端接口是 POST /api/login，返回 { code: 200, token: 'xxx', user: { username, role, ... } }
      const res = await axios.post('/loginPage', {
        username: loginForm.username,
        password: loginForm.password,
        role: loginForm.role
      })

      if (res.data.code === "200" || res.data.success) {
        // 登录成功
        ElMessage.success('登录成功')

        // 1. 保存 token（推荐用 pinia 或 vuex，这里演示用 localStorage）
        // localStorage.setItem('token', res.data.token || res.data.data.token)

        // 2. 保存用户信息（可选）
        localStorage.setItem('userInfo', JSON.stringify(res.data.user || res.data.data))

        // 3. 跳转到首页或其他页面
        await router.push('/')
      } else {
        ElMessage.error(res.data.message || '登录失败')
      }
    } catch (err) {
      console.error(err)
      const msg = err.response?.data?.message || err.message || '网络异常，请稍后重试'
      ElMessage.error(msg)
    } finally {
      loading.value = false
    }
  })
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-card {
  width: 400px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.card-header {
  text-align: center;
  font-weight: 600;
  color: #409eff;
}
</style>