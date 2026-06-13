
import { createApp } from 'vue'
import axios from 'axios'
import App from './App.vue'
import router from './router'
import { ElLoading } from 'element-plus'
import 'element-plus/dist/index.css'
// 引入pinia
import {createPinia} from 'pinia'

const YL_AUTH_STORAGE_KEYS = [
  'token',
  'username',
  'host_username',
  'user_id',
  'authority_yunliang',
  'authority_hudong'
]

const clearYlAuthStorage = () => {
  YL_AUTH_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key))
  delete axios.defaults.headers.common['accept-token']
}

// 读取地址栏中的 token（支持 token 或 tn），并写入本地存储
try {
  const url = new URL(window.location.href)
  const incomingToken = url.searchParams.get('token') || url.searchParams.get('tn')
  const forceLogin = url.searchParams.get('forceLogin') === '1'
  const incomingHostAuthKey = url.searchParams.get('hostAuthKey')
  const previousHostAuthKey = localStorage.getItem('yl_parent_auth_key')

  if (forceLogin || incomingToken || (incomingHostAuthKey && incomingHostAuthKey !== previousHostAuthKey)) {
    clearYlAuthStorage()
  }
  if (incomingHostAuthKey) {
    localStorage.setItem('yl_parent_auth_key', incomingHostAuthKey)
  }

  if (incomingToken) {
    localStorage.setItem('token', incomingToken)
    // 同时设置 axios 的全局默认头（对未使用 axios.create 的情况生效）
    axios.defaults.headers.common['accept-token'] = incomingToken
  } else if (!forceLogin) {
    const existing = localStorage.getItem('token')
    if (existing) {
      axios.defaults.headers.common['accept-token'] = existing
    }
  }
} catch (e) {
  // 忽略解析错误，保持页面正常加载
}

// 为默认 axios 实例统一追加 accept-token
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers = config.headers || {}
    // 若调用处已显式设置则不覆盖
    if (!('accept-token' in config.headers)) {
      config.headers['accept-token'] = token
    }
  }
  return config
})

// 覆写 axios.create，在所有新建实例上也安装同样拦截器
const _axiosCreate = axios.create
axios.create = function (...args: Parameters<typeof _axiosCreate>) {
  const instance = _axiosCreate.apply(axios, args)
  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers = config.headers || {}
      if (!('accept-token' in config.headers)) {
        config.headers['accept-token'] = token
      }
    }
    return config
  })
  return instance
}

// 覆写 window.fetch，自动追加 accept-token 到所有 fetch 请求
const originalFetch = window.fetch.bind(window)
window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const token = localStorage.getItem('token')
  const nextInit: RequestInit = init ? { ...init } : {}
  const hdrs = nextInit.headers instanceof Headers
    ? nextInit.headers
    : new Headers(nextInit.headers || {})
  if (token && !hdrs.has('accept-token')) {
    hdrs.set('accept-token', token)
  }
  nextInit.headers = hdrs
  return originalFetch(input, nextInit)
}

const app = createApp(App)
// 创建pinia
const pinia = createPinia()

// 安装pinia
app.use(pinia)
app.use(router)

// ---- 定时自刷新 yl.yaboyu.com token ----
// 从 iframe URL 传入的账号密码会保存在模块闭包中，供定时器使用
let storedLoginUrl = 'http://wsai.yaboyu.com:7140/token'
let storedUsername = ''
let storedPassword = ''
let tokenRefreshTimer: ReturnType<typeof setInterval> | null = null

const TOKEN_REFRESH_INTERVAL = 15 * 60 * 1000 // 15 分钟刷新一次

const fetchAndStoreToken = async (username: string, password: string, loginUrl: string) => {
  try {
    const res = await axios.post(loginUrl, {
      username,
      password
    }, {
      headers: {
        'Content-Type': 'application/json',
        'accept': 'application/json'
      }
    })
    const access_token = res?.data?.access_token
    if (access_token) {
      const userInfo = res?.data?.user_permissions_info || {}
      localStorage.setItem('token', access_token)
      localStorage.setItem('username', userInfo.username || username)
      localStorage.setItem('host_username', userInfo.username || username)
      if (userInfo.user_id != null) localStorage.setItem('user_id', String(userInfo.user_id))
      if (userInfo.authority_yunliang != null) localStorage.setItem('authority_yunliang', String(userInfo.authority_yunliang))
      if (userInfo.authority_hudong != null) localStorage.setItem('authority_hudong', String(userInfo.authority_hudong))
      axios.defaults.headers.common['accept-token'] = access_token
      return true
    }
    return false
  } catch (e) {
    console.error('[Token自刷新] 刷新失败:', e)
    return false
  }
}

const startTokenRefreshTimer = () => {
  if (tokenRefreshTimer) return
  tokenRefreshTimer = setInterval(() => {
    if (storedUsername && storedPassword) {
      fetchAndStoreToken(storedUsername, storedPassword, storedLoginUrl)
    }
  }, TOKEN_REFRESH_INTERVAL)
}

// 启动阶段显示”正在加载”，并支持从 URL 的 username/password 获取 token
;(async () => {
  const loading = ElLoading.service({
    text: '正在加载',
    background: 'rgba(0, 0, 0, 0.4)'
  })
  try {
    const url = new URL(window.location.href)
    const username = url.searchParams.get('username')
    const password = url.searchParams.get('password')
    const loginUrl = url.searchParams.get('loginUrl') || 'http://wsai.yaboyu.com:7140/token'
    if (username && password) {
      // 保存凭据供定时刷新使用
      storedUsername = username
      storedPassword = password
      storedLoginUrl = loginUrl

      console.group('[登录参数]')
      console.log('username:', username)
      console.groupEnd()
      await fetchAndStoreToken(username, password, loginUrl)
      // 启动定时自刷新，保持 token 有效
      startTokenRefreshTimer()
    }
  } catch (e) {
    console.error('初始化加载失败:', e)
  } finally {
    loading.close()
    app.mount('#app')
  }
})()
