<script setup lang="ts">
import { activitiesQuery } from '~/queries/activities'

const settings = useSettingsStore()
const online = useOnline()

const { data: activities, isLoading, error } = useQuery(() => activitiesQuery(settings.days))

const runs = computed(() => activities.value ?? [])
const totalKm = computed(() => runs.value.reduce((sum, a) => sum + (a.distance ?? 0), 0) / 1000)
const totalSeconds = computed(() => runs.value.reduce((sum, a) => sum + (a.duration ?? 0), 0))

function formatPace(seconds: number, km: number) {
  if (!km) return '–'
  const perKm = seconds / km
  return `${Math.floor(perKm / 60)}:${String(Math.round(perKm % 60)).padStart(2, '0')} /km`
}
</script>

<template>
  <main>
    <h1>Running Stats</h1>

    <p v-if="!online">Hors ligne : les données affichées peuvent ne pas être à jour.</p>

    <label>
      Période
      <select v-model.number="settings.days">
        <option :value="7">7 jours</option>
        <option :value="30">30 jours</option>
        <option :value="90">90 jours</option>
      </select>
    </label>

    <p v-if="isLoading">Chargement…</p>
    <p v-else-if="error" role="alert">Erreur : {{ error.message }}</p>
    <section v-else>
      <p>{{ runs.length }} sorties · {{ totalKm.toFixed(1) }} km · allure moyenne {{ formatPace(totalSeconds, totalKm) }}</p>
      <ul>
        <li v-for="run in runs" :key="run.activityId">
          {{ run.startTimeLocal.slice(0, 10) }} —
          {{ ((run.distance ?? 0) / 1000).toFixed(2) }} km
          <template v-if="run.duration"> · {{ formatPace(run.duration, (run.distance ?? 0) / 1000) }}</template>
        </li>
      </ul>
    </section>
  </main>
</template>
