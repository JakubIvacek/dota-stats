<script setup lang="ts">
import { computed } from 'vue'
import { winratePct } from '../utils/format'

/** Winrate as a number + ▲/▼ delta vs 50 % + a "rope" pulled across the
 * river tick: light toward the win bank, violet toward the loss bank.
 * The rope saturates at ±15 pp so long lists stay comparable by eye. */
const props = defineProps<{
  win: number
  games: number
}>()

const SATURATE_PP = 15

const pct = computed(() => (props.games ? (props.win / props.games) * 100 : 0))
const isWin = computed(() => pct.value >= 50)
const delta = computed(() => Math.abs(pct.value - 50).toFixed(1))
const pull = computed(() => Math.min((Math.abs(pct.value - 50) / SATURATE_PP) * 50, 50))
</script>

<template>
  <div class="wr">
    <span class="wr-value">
      {{ winratePct(win, games) }} %
      <span v-if="games" class="wr-delta" :class="isWin ? 'wn' : 'ls'">
        <span aria-hidden="true">{{ isWin ? '▲' : '▼' }}</span>
        {{ isWin ? '+' : '−' }}{{ delta }}
      </span>
    </span>
    <span class="rope" :class="{ empty: !games }" aria-hidden="true">
      <i v-if="games" :class="isWin ? 'pull-w' : 'pull-l'" :style="{ width: `${pull}%` }" />
    </span>
  </div>
</template>

<style scoped>
.wr {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.wr-value {
  min-width: 4rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.wr-delta {
  display: block;
  font-size: var(--text-xs);
  line-height: 1.2;
  font-weight: var(--weight-bold);
}

/* Banks: faint light on the win side, faint violet on the loss side. */
.rope {
  position: relative;
  display: block;
  flex: none;
  width: 96px;
  height: 10px;
  background: linear-gradient(90deg, #1d3038 50%, #1d1733 50%);
}

/* The river tick at 50 %. */
.rope::before {
  content: '';
  position: absolute;
  left: 50%;
  top: -5px;
  bottom: -5px;
  width: 2px;
  margin-left: -1px;
  background: var(--river);
  z-index: 2;
}

.rope i {
  position: absolute;
  top: 2px;
  bottom: 2px;
  z-index: 1;
  transition: width var(--duration-normal) var(--ease-out);
}

.rope.empty { opacity: 0.4; }

.pull-w { right: 50%; background: var(--win-fill); }
.pull-l { left: 50%; background: var(--loss-fill); }

@media (max-width: 760px) {
  .rope { width: 64px; }
}
</style>
