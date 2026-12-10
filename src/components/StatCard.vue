<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string
    sub?: string
    /** Farba hodnoty — win/loss nesie informáciu (nad/pod 50 %…), default je neutrálna. */
    tone?: 'default' | 'win' | 'loss' | 'accent'
    /** lg — jeden „featured“ stat na stránke (napr. all-time winrate), nech
     * hierarchia štyroch čísel v rade nie je štyri rovnaké krabičky. */
    size?: 'md' | 'lg'
    /** W/L odznak vedľa hodnoty — nech výhra/prehra nie je nesená len farbou. */
    showBadge?: boolean
  }>(),
  { tone: 'default', size: 'md', showBadge: false },
)
</script>

<template>
  <div class="card stat" :class="size">
    <div class="label">{{ label }}</div>
    <div class="value-row">
      <div class="value" :class="tone">{{ value }}</div>
      <span v-if="showBadge && (tone === 'win' || tone === 'loss')" class="badge" :class="tone">
        {{ tone === 'win' ? 'W' : 'L' }}
      </span>
    </div>
    <div v-if="sub" class="sub">{{ sub }}</div>
  </div>
</template>

<style scoped>
.stat {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: var(--space-3) var(--space-5);
}

.stat.lg {
  padding: var(--space-5) var(--space-6);
  background: var(--river-soft);
  border: 2px solid var(--river);
}

.label {
  font: 700 var(--text-xs) var(--font-body);
  text-transform: uppercase;
  letter-spacing: var(--tracking-eyebrow);
  color: var(--muted);
}

.value-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.value {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 700;
  line-height: 1.2;
  margin: 6px 0 4px;
  font-variant-numeric: tabular-nums;
}

.stat.lg .value {
  font-size: var(--text-2xl);
  margin-top: var(--space-1);
}

.value.win { color: var(--win); }
.value.loss { color: var(--loss); }
.value.accent { color: var(--accent); }

.sub {
  font-size: var(--text-sm);
  color: var(--ink-2);
  white-space: pre-line;
}
</style>
