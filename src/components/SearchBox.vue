<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { extractAccountId } from '../utils/accountId'

const { t } = useI18n()
const router = useRouter()
const query = ref('')
const submitting = ref(false)

async function submit() {
  const q = query.value.trim()
  if (!q || submitting.value) return
  query.value = ''
  submitting.value = true
  try {
    // Číselné ID, alebo ID vytiahnuté z prilepeného profilového linku
    // (Steam/Dotabuff/OpenDota/Stratz), berieme rovno ako account ID —
    // OpenDota /search je nespoľahlivý, takže priama navigácia je istejšia.
    const accountId = extractAccountId(q)
    if (accountId) {
      await router.push(`/player/${accountId}`)
    } else {
      await router.push({ name: 'search', query: { q } })
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <form class="search" @submit.prevent="submit">
    <svg class="icon" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="9" cy="9" r="6.25" fill="none" stroke="currentColor" stroke-width="1.6" />
      <line x1="13.6" y1="13.6" x2="18" y2="18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    </svg>
    <input
      v-model="query"
      type="search"
      :placeholder="t('searchbox.placeholder')"
      :aria-label="t('searchbox.ariaLabel')"
    />
    <button type="submit" :disabled="submitting" :class="{ pending: submitting }">
      <span v-if="submitting" class="spinner" aria-hidden="true" />
      <span :class="{ 'sr-only': submitting }">{{ t('searchbox.submit') }}</span>
    </button>
  </form>
</template>

<style scoped>
.search {
  position: relative;
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--surface);
  border: 1px solid var(--control-border);
  border-radius: 8px;
  padding: 2px;
  transition: border-color var(--duration-fast) var(--ease-out);
}

/* The ring sits on the whole field, not inside it on the bare input. */
.search:focus-within {
  border-color: var(--river-strong);
  outline: var(--focus-ring);
  outline-offset: 2px;
  box-shadow: var(--focus-halo);
}

.icon {
  flex-shrink: 0;
  width: 16px;
  height: 16px;
  margin-left: 10px;
  color: var(--muted);
  pointer-events: none;
}

input {
  background: transparent;
  border: none;
  color: var(--ink);
  min-height: 40px;
  padding: 0 8px;
  font: inherit;
  width: 200px;
  min-width: 0;
  flex: 1;
}

input::placeholder {
  color: var(--faint);
}

input:focus,
input:focus-visible {
  outline: none !important;
  box-shadow: none !important;
}

button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-height: 40px;
  padding: 0 16px;
  background: var(--river);
  border: none;
  border-radius: var(--radius-md);
  color: var(--river-ink);
  font: 800 var(--text-base) var(--font-body);
  cursor: pointer;
}

button:hover {
  background: #9fe2f1;
}

button:disabled {
  cursor: default;
  opacity: 0.85;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

.spinner {
  width: 0.95em;
  height: 0.95em;
  border: 2px solid rgba(8, 25, 30, 0.3);
  border-top-color: var(--river-ink);
  border-radius: 50%;
  animation: search-spin 0.7s linear infinite;
}

@keyframes search-spin {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .spinner { animation-duration: 1.4s; }
}
</style>
