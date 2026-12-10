<script setup lang="ts">
import { useAppLocale } from '../composables/useAppLocale'
import { useRecentPlayers } from '../composables/useRecentPlayers'
import { useFavorites } from '../composables/useFavorites'
import { useSteamNews } from '../composables/useSteamNews'
import { useSuggestedPlayers } from '../composables/useSuggestedPlayers'
import { timeAgo, formatDate } from '../utils/format'
import { newsExcerpt } from '../utils/steamContent'
import SearchBox from '../components/SearchBox.vue'
import PlayerLinkCard from '../components/PlayerLinkCard.vue'
import ProductTour from '../components/ProductTour.vue'

const { t, intlLocale } = useAppLocale()

const { recents } = useRecentPlayers()
const { favorites } = useFavorites()
const { data: newsItems, loading: newsLoading } = useSteamNews()
const { players: suggestedPlayers } = useSuggestedPlayers()

/** Homepage only teases the 3 most recent — the full list lives on /updates. */
const MAX_UPDATES_SHOWN = 3

/** Desktop shows a max of 4 — older visits live in localStorage, not on the landing page. */
const MAX_RECENTS_SHOWN = 4
</script>

<template>
  <div class="landing">
    <p class="eyebrow">{{ t('home.eyebrow') }}</p>
    <h1>{{ t('home.heading') }}</h1>
    <p class="muted lede">
      {{ t('home.tagline') }}
    </p>
    <RouterLink to="/updates" class="updates-note">{{ t('home.viewUpdates') }} →</RouterLink>
    <SearchBox class="hero-search" />

    <section v-if="favorites.length" class="group">
      <h2>
        <svg class="star-icon" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M10 1.6l2.47 5.24 5.78.68-4.28 4.02 1.15 5.72L10 14.4l-5.12 2.86 1.15-5.72L1.75 7.52l5.78-.68L10 1.6z"
            fill="currentColor"
          />
        </svg>
        {{ t('home.favorites') }}
      </h2>
      <div class="grid">
        <PlayerLinkCard
          v-for="(f, i) in favorites"
          :key="f.account_id"
          :account-id="f.account_id"
          :personaname="f.personaname"
          :avatarfull="f.avatarfull"
          :style="{ animationDelay: `${Math.min(i, 8) * 40}ms` }"
        />
      </div>
    </section>

    <section class="group">
      <h2>{{ t('home.recentlyViewed') }}</h2>
      <div v-if="recents.length" class="grid">
        <PlayerLinkCard
          v-for="(r, i) in recents.slice(0, MAX_RECENTS_SHOWN)"
          :key="r.account_id"
          :account-id="r.account_id"
          :personaname="r.personaname"
          :avatarfull="r.avatarfull"
          :sub="timeAgo(r.visited_at / 1000, intlLocale)"
          :style="{ animationDelay: `${Math.min(i, 8) * 40}ms` }"
        />
      </div>
      <p v-else class="muted empty-note">{{ t('home.recentlyViewedEmpty') }}</p>
    </section>

    <section v-if="suggestedPlayers.length" class="group">
      <h2>{{ t('home.suggestedPlayers') }}</h2>
      <p class="muted suggested-note">{{ t('home.suggestedPlayersDesc') }}</p>
      <div class="grid">
        <PlayerLinkCard
          v-for="(p, i) in suggestedPlayers"
          :key="p.account_id"
          :account-id="String(p.account_id)"
          :personaname="p.name ?? p.personaname"
          :avatarfull="p.avatarfull"
          :sub="p.team_name ?? undefined"
          :style="{ animationDelay: `${Math.min(i, 8) * 40}ms` }"
        />
      </div>
    </section>

    <section class="group">
      <div class="group-header">
        <h2>{{ t('home.latestUpdates') }}</h2>
        <RouterLink to="/updates" class="show-all-link">{{ t('home.showAllUpdates') }} →</RouterLink>
      </div>
      <ul v-if="newsItems?.length" class="updates-list">
        <li v-for="item in newsItems.slice(0, MAX_UPDATES_SHOWN)" :key="item.gid" class="card update-entry">
          <h3 class="update-heading"><RouterLink to="/updates" class="update-title">{{ item.title }}</RouterLink></h3>
          <div class="muted update-date">{{ formatDate(item.date, intlLocale) }}</div>
          <p class="update-excerpt">{{ newsExcerpt(item.contents, 140) }}</p>
          <a :href="item.url" target="_blank" rel="noopener" class="update-link">{{ t('updates.readMore') }} →</a>
        </li>
      </ul>
      <p v-else-if="!newsLoading" class="muted empty-note">{{ t('home.latestUpdatesEmpty') }}</p>
    </section>

    <ProductTour />
  </div>
</template>

<style scoped>
.landing {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding-top: 56px;
  padding-bottom: var(--space-8);
  text-align: center;
}

.landing h1 {
  margin: 0;
  font: 700 clamp(2rem, 3vw + 1rem, var(--text-2xl))/1.1 var(--font-display);
  color: var(--ink);
}

.landing .lede {
  max-width: 34em;
  font-size: var(--text-md);
  color: var(--ink-2);
}

.updates-note {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-weight: var(--weight-bold);
}

.hero-search {
  width: 100%;
  max-width: 520px;
  margin-top: 6px;
}

.hero-search :deep(input),
.hero-search :deep(button) {
  min-height: 48px;
  font-size: 16px;
}

.group {
  margin-top: 44px;
  width: 100%;
  text-align: left;
}

.group h2 {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.show-all-link {
  font-size: var(--text-sm);
  color: var(--accent);
  white-space: nowrap;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.show-all-link:hover {
  opacity: 0.8;
}

.star-icon {
  width: 13px;
  height: 13px;
  color: var(--gold);
}

.empty-note {
  margin-top: var(--space-2);
}

.suggested-note {
  margin-top: var(--space-2);
  margin-bottom: var(--space-3);
  font-size: var(--text-sm);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--space-3);
}

.grid :deep(.player-link) {
  animation: card-in var(--duration-normal) var(--ease-out) both;
}

.updates-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-3);
  list-style: none;
  padding: 0;
  margin: 0;
}

.update-entry {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.update-heading {
  margin: 0;
  font: 800 var(--text-base)/1.35 var(--font-body);
}

.update-title {
  font-weight: var(--weight-semibold);
  color: var(--ink);
}

.update-title:hover {
  color: var(--accent);
}

.update-date {
  font-size: var(--text-sm);
}

.update-excerpt {
  margin-top: var(--space-2);
  color: var(--ink-2);
  font-size: var(--text-sm);
}

.update-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-top: auto;
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--accent);
}

.update-link:hover {
  text-decoration: underline;
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .grid :deep(.player-link) {
    animation: none;
  }
}
</style>
