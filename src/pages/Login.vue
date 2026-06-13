<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-head">
        <div class="login-logo">YBY</div>
        <h1>云量登录</h1>
        <p>请输入账号密码进入 AI 视频生成模块</p>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <label class="login-field">
          <span>账号</span>
          <input
            v-model.trim="loginForm.username"
            autocomplete="username"
            placeholder="请输入账号"
            type="text"
          />
        </label>

        <label class="login-field">
          <span>密码</span>
          <input
            v-model="loginForm.password"
            autocomplete="current-password"
            placeholder="请输入密码"
            type="password"
          />
        </label>

        <button class="login-submit" type="submit" :disabled="submitting">
          {{ submitting ? '登录中...' : '登录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage } from 'element-plus'

const LOGIN_URL = 'http://wsai.yaboyu.com:7140/token'

const route = useRoute()
const router = useRouter()
const submitting = ref(false)
const loginForm = reactive({
  username: '',
  password: ''
})

const saveLoginInfo = (data: any, username: string) => {
  const token = data?.access_token || ''
  const userInfo = data?.user_permissions_info || {}
  if (!token) throw new Error('登录接口未返回 token')

  localStorage.setItem('token', token)
  localStorage.setItem('username', userInfo.username || username)
  localStorage.setItem('host_username', userInfo.username || username)
  if (userInfo.user_id != null) localStorage.setItem('user_id', String(userInfo.user_id))
  if (userInfo.authority_yunliang != null) localStorage.setItem('authority_yunliang', String(userInfo.authority_yunliang))
  if (userInfo.authority_hudong != null) localStorage.setItem('authority_hudong', String(userInfo.authority_hudong))
  axios.defaults.headers.common['accept-token'] = token
}

const handleLogin = async () => {
  if (!loginForm.username) {
    ElMessage.warning('请输入账号')
    return
  }
  if (!loginForm.password) {
    ElMessage.warning('请输入密码')
    return
  }

  submitting.value = true
  try {
    const response = await axios.post(LOGIN_URL, {
      username: loginForm.username,
      password: loginForm.password
    }, {
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json'
      }
    })
    saveLoginInfo(response.data, loginForm.username)
    ElMessage.success('登录成功')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/cloudCover/videoGeneration'
    router.replace(redirect)
  } catch (error: any) {
    const detail = error?.response?.data?.detail || error?.response?.data?.msg || error?.message
    ElMessage.error(detail === 'Incorrect username password' ? '账号或密码错误' : (detail || '登录失败，请稍后重试'))
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background:
    radial-gradient(circle at 20% 20%, rgba(52, 201, 122, 0.18), transparent 32%),
    linear-gradient(135deg, #111318 0%, #1e1f24 100%);
  color: #e4e4e4;
  box-sizing: border-box;
}
.login-card {
  width: min(420px, 100%);
  padding: 36px;
  border-radius: 20px;
  background: rgba(30, 31, 36, 0.92);
  border: 1px solid rgba(52, 201, 122, 0.18);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(16px);
}
.login-head {
  text-align: center;
  margin-bottom: 28px;
}
.login-logo {
  width: 58px;
  height: 58px;
  margin: 0 auto 16px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #34c97a;
  color: #111318;
  font-size: 20px;
  font-weight: 900;
  letter-spacing: 0.08em;
}
.login-head h1 {
  margin: 0;
  color: #34c97a;
  font-size: 24px;
}
.login-head p {
  margin: 10px 0 0;
  color: rgba(228, 228, 228, 0.58);
  font-size: 14px;
}
.login-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.login-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  color: rgba(228, 228, 228, 0.72);
}
.login-field input {
  height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid rgba(52, 201, 122, 0.22);
  background: rgba(255, 255, 255, 0.04);
  color: #e4e4e4;
  outline: none;
  box-sizing: border-box;
}
.login-field input:focus {
  border-color: #34c97a;
}
.login-field input::placeholder {
  color: rgba(228, 228, 228, 0.28);
}
.login-submit {
  height: 46px;
  margin-top: 8px;
  border: none;
  border-radius: 12px;
  background: #34c97a;
  color: #111318;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 0 24px rgba(52, 201, 122, 0.22);
}
.login-submit:disabled {
  opacity: 0.62;
  cursor: not-allowed;
}
</style>
