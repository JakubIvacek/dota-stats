<script setup lang="ts">
import { useRoute } from 'vue-router'
import { searchPlayers } from '../api/opendota'
import { useAsync } from '../composables/useAsync'
import { timeAgo } from '../utils/format'
import { useAppLocale } from '../composables/useAppLocale'
import Skeleton from '../components/Skeleton.vue'

const route = useRoute()
const { t, intlLocale } = useAppLocale()

const { data: results, loading, error } = useAsync(() =>
  searchPlayers(String(route.query.q ?? '')),
)
</script>

<template>
  <h1>{{ t('search.resultsFor', { query: route.query.q }) }}</h1>
  <p class="hint">{{ t('search.hint') }}</p>

  <section v-if="loading" class="card skeleton-stack">
    <Skeleton v-for="i in 6" :key="i" variant="row" height="56px" />
  </section>
  <div v-else-if="error" class="error-box">{{ t('search.errorLoad', { error }) }}</div>
  <p v-else-if="!results?.length" class="muted">{{ t('search.noResults') }}</p>

  <div v-else class="card">
    <div class="table-scroll" tabindex="0" role="region" :aria-label="t('search.resultsFor', { query: route.query.q })">
      <table class="data">
        <caption class="sr-only">{{ t('search.resultsFor', { query: route.query.q }) }}</caption>
        <thead>
          <tr>
            <th scope="col">{{ t('leaderboard.colPlayer') }}</th>
            <th scope="col" class="num id-col">{{ t('search.colId') }}</th>
            <th scope="col">{{ t('search.colLastMatch') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in results.slice(0, 20)" :key="r.account_id">
            <th scope="row">
              <RouterLink :to="`/player/${r.account_id}`" class="result">
                <img :src="r.avatarfull" alt="" width="56" height="32" />
                <span class="name">{{ r.personaname }}</span>
              </RouterLink>
            </th>
            <td class="num muted id-col">{{ r.account_id }}</td>
            <td class="muted">
              {{ r.last_match_time ? timeAgo(Date.parse(r.last_match_time) / 1000, intlLocale) : '—' }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.hint {
  margin-bottom: var(--space-4);
  font-size: var(--text-sm);
  color: var(--muted);
}

.result {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  color: var(--ink);
}

.result:hover { color: var(--river-strong); }

.result img {
  flex: none;
  width: 56px;
  height: 32px;
  object-fit: cover;
  clip-path: polygon(var(--slant) 0, 100% 0, calc(100% - var(--slant)) 100%, 0 100%);
}

.name {
  font-weight: var(--weight-bold);
  white-space: normal;
}

@media (max-width: 760px) {
  .id-col { display: none; }
}
</style>
