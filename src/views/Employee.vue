<template>
  <div class="employee-page">
    <h2>员工管理</h2>

    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="never">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="员工姓名">
          <el-input
              v-model="searchForm.name"
              placeholder="输入姓名搜索"
              clearable
              @clear="loadEmployees"
              @keyup.enter="loadEmployees"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadEmployees">
            <el-icon><search /></el-icon> 查询
          </el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格 -->
    <el-card class="table-card" shadow="never">
      <el-table
          v-loading="loading"
          :data="tableData"
          stripe
          style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="department" label="部门" width="120" />
        <el-table-column prop="salary" label="薪资" width="120">
          <template #default="{ row }">
            ￥{{ row.salary.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="hireDate" label="入职日期" width="150">
          <template #default="{ row }">
            {{ formatDate(row.hireDate) }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
            v-model:current-page="searchForm.pageNum"
            v-model:page-size="searchForm.pageSize"
            :total="total"
            :page-sizes="[5, 10, 20]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="loadEmployees"
            @current-change="loadEmployees"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'

// 搜索表单（和后端参数完全对应）
const searchForm = ref({
  name: '',
  pageNum: 1,
  pageSize: 5
})

// 表格数据 + 总数 + 加载状态
const tableData = ref([])
const total = ref(0)
const loading = ref(false)

// 请求后端接口（你截图里的那个）
const loadEmployees = async () => {
  loading.value = true
  try {
    const res = await axios.get('/employee/selectPage', {
      params: {
        pageNum: searchForm.value.pageNum,
        pageSize: searchForm.value.pageSize
      }
    })

    console.log('后端原样返回：', res.data)  // 你可以看到上面那串 JSON

    // 关键修复：你的 code 是字符串 "200"
    if (res.data.code === "200" || res.data.code === 200) {
      // 你的 data 在 res.data.data 里
      // 里面又有 list 和 total
      tableData.value = res.data.data.list || []
      total.value = res.data.data.total || 0

      ElMessage.success(res.data.msg || '加载成功')
    } else {
      ElMessage.error(res.data.msg || '加载失败')
    }
  } catch (err) {
    ElMessage.error('请求失败，请检查后端是否启动')
    console.error(err)
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = { name: '', pageNum: 1, pageSize: 10 }
  loadEmployees()
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return dateStr.replace(/-/g, '/').slice(0, 10) // 简单转成 2022/03/15
}

// 页面加载完就请求第一页
onMounted(() => {
  loadEmployees()
})
</script>

<style scoped>
.employee-page {
  padding: 20px;
}
.search-card {
  margin-bottom: 20px;
}
.table-card {
  margin-bottom: 20px;
}
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>