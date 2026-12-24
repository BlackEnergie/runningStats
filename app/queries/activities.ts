import { defineQueryOptions } from '@pinia/colada'

// Subset of SummarizedActivityDTO (Garmin Connect Personal API spec) used by the app.
export interface GarminActivity {
  activityId: number
  activityName?: string
  startTimeLocal: string // "yyyy-MM-dd HH:mm:ss", local time
  activityType?: { typeId: number; typeKey: string }
  distance?: number // meters
  duration?: number // seconds
  elevationGain?: number // meters
  averageSpeed?: number // m/s
  averageHR?: number
  calories?: number
}

const PAGE_SIZE = 99

// "sv-SE" formats as YYYY-MM-DD, in local time.
const isoDate = (d: Date) => d.toLocaleDateString('sv-SE')

export const activitiesQuery = defineQueryOptions((days: number) => ({
  key: ['activities', 'running', days],
  query: async () => {
    const startDate = isoDate(new Date(Date.now() - days * 86_400_000))
    const endDate = isoDate(new Date())
    const all: GarminActivity[] = []

    for (let start = 0; ; start += PAGE_SIZE) {
      const page = await $fetch<GarminActivity[]>('/api/garmin/activitylist-service/activities/search/activities', {
        query: { activityType: 'running', startDate, endDate, start, limit: PAGE_SIZE },
      })
      all.push(...page)
      if (page.length < PAGE_SIZE) return all
    }
  },
  staleTime: 5 * 60 * 1000,
}))
