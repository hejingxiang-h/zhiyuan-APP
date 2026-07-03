// Axios配置 - 自动添加Token到请求头
import axios from 'axios'

// 创建axios实例
const request = axios.create({
  // 开发环境通过 Vite proxy 转发，生产环境由 Nginx/网关处理
  // 不需要硬编码 baseURL，统一使用相对路径 /api
  baseURL: '',
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    // 从localStorage获取token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    return response
  },
  error => {
    // Token过期或无效
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('username')
      // 注意：项目使用 Hash 路由，跳转需加 # 前缀
      window.location.hash = '#/login'
    }
    return Promise.reject(error)
  }
)

export default request
