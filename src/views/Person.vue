<template>
  <div class="form-container">
    <el-card class="form-card" shadow="hover">
      <template #header>
        <div class="card-header">
          <h2 class="form-title">个人信息</h2>
          <div class="form-subtitle">查看和编辑您的个人信息</div>
        </div>
      </template>

      <!-- 个人信息展示模式 -->
      <div v-if="!isEditing" class="info-display">
        <el-descriptions :column="1" border class="info-table">
          <el-descriptions-item label="员工姓名">
            <span class="info-value">{{ userInfo.name }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="邮箱">
            <span class="info-value">{{ userInfo.email }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="部门">
            <span class="info-value">{{ userInfo.department }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="薪资">
            <span class="info-value">￥{{ formatNumber(userInfo.salary) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="入职日期">
            <span class="info-value">{{ formatDate(userInfo.hireDate) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="用户名">
            <span class="info-value">{{ userInfo.username }}</span>
          </el-descriptions-item>
        </el-descriptions>

        <div class="action-buttons">
          <el-button
              type="primary"
              size="large"
              :icon="Edit"
              @click="startEdit"
              class="edit-btn"
          >
            编辑信息
          </el-button>
        </div>
      </div>

      <!-- 编辑模式 -->
      <el-form
          v-else
          :model="editForm"
          :rules="editRules"
          ref="editFormRef"
          label-width="100px"
          label-position="top"
          class="edit-form"
      >
        <div class="form-grid">
          <el-form-item label="员工姓名" prop="name" class="form-item">
            <el-input
                v-model="editForm.name"
                placeholder="请输入员工姓名"
                clearable
                size="large"
                :prefix-icon="User"
            />
          </el-form-item>

          <el-form-item label="邮箱" prop="email" class="form-item">
            <el-input
                v-model="editForm.email"
                placeholder="请输入邮箱地址"
                clearable
                size="large"
                :prefix-icon="Message"
            />
          </el-form-item>

          <el-form-item label="部门" prop="department" class="form-item">
            <el-input
                v-model="editForm.department"
                placeholder="请输入所在部门"
                clearable
                size="large"
                :prefix-icon="OfficeBuilding"
            />
          </el-form-item>

          <el-form-item label="薪资" prop="salary" class="form-item">
            <el-input
                v-model.number="editForm.salary"
                placeholder="请输入薪资"
                type="text"
                :min="0"
                size="large"
                :prefix-icon="Money"
                @input="formatSalary"
            >
              <template #prefix>
                <span style="color: #999; padding-right: 5px">￥</span>
              </template>
            </el-input>
            <div class="form-hint">请输入数字，单位：元</div>
          </el-form-item>

          <el-form-item label="入职日期" prop="hireDate" class="form-item full-width">
            <el-date-picker
                v-model="editForm.hireDate"
                type="date"
                placeholder="选择入职日期"
                size="large"
                format="YYYY/MM/DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                :prefix-icon="Calendar"
                :clearable="false"
            />
            <div class="form-hint">选择员工的入职日期</div>
          </el-form-item>
        </div>

        <div class="form-actions">
          <el-button
              type="primary"
              size="large"
              :icon="Check"
              @click="submitEdit"
              class="submit-btn"
              :loading="loading"
          >
            保存修改
          </el-button>
          <el-button
              size="large"
              @click="cancelEdit"
              class="cancel-btn"
              :disabled="loading"
          >
            取消
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue"
import { ElMessage } from "element-plus"
import axios from "axios"
import {
  User,
  Message,
  OfficeBuilding,
  Money,
  Calendar,
  Edit,
  Check
} from '@element-plus/icons-vue'

// 状态管理
const isEditing = ref(false)  // 是否处于编辑模式
const loading = ref(false)    // 加载状态
const editFormRef = ref(null) // 表单引用

// 从 localStorage 获取用户基本信息
const getUserInfo = () => {
  try {
    const userStr = localStorage.getItem('userInfo')
    return userStr ? JSON.parse(userStr) : {}
  } catch (error) {
    console.error('获取用户信息失败:', error)
    return {}
  }
}

// 完整的用户信息（从 localStorage + 后端获取）
const userInfo = reactive({
  id: '',
  username: '',
  name: '',
  email: '',
  department: '',
  salary: 0,
  hireDate: ''
})

// 编辑表单数据
const editForm = reactive({
  name: '',
  email: '',
  department: '',
  salary: '',
  hireDate: ''
})

// 表单验证规则
const editRules = {
  name: [
    { required: true, message: '请输入员工姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '姓名长度在2-10个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  department: [
    { required: true, message: '请输入部门名称', trigger: 'blur' }
  ],
  salary: [
    { required: true, message: '请输入薪资', trigger: 'blur' },
    { pattern: /^[0-9]+$/, message: '薪资必须为数字', trigger: 'blur' }
  ],
  hireDate: [
    { required: true, message: '请选择入职日期', trigger: 'change' }
  ]
}

// 页面加载时获取用户详细信息
const loadUserDetail = async () => {
  try {
    const basicInfo = getUserInfo()
    if (!basicInfo.id) {
      ElMessage.error('请先登录')
      return
    }

    // 保存基础信息
    userInfo.id = basicInfo.id
    userInfo.username = basicInfo.username

    // 根据用户ID从后端获取详细信息
    const res = await axios.get(`/employee/selectByID/${basicInfo.id}`)

    if (res.data.code === "200" || res.data.code === 200) {
      const detail = res.data.data || {}

      // 更新用户信息
      Object.assign(userInfo, {
        name: detail.name || '',
        email: detail.email || '',
        department: detail.department || '',
        salary: detail.salary || 0,
        hireDate: detail.hireDate || ''
      })
    } else {
      ElMessage.error(res.data.msg || '获取用户信息失败')
    }
  } catch (error) {
    console.error('加载用户详情失败:', error)
    ElMessage.error('获取用户信息失败，请刷新重试')
  }
}

// 开始编辑
const startEdit = () => {
  // 将当前信息复制到编辑表单
  Object.assign(editForm, {
    name: userInfo.name,
    email: userInfo.email,
    department: userInfo.department,
    salary: userInfo.salary,
    hireDate: userInfo.hireDate
  })

  isEditing.value = true
}

// 取消编辑
const cancelEdit = () => {
  isEditing.value = false
}

// 格式化薪资输入
const formatSalary = () => {
  let value = editForm.salary
  if (value && !isNaN(value)) {
    // 移除非数字字符
    value = value.toString().replace(/[^\d]/g, '')
    editForm.salary = value
  }
}

// 格式化数字（千分位）
const formatNumber = (num) => {
  if (!num) return '0'
  return Number(num).toLocaleString('zh-CN')
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return dateStr.replace(/-/g, '/').slice(0, 10)
}

// 提交编辑
const submitEdit = async () => {
  try {
    // 表单验证
    await editFormRef.value.validate()

    loading.value = true

    // 构建提交数据（包含用户ID）
    const submitData = {
      id: userInfo.id,  // 必须包含用户ID
      ...editForm
    }

    // 调用后端编辑接口
    const res = await axios.put('/employee/edit', submitData)

    if (res.data.code === "200" || res.data.code === 200) {
      ElMessage.success('修改成功！')

      // 更新本地用户信息
      Object.assign(userInfo, editForm)

      // 如果有需要，更新 localStorage 中的信息
      // 注意：这里假设后端不返回完整的用户信息
      // 如果后端返回完整信息，可以更新 localStorage

      // 退出编辑模式
      isEditing.value = false
    } else {
      ElMessage.error(res.data.msg || '修改失败')
    }
  } catch (error) {
    if (error.name !== 'ValidationError') {
      console.error('提交失败:', error)
      ElMessage.error('提交失败，请检查网络或稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 页面加载时初始化
onMounted(() => {
  loadUserDetail()
})
</script>

<style scoped>
.form-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.form-card {
  width: 100%;
  max-width: 800px;
  border-radius: 16px;
  border: none;
}

.card-header {
  text-align: center;
  padding: 10px 0;
}

.form-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.form-subtitle {
  margin-top: 8px;
  font-size: 14px;
  color: #909399;
}

/* 信息展示样式 */
.info-display {
  padding: 20px 0;
}

.info-table {
  border-radius: 8px;
  overflow: hidden;
}

.info-value {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.action-buttons {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.edit-btn {
  min-width: 140px;
  border-radius: 8px;
  font-weight: 500;
}

/* 编辑表单样式 */
.edit-form {
  padding: 20px 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.form-item {
  margin-bottom: 0;
}

.form-item.full-width {
  grid-column: span 2;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
  margin-bottom: 8px;
}

:deep(.el-input__wrapper) {
  border-radius: 8px;
  transition: all 0.3s ease;
}

:deep(.el-input__wrapper:hover) {
  border-color: #409EFF;
  box-shadow: 0 0 0 1px #409EFF;
}

:deep(.el-input__wrapper.is-focus) {
  border-color: #409EFF;
  box-shadow: 0 0 0 1px #409EFF;
}

.form-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.submit-btn,
.cancel-btn {
  min-width: 140px;
  border-radius: 8px;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .form-container {
    padding: 10px;
  }

  .form-card {
    padding: 20px;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .form-item.full-width {
    grid-column: span 1;
  }

  .form-actions {
    flex-direction: column;
    gap: 12px;
  }

  .submit-btn,
  .cancel-btn {
    width: 100%;
  }
}
</style>