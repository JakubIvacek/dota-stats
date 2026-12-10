<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Analytics } from '@vercel/analytics/vue'
import { ACCOUNT_ID } from './config'
import { SUPPORTED_LOCALES, persistLocale, type LocaleCode } from './i18n'
import SearchBox from './components/SearchBox.vue'
import TopProgressBar from './components/TopProgressBar.vue'

const { t, locale } = useI18n()

function onLocaleChange(e: Event) {
  const code = (e.target as HTMLSelectElement).value as LocaleCode
  locale.value = code
  persistLocale(code)
}
</script>

<template>
  <TopProgressBar />

  <header class="topbar">
    <div class="container topbar-inner">
      <RouterLink to="/" class="brand">
        <img class="mark" src="/logo/logo.svg" alt="" width="30" height="30" />
        Dota Stats
      </RouterLink>
      <nav class="main-nav" :aria-label="t('app.nav.label')">
        <RouterLink v-if="ACCOUNT_ID" :to="`/player/${ACCOUNT_ID}`">{{ t('app.nav.profile') }}</RouterLink>
        <RouterLink to="/leaderboard">{{ t('app.nav.leaderboards') }}</RouterLink>
        <RouterLink to="/updates">{{ t('app.nav.updates') }}</RouterLink>
      </nav>
      <div class="topbar-actions">
        <!-- Always shown, including on the homepage — keeps the header the same
             width/height across every route instead of it resizing on navigation. -->
        <SearchBox class="topbar-search" />
        <div class="locale-wrap">
          <svg class="locale-icon" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.4" />
            <ellipse cx="10" cy="10" rx="3.4" ry="8" fill="none" stroke="currentColor" stroke-width="1.4" />
            <line x1="2" y1="10" x2="18" y2="10" stroke="currentColor" stroke-width="1.4" />
          </svg>
          <select
            class="locale-select"
            :value="locale"
            :title="SUPPORTED_LOCALES.find((l) => l.code === locale)?.label"
            aria-label="Language"
            @change="onLocaleChange"
          >
            <option v-for="l in SUPPORTED_LOCALES" :key="l.code" :value="l.code" :title="l.label">
              {{ l.code.toUpperCase() }}
            </option>
          </select>
          <svg class="locale-chev" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" />
          </svg>
        </div>
      </div>
    </div>
  </header>

  <main class="container">
    <RouterView />
  </main>

  <footer class="footer">
    <div class="container footer-inner">
      <RouterLink to="/" class="footer-brand">
        <img class="footer-mark" src="/logo/logo.svg" alt="" width="20" height="20" />
        Dota Stats
      </RouterLink>

      <i18n-t keypath="app.footer.disclaimer" tag="p" class="footer-disclaimer">
        <template #link>
          <a href="https://www.opendota.com/" target="_blank" rel="noopener">OpenDota API</a>
        </template>
      </i18n-t>

      <nav class="footer-links" :aria-label="t('app.footer.navLabel')">
        <a href="https://github.com/JakubIvacek/Dota_app" target="_blank" rel="noopener">{{ t('app.footer.github') }}</a>
        <RouterLink to="/terms">{{ t('app.footer.terms') }}</RouterLink>
        <RouterLink to="/privacy">{{ t('app.footer.privacy') }}</RouterLink>
      </nav>

      <span class="footer-copy muted">© {{ new Date().getFullYear() }} byKeno</span>
    </div>
  </footer>

  <Analytics />
</template>

<style scoped>
.topbar {
  background: var(--page);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
}

.topbar-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding-top: 10px;
  padding-bottom: 10px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
  font: 700 17px var(--font-display);
  color: var(--ink);
}

.brand:hover { color: var(--ink); }

.mark {
  width: 30px;
  height: 30px;
  display: block;
}

.main-nav {
  display: flex;
  gap: 2px;
}

.main-nav a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  color: var(--ink-2);
  font-weight: var(--weight-semibold);
  border-bottom: 2px solid transparent;
}

.main-nav a:hover { color: var(--ink); }

.main-nav a.router-link-active {
  color: var(--ink);
  border-bottom-color: var(--river);
}

.topbar-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
  flex: 0 1 470px;
  min-width: 0;
}

.topbar-search {
  flex: 1 1 auto;
  min-width: 0;
}

.locale-wrap {
  position: relative;
  display: flex;
  align-items: center;
  flex: none;
}

.locale-icon,
.locale-chev {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ink);
  pointer-events: none;
}

.locale-icon { left: 12px; width: 16px; height: 16px; }
.locale-chev { right: 12px; width: 12px; height: 12px; }

.locale-select {
  appearance: none;
  min-height: 46px;
  padding: 0 32px 0 36px;
  background: var(--surface);
  border: 1px solid var(--control-border);
  border-radius: 8px;
  color: var(--ink);
  font: 800 var(--text-sm) var(--font-body);
  letter-spacing: var(--tracking-wide);
  cursor: pointer;
}

.locale-select:hover { background: var(--surface-3); }

@media (max-width: 760px) {
  .topbar-inner { column-gap: 10px; }
  .brand { font-size: 15px; }
  .main-nav { margin-left: auto; }
  .main-nav a { padding: 0 8px; }
  .topbar-actions {
    flex: 1 1 100%;
    margin-left: 0;
  }
  .topbar-search :deep(input) { width: auto; }
}

.footer {
  border-top: 1px solid var(--border);
  background: var(--page);
  margin-top: var(--space-8);
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 20px;
  padding-top: 14px;
  padding-bottom: 14px;
  font-size: var(--text-sm);
}

.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  font: 700 var(--text-sm) var(--font-display);
  color: var(--ink);
}

.footer-brand:hover { color: var(--ink); }

.footer-mark {
  width: 20px;
  height: 20px;
  display: block;
}

.footer-disclaimer {
  flex: 1 1 260px;
  margin: 0;
  color: var(--muted);
  line-height: 1.5;
}

.footer-disclaimer a {
  color: var(--river-strong);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 18px;
}

.footer-links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--ink-2);
  font-weight: var(--weight-semibold);
  border-bottom: 2px solid transparent;
}

.footer-links a:hover { color: var(--ink); }

.footer-links a.router-link-active {
  color: var(--ink);
  border-bottom-color: var(--river);
}

.footer-copy {
  color: var(--muted);
}
</style>
