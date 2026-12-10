<script setup lang="ts">
import RankBadge from './RankBadge.vue'

defineProps<{
  accountId: string
  personaname: string
  avatarfull: string
  sub?: string
  rankTier?: number | null
}>()
</script>

<template>
  <RouterLink :to="`/player/${accountId}`" class="card card--interactive player-link">
    <img :src="avatarfull" alt="" width="56" height="32" />
    <div class="player-info">
      <div class="player-name">
        <RankBadge v-if="rankTier" :rank-tier="rankTier" />
        {{ personaname }}
      </div>
      <div v-if="sub" class="muted small">{{ sub }}</div>
    </div>
    <span class="chevron" aria-hidden="true">→</span>
  </RouterLink>
</template>

<style scoped>
.player-link {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  padding: 10px 14px;
  color: var(--ink);
  text-align: left;
}

.player-info {
  min-width: 0;
  flex: 1;
}

.chevron {
  flex-shrink: 0;
  color: var(--muted);
  transition: color var(--duration-fast) var(--ease-out), transform var(--duration-fast) var(--ease-out);
}

.player-link:hover .chevron,
.player-link:focus-visible .chevron {
  color: var(--accent);
  transform: translateX(2px);
}

@media (prefers-reduced-motion: reduce) {
  .chevron {
    transition: none;
  }
}

/* Slanted portrait slot, same diagonal as the river and hero chips. */
.player-link img {
  flex: none;
  width: 56px;
  height: 32px;
  object-fit: cover;
  clip-path: polygon(var(--slant) 0, 100% 0, calc(100% - var(--slant)) 100%, 0 100%);
}

.player-name {
  font-weight: var(--weight-bold);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 140px;
}

.small {
  font-size: var(--text-sm);
}
</style>
