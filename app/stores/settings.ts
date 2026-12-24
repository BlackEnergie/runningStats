import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'

export const useSettingsStore = defineStore('settings', () => {
  // Persisted in localStorage by VueUse (preferences only, no secrets).
  const days = useStorage('rs-days', 30)
  return { days }
})
