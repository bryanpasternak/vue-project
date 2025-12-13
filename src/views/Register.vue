<template>
  <div class="register-container">
    <el-card class="register-card">
      <template #header>
        <div class="card-header">
          <h2>系统注册</h2>
        </div>
      </template>

      <el-form
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          label-width="0"
          status-icon
      >
        <el-form-item prop="username">
          <el-input
              v-model="registerForm.username"
              placeholder="请输入用户名"
              prefix-icon="User"
              size="large"
              clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
              v-model="registerForm.password"
              type="password"
              placeholder="请输入密码"
              prefix-icon="Lock"
              size="large"
              show-password
              @keyup.enter="handleRegister"
          />
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <el-input
              v-model="registerForm.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              prefix-icon="Lock"
              size="large"
              show-password
              @keyup.enter="handleRegister"
          />
        </el-form-item>

        <el-form-item>
          <el-button
              type="primary"
              size="large"
              style="width: 100%"
              :loading="loading"
              @click="handleRegister"
          >
            {{ loading ? '注册中...' : '注 册' }}
          </el-button>
        </el-form-item>
        <el-form-item style="text-align: right; margin-bottom: 0;">
          <span>已有账号？</span>
          <router-link to="/register" class="register-link">欢迎登录</router-link>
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
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '' // 新增字段
})

// 验证两次密码是否相同的函数
const validateConfirmPassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}
// 表单校验规则
const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 30, message: '长度在 6 到 30 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const registerFormRef = ref(null)
const loading = ref(false)

// 登录方法
const handleRegister = () => {
  registerFormRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      // 这里调用后端登录接口
      // 假设后端接口是 POST /api/register，返回 { code: 200, token: 'xxx', user: { username, role, ... } }
      const res = await axios.post('/registerPage', {
        username: registerForm.username,
        password: registerForm.password
      })

      if (res.data.code === "200" || res.data.success) {
        // 登录成功
        ElMessage.success('注册成功')

        // 1. 保存 token（推荐用 pinia 或 vuex，这里演示用 localStorage）
        // localStorage.setItem('token', res.data.token || res.data.data.token)

        // 2. 保存用户信息（可选）
        localStorage.setItem('userInfo', JSON.stringify(res.data.user || res.data.data))

        // 3. 跳转到首页或其他页面
        await router.push('/login')
      } else {
        ElMessage.error(res.data.message || '注册失败')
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
.register-container {
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
}

.register-card {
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