// import axios from "axios";
// import {ElMessage} from "element-plus";
//
// const request = axios.create({
//     baseURL: 'http://localhost:8080',
//     timeout: 30000 // 后台接口超时时间
// })
//
// // request 拦截器
// // 可以自请求发送前对请求做一些处理
// request.interceptors.request.use({onFulfilled: config => {
//         config.headers['Content-Type'] = 'application/json;charset=utf-8';
//         return config
//     }, onRejected: error => {
//         return Promise.reject(error)
//     }});
//
// // response 拦截器
// // 可以在接口响应后统一处理结果
// request.interceptors.response.use(
//     onFulfilled: response => {
//     let res = response.data;
//     // 兼容服务端返回的字符串数据
//     if (typeof res === 'string') {
//         res = res ? JSON.parse(res) : res
//     }
//     return res;
// }
//
// onRejected: error => {
//     if (error.response.status === 404) {
//         ElMessage.error({options: '未找到请求接口'})
//     } else if (error.response.status === 500) {
//         ElMessage.error({options: '系统异常，请查看后端控制台报错'})
//     } else {
//         console.error(error.message)
//     }
//     return Promise.reject(error)
// }
// )
//
// export default request

import axios from "axios";
import { ElMessage } from "element-plus";

// 创建axios实例：配置后端基础地址和超时时间
const request = axios.create({
    baseURL: 'http://localhost:8080', // 对应后端服务地址（需确保后端端口一致）
    timeout: 30000 // 后台接口超时时间（30秒）
});

// request 拦截器：请求发送前的统一处理
request.interceptors.request.use(
    // 成功回调：配置请求头（如Content-Type、Token等）
    (config) => {
        // 设置请求体格式为JSON（后端需支持JSON格式接收参数）
        config.headers['Content-Type'] = 'application/json;charset=utf-8';
        // 若后端需要Token验证，可在此处添加（示例）：
        // const token = localStorage.getItem('token');
        // if (token) config.headers['Authorization'] = `Bearer ${token}`;
        return config;
    },
    // 失败回调：处理请求发送失败（如网络错误）
    (error) => {
        ElMessage.error('请求发送失败，请检查网络');
        return Promise.reject(error); // 抛出错误，供业务代码捕获处理
    }
);

// response 拦截器：接口响应后的统一处理
request.interceptors.response.use(
    // 成功回调：统一解析响应数据
    (response) => {
        let res = response.data;
        // 兼容服务端返回的字符串格式数据（转为JSON对象）
        if (typeof res === 'string') {
            res = res ? JSON.parse(res) : res;
        }
        return res; // 直接返回解析后的数据，业务代码无需重复解析
    },
    // 失败回调：统一处理响应错误（如404、500等）
    (error) => {
        // 用可选链避免空指针：error.response?.status
        if (error.response?.status === 404) {
            ElMessage.error('未找到请求接口，请检查接口地址是否正确');
        } else if (error.response?.status === 500) {
            ElMessage.error('系统异常，请联系管理员或查看后端日志');
        } else if (error.response?.status === 401) {
            ElMessage.error('未登录或登录已过期，请重新登录');
            // 可选：跳转到登录页（需引入vue-router）
            // router.push('/login');
        } else {
            // 其他错误（如网络超时、跨域）
            ElMessage.error(error.message || '接口请求失败');
        }
        return Promise.reject(error); // 抛出错误，供业务代码捕获处理
    }
);

export default request; // 导出axios实例，供前端页面调用