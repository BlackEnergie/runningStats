# runningStats

PWA d'analyse de mes données Garmin (Garmin Connect Personal API).

**Stack** : Nuxt 4 · Vue 3 · TypeScript · Pinia + Pinia Colada · VueUse · `@vite-pwa/nuxt`. Usage **local uniquement**, comme une app native.

## Architecture

```
Navigateur (PWA, aucun secret) ──► serveur Nitro local (127.0.0.1) ──► API Garmin
                                     └─ clé lue depuis NUXT_GARMIN_API_KEY (.env)
```

L'API Garmin n'autorise pas les appels depuis un navigateur (pas d'en-têtes CORS) : un petit serveur local relaie donc les requêtes. Il n'est ni hébergé ni exposé. La clé Garmin reste dans `.env` et n'est jamais envoyée au navigateur : le front appelle `/api/garmin/*`, qui échange la clé contre un access token ([server/utils/garmin.ts](server/utils/garmin.ts)) et relaie les GET vers `NUXT_GARMIN_API_BASE`. Un middleware ([server/middleware/local-only.ts](server/middleware/local-only.ts)) refuse les requêtes dont l'hôte n'est pas local ou qui viennent d'un autre site, et le service worker ne met jamais `/api/*` en cache.

## Utilisation

```bash
npm install
cp .env.example .env   # puis renseigner NUXT_GARMIN_API_KEY
npm run dev            # développement : http://localhost:3000
```

Mode « app » (build de production, PWA installable depuis `http://localhost:3000`) :

```bash
npm run build
npm start              # écoute uniquement sur 127.0.0.1:3000
```

## À valider

Les endpoints et schémas de données viennent de la [spec Swagger officielle](https://developer.garmin.com/gc-developer-program/personal/swagger-docs/) (par ex. `/activitylist-service/activities/search/activities`, `/sleep-service/...`, `/hrv-service/...`). Le front les appelle via `/api/garmin/<chemin Garmin>`. Deux points ne sont pas documentés dans la spec et sont à confirmer avec une vraie clé : le format de la réponse du endpoint de token ([server/utils/garmin.ts](server/utils/garmin.ts)) et l'envoi du token en `Authorization: Bearer`.

La clé personnelle expire à la date choisie lors de sa création : la régénérer puis mettre à jour `.env`.