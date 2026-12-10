<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import SearchBox from '../components/SearchBox.vue'

const { t } = useI18n()
</script>

<template>
  <section class="not-found">
    <p class="code" aria-hidden="true">404</p>
    <h1>{{ t('notFound.title') }}</h1>
    <p class="muted">{{ t('notFound.text') }}</p>
    <SearchBox class="nf-search" />
    <RouterLink to="/" class="btn btn-ghost">{{ t('notFound.home') }}</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
  max-width: 560px;
  margin: var(--space-10) auto;
}

.code {
  font: 800 96px/0.9 var(--font-display);
  color: #1c272c;
  -webkit-text-stroke: 2px var(--river);
}

.nf-search {
  width: 100%;
}
</style>
