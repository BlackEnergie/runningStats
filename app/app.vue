<template>
  <NuxtPage />
</template>

<style>
:root {
  color-scheme: dark;
  --bg: #0f172a;
  --card: #1e293b;
  --muted: #94a3b8;
  --accent: #38bdf8;
}
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: var(--bg);
  color: #e2e8f0;
}
main {
  max-width: 960px;
  margin: 0 auto;
  padding: 1rem;
}
button,
input,
select {
  font: inherit;
  padding: 0.5rem 0.75rem;
  border-radius: 0.5rem;
  border: 1px solid #334155;
  background: var(--card);
  color: inherit;
}
button {
  cursor: pointer;
  background: var(--accent);
  color: #0f172a;
  border: 0;
}
</style>
