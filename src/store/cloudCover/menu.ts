import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMenuStore = defineStore('menu', () => {
  // 默认激活的菜单项
  const d_active = ref('1-1')

  // 设置激活的菜单项
  const setActiveMenu = (menuIndex: string) => {
    d_active.value = menuIndex
  }

  return {
    d_active,
    setActiveMenu
  }
})