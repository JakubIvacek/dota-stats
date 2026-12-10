<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { getPlayer, getWinLoss, rankTierName } from '../api/opendota'
import { useAsync } from '../composables/useAsync'
import { useRecentPlayers } from '../composables/useRecentPlayers'
import { useFavorites } from '../composables/useFavorites'
import { useAppLocale } from '../composables/useAppLocale'
import Skeleton from '../components/Skeleton.vue'
import RankBadge from '../components/RankBadge.vue'

const route = useRoute()
const { t } = useAppLocale()
const accountId = computed(() => String(route.params.accountId))

const { data: player, loading, error } = useAsync(() => getPlayer(accountId.value))
// All-time W/L for the river spine. Same cached endpoint the Overview uses.
const { data: wl, error: wlError } = useAsync(() => getWinLoss(accountId.value))

const spine = computed(() => {
  const win = wl.value?.win ?? 0
  const lose = wl.value?.lose ?? 0
  const games = win + lose
  if (!games) return null
  const pct = (win / games) * 100
  return { win, lose, games, pct, up: pct >= 50, delta: Math.abs(pct - 50).toFixed(1) }
})

const { record } = useRecentPlayers()
watchEffect(() => {
  if (player.value) record(player.value)
})

const { isFavorite, toggle } = useFavorites()
</script>

<template>
  <section v-if="loading" class="band band--loading" aria-busy="true">
    <div class="band-inner">
      <div class="who">
        <Skeleton variant="block" width="92px" height="60px" />
        <Skeleton variant="line" width="220px" />
      </div>
    </div>
  </section>
  <template v-else-if="error">
    <h1>{{ t('notFound.loadError') }}</h1>
    <div class="error-box">{{ t('player.errorLoad', { error }) }}</div>
  </template>

  <template v-else-if="player">
    <section class="band" aria-labelledby="player-name">
      <!-- The river: light bank (wins) · cyan river · violet bank (losses). -->
      <svg class="river" viewBox="0 0 1280 300" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="0,0 700,0 800,300 0,300" fill="#151d21" />
        <polygon points="770,0 1280,0 1280,300 870,300" fill="#17141f" />
        <polygon points="700,0 770,0 870,300 800,300" fill="#0f2b34" />
        <path d="M700 0L800 300" stroke="#e8f0f2" stroke-opacity=".55" stroke-width="2" vector-effect="non-scaling-stroke" />
        <path d="M735 0L835 300" stroke="#6fd0e6" stroke-width="3" vector-effect="non-scaling-stroke" />
        <path d="M770 0L870 300" stroke="#7d68b3" stroke-width="2" vector-effect="non-scaling-stroke" />
      </svg>
      <span class="ghost ghost--w" aria-hidden="true">WINS</span>
      <span class="ghost ghost--l" aria-hidden="true">LOSSES</span>

      <div class="band-inner">
        <div class="band-main">
          <div class="who">
            <img v-if="player.profile" :src="player.profile.avatarfull" alt="" class="avatar" width="92" height="60" />
            <RankBadge :rank-tier="player.rank_tier" size="lg" />
            <div class="who-text">
              <div class="name-row">
                <h1 id="player-name">
                  {{ player.profile?.personaname ?? t('common.playerFallback', { id: accountId }) }}
                </h1>
                <button
                  v-if="player.profile"
                  type="button"
                  class="star"
                  :class="{ active: isFavorite(accountId) }"
                  :aria-pressed="isFavorite(accountId)"
                  :aria-label="isFavorite(accountId) ? t('player.removeFavorite') : t('player.addFavorite')"
                  :title="isFavorite(accountId) ? t('player.removeFavorite') : t('player.addFavorite')"
                  @click="toggle(player)"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
                      :fill="isFavorite(accountId) ? 'currentColor' : 'none'"
                      stroke="currentColor"
                      stroke-width="1.7"
                    />
                  </svg>
                </button>
              </div>
              <span class="rank-chip"><span aria-hidden="true">◆</span>{{ rankTierName(player.rank_tier) }}</span>
            </div>
          </div>
          <nav class="tabs" :aria-label="t('player.sectionsNav')">
            <RouterLink :to="`/player/${accountId}`" exact-active-class="active">{{ t('player.tabOverview') }}</RouterLink>
            <RouterLink :to="`/player/${accountId}/matches`" exact-active-class="active">{{ t('player.tabMatches') }}</RouterLink>
            <RouterLink :to="`/player/${accountId}/heroes`" exact-active-class="active">{{ t('player.tabHeroes') }}</RouterLink>
          </nav>
        </div>

        <!-- River spine: winrate, delta vs 50 %, W/L and the tally in one box. -->
        <div v-if="!spine && wlError" class="spine">
          <p class="spine-label">{{ t('dashboard.statWinrateAllTime') }}</p>
          <span class="spine-value">— %</span>
        </div>
        <div v-if="spine" class="spine">
          <p class="spine-label">{{ t('dashboard.statWinrateAllTime') }}</p>
          <div class="spine-head">
            <span class="spine-value">{{ spine.pct.toFixed(1) }} %</span>
            <span class="badge" :class="spine.up ? 'win' : 'loss'">
              <span aria-hidden="true">{{ spine.up ? '▲' : '▼' }}</span>
              {{ spine.up ? '+' : '−' }}{{ spine.delta }} {{ t('player.vsFifty') }}
            </span>
            <span class="muted">{{ spine.games }} {{ t('dashboard.gamesSuffix') }}</span>
          </div>
          <div class="tally-wrap">
            <span class="tally-tick" :style="{ left: `${spine.pct}%` }" aria-hidden="true">{{ spine.pct.toFixed(1) }} %</span>
            <div class="tally" role="img" :aria-label="t('player.tallyAria', { wins: spine.win, losses: spine.lose })">
              <div class="tally-w" :style="{ width: `${spine.pct}%` }" />
              <div class="tally-r" />
              <div class="tally-l" />
              <span class="tally-mid" />
            </div>
            <div class="tally-legend">
              <span class="wn">◀ {{ spine.win }} W</span>
              <span class="muted">50 %</span>
              <span class="ls">{{ spine.lose }} L ▶</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div v-if="!player.profile" class="status-note">
      <i18n-t keypath="player.unknownProfile">
        <template #tag><em>Expose Public Match Data</em></template>
      </i18n-t>
    </div>

    <RouterView v-else />
  </template>
</template>

<style scoped>
/* Full-bleed band: breaks out of main.container to span the viewport. */
.band {
  position: relative;
  overflow: hidden;
  margin: calc(-1 * var(--space-5)) calc(50% - 50vw) var(--space-5);
  background: var(--band);
  border-bottom: 1px solid var(--border);
}

.band--loading { min-height: 140px; }

.river {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.ghost {
  position: absolute;
  font: 800 112px/0.8 var(--font-display);
  letter-spacing: -0.02em;
  pointer-events: none;
  white-space: nowrap;
}

.ghost--w { left: 16px; bottom: -10px; color: #1c272c; }
.ghost--l { right: 12px; top: -12px; color: #231c30; }

.band-inner {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  padding: 26px var(--space-6) 22px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 400px;
  gap: 20px 40px;
  align-items: center;
}

.band-main { min-width: 0; }

.who {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 18px;
  min-width: 0;
}

.avatar {
  flex: none;
  width: 92px;
  height: 60px;
  object-fit: cover;
  clip-path: polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%);
}

.who-text { min-width: 0; }

.name-row {
  display: flex;
  align-items: center;
  gap: 2px;
}

.name-row h1 {
  margin: 0;
  overflow-wrap: anywhere;
}

.star {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  background: none;
  border: 0;
  color: var(--ink);
  cursor: pointer;
}

.star svg { width: 20px; height: 20px; }
.star:hover,
.star.active { color: var(--gold); }

.rank-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  padding: 4px 10px;
  border: 1px solid var(--control-border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: #e2e8e5;
  font: 800 var(--text-xs) var(--font-body);
  letter-spacing: var(--tracking-eyebrow);
  text-transform: uppercase;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 14px;
}

.tabs a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 14px;
  color: var(--ink-2);
  font-weight: var(--weight-semibold);
  border-bottom: 2px solid transparent;
}

.tabs a:hover { color: var(--ink); }

.tabs a.active {
  color: var(--ink);
  border-bottom-color: var(--river);
}

.spine {
  background: var(--river-soft);
  border: 2px solid var(--river);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
}

.spine-label,
.tally-tick,
.tally-legend {
  font: 700 var(--text-xs) var(--font-body);
  letter-spacing: var(--tracking-eyebrow);
  text-transform: uppercase;
}

.spine-label { color: var(--river-strong); }

.spine-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
  font-size: var(--text-sm);
}

.spine-value {
  font: 700 34px/1.2 var(--font-display);
}

.tally-wrap {
  position: relative;
  padding-top: 20px;
  margin-top: 12px;
}

.tally-tick {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  white-space: nowrap;
  color: var(--river-strong);
}

.tally {
  position: relative;
  display: flex;
  height: 14px;
  border: 1px solid var(--win-fill);
}

.tally-w { background: var(--win-fill); }
.tally-r { width: 3px; background: var(--river); }
.tally-l { flex: 1; background: var(--loss-fill); }

.tally-mid {
  position: absolute;
  left: 50%;
  top: -4px;
  bottom: -4px;
  width: 2px;
  margin-left: -1px;
  background: #050607;
}

.tally-legend {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 8px;
}

@media (max-width: 900px) {
  .band-inner { grid-template-columns: minmax(0, 1fr); }
  /* Stacked band: the stretched diagonal would cross the tabs and the spine,
     so on narrow screens the river becomes a three-strand edge instead. */
  .river,
  .ghost { display: none; }
  .band {
    border-bottom: 0;
    box-shadow: inset 0 -2px 0 var(--loss-fill), inset 0 -5px 0 var(--river), inset 0 -7px 0 var(--win-fill);
  }
}

@media (max-width: 760px) {
  .band { margin-top: calc(-1 * var(--space-4)); }
  .band-inner { padding: 18px var(--space-4); }
  .ghost { font-size: 56px; }
  .avatar {
    width: 72px;
    height: 48px;
    clip-path: polygon(11px 0, 100% 0, calc(100% - 11px) 100%, 0 100%);
  }
  .name-row h1 { font-size: 24px; }
  .tabs a { padding: 0 10px; }
}
</style>
