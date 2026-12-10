<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <nav class="legal-tabs" :aria-label="t('app.footer.navLabel')">
    <RouterLink to="/terms" active-class="active">{{ t('app.footer.terms') }}</RouterLink>
    <RouterLink to="/privacy" active-class="active">{{ t('app.footer.privacy') }}</RouterLink>
  </nav>
</template>

<style scoped>
.legal-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: var(--space-5);
  border-bottom: 1px solid var(--border);
}

.legal-tabs a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 14px;
  color: var(--ink-2);
  font-weight: var(--weight-semibold);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}

.legal-tabs a:hover { color: var(--ink); }

.legal-tabs a.active {
  color: var(--ink);
  border-bottom-color: var(--river);
}
</style>
