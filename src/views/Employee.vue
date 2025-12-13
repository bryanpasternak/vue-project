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
              padding-up = 100px
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadEmployees">
            <el-icon><search /></el-icon> 查询
          </el-button>

          <!-- 新增：增加员工按钮（type="success" 绿色，区分查询按钮） -->
          <el-button type="success" @click="openAddDialog">
            <el-icon><plus /></el-icon> 增加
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
        <el-table-column label="操作" width="200">
          <template #default="scope">
            <el-button link type="primary" :icon="Edit" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button link type="danger" :icon="Delete" @click="deleteEmployee(scope.row)">删除</el-button>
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

    <!-- 新增员工弹窗 -->
    <el-dialog
        :title="dialogMode === 'add' ? '新增员工' : '编辑员工'"
        v-model="addDialogVisible">


      <!-- 弹窗内的表单：绑定新增员工的数据 -->
      <el-form :model="addEmployeeForm" :rules="addEmployeeRules" ref="addEmployeeRef" label-width="100px">
        <el-form-item label="员工姓名" prop="name">
          <el-input v-model="addEmployeeForm.name" placeholder="请输入姓名" clearable />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="addEmployeeForm.email" placeholder="请输入邮箱" clearable />
        </el-form-item>
        <el-form-item label="部门" prop="department">
          <el-input v-model="addEmployeeForm.department" placeholder="请输入部门" clearable />
        </el-form-item>
        <el-form-item label="薪资" prop="salary">
          <el-input
              v-model.number="addEmployeeForm.salary"
              placeholder="请输入薪资"
              type="text"
              :min="0"
          />
        </el-form-item>
        <el-form-item label="入职日期" prop="hireDate">
          <el-date-picker
              v-model="addEmployeeForm.hireDate"
              type="date"
              placeholder="选择入职日期"
              style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <!-- 弹窗底部按钮 -->
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="dialogMode === 'add' ? submitAddEmployee() : submitEditEmployee()">
          {{ dialogMode === 'add' ? '确定新增' : '保存修改' }}
        </el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import {ElMessage, ElMessageBox} from 'element-plus'
import {Delete, Edit, Plus, Search} from '@element-plus/icons-vue'

// 搜索表单（和后端参数完全对应）
const searchForm = ref({
  name: '',
  pageNum: 1,
  pageSize: 5
})

// 新增：弹窗相关数据
const addDialogVisible = ref(false);  // 控制新增弹窗显示/隐藏（默认隐藏）
// 新增员工表单数据（和后端 Employee 实体属性对应）
const addEmployeeForm = ref({
  name: '',
  email: '',
  department: '',
  salary: '',
  hireDate: ''
});
// 新增：表单校验规则（可选，增强用户体验）
const addEmployeeRules = ref({
  name: [{ required: true, message: '请输入员工姓名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  department: [{ required: true, message: '请输入部门', trigger: 'blur' }],
  salary: [{ required: true, message: '请输入薪资', trigger: 'blur' }],
  hireDate: [{ required: true, message: '请选择入职日期', trigger: 'change' }]
});
// 表单引用（用于校验）
const addEmployeeRef = ref(null);

// // 新增：打开新增弹窗
// const openAddDialog = () => {
//   // 打开弹窗前重置表单（避免残留上次输入）
//   addEmployeeForm.value = {
//     name: '',
//     email: '',
//     department: '',
//     salary: 0,
//     hireDate: ''
//   };
//   // 重置表单校验状态
//   if (addEmployeeRef.value) {
//     addEmployeeRef.value.resetFields();
//   }
//   // 显示弹窗
//   addDialogVisible.value = true;
// };
const openAddDialog = () => {
  dialogMode.value = 'add'           // 切换到新增模式
  editEmployeeId.value = null
  addEmployeeForm.value = {
    name: '', email: '', department: '', salary: 0, hireDate: ''
  } // 重置表单
  addEmployeeRef.value?.resetFields()
  addDialogVisible.value = true
}

// 打开编辑弹窗：把当前行的数据回填到表单
const openEditDialog = (row) => {
  dialogMode.value = 'edit'
  editEmployeeId.value = row.id

  // 重点：深拷贝一份，避免直接修改表格数据（Vue 会警告）
  addEmployeeForm.value = {
    ...row,
    hireDate: row.hireDate  // 日期格式已经是对的，不用转
  }

  addEmployeeRef.value?.resetFields()  // 可选：清除校验
  addDialogVisible.value = true
}

// 新增：提交新增员工（核心方法）
const submitAddEmployee = async () => {
  try {
    // 1. 表单校验
    await addEmployeeRef.value.validate();
    // 2. 发请求给后端（调用你之前写的 insertEmployee 接口）
    const res = await axios.post('/employee/insert', addEmployeeForm.value);
    // 3. 处理响应（假设后端返回 Result 对象，含 success 字段）
    if (res.data.code === 200 || res.data.code === '200') {
      ElMessage.success('新增员工成功！');
      addDialogVisible.value = false;  // 关闭弹窗
      await loadEmployees();  // 刷新表格，显示新数据
    } else {
      ElMessage.error('新增失败：' + res.data.msg);
    }
  } catch (error) {
    // 表单校验失败或请求异常
    ElMessage.error('新增失败，请检查输入！');
    console.error('新增员工异常：', error);
  }
};

//编辑员工
const submitEditEmployee = async () => {
  try {
    // 1. 表单校验
    await addEmployeeRef.value.validate();
    // 2. 发请求给后端（调用你之前写的 insertEmployee 接口）
    const res = await axios.put('/employee/edit', {
      ...addEmployeeForm.value,
      id: editEmployeeId.value   // 一定要把 id 传回去！
    });
    // 3. 处理响应（假设后端返回 Result 对象，含 success 字段）
    if (res.data.code === 200 || res.data.code === '200') {
      ElMessage.success('编辑员工成功！');
      addDialogVisible.value = false;  // 关闭弹窗
      await loadEmployees();  // 刷新表格，显示新数据
    } else {
      ElMessage.error('编辑失败：' + res.data.msg);
    }
  } catch (error) {
    // 表单校验失败或请求异常
    ElMessage.error('编辑失败，请检查输入！');
    console.error('编辑员工异常：', error);
  }
};

// 删除员工（带二次确认）
const deleteEmployee = (row) => {
  ElMessageBox.confirm(
      `确定要删除员工 <strong>${row.name}</strong> 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning',
        dangerouslyUseHTMLString: true  // 允许显示 <strong>
      }
  ).then(async () => {
    // 用户点了“确定删除”
    try {
      const res = await axios.delete(`/employee/delete/${row.id}`)

      if (res.data.code === 200 || res.data.code === '200') {
        ElMessage.success('删除成功！')
        await loadEmployees()  // 刷新表格
      } else {
        ElMessage.error('删除失败：' + res.data.msg)
      }
    } catch (err) {
      ElMessage.error('删除失败，请稍后重试')
      console.error(err)
    }
  }).catch(() => {
    // 用户点了“取消”
    ElMessage.info('已取消删除')
  })
}

// 表格数据 + 总数 + 加载状态
const tableData = ref([])
const total = ref(0)
const loading = ref(false)

const dialogMode = ref('add')  // 'add' 表示新增，'edit' 表示编辑
const editEmployeeId = ref(null)  // 记录正在编辑的员工 id

// 请求后端接口（你截图里的那个）
const loadEmployees = async () => {
  loading.value = true
  try {
    const res = await axios.get('/employee/selectPage', {
      params: {
        pageNum: searchForm.value.pageNum,
        pageSize: searchForm.value.pageSize,
        name: searchForm.value.name
      }
    })

    console.log('后端原样返回：', res.data)  // 你可以看到上面那串 JSON

    // 关键修复：你的 code 是字符串 "200"
    if (res.data.code === "200" || res.data.code === 200) {
      // 处理 null 值
      const processedList = (res.data.data.list || []).map(item => {
        return {
          id: item.id ?? 0,
          name: item.name ?? '',
          email: item.email ?? '',
          department: item.department ?? '',
          salary: item.salary ?? 0,
          hireDate: item.hireDate ?? ''
        }
      })

      tableData.value = processedList
      total.value = res.data.data.total || 0
      // 你的 data 在 res.data.data 里
      // 里面又有 list 和 total

      //ElMessage.success(res.data.msg || '加载成功')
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