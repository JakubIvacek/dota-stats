import { computed, ref, watchEffect, type Ref } from 'vue'

// Globálny počet bežiacich useAsync požiadaviek — pohania top-of-page
// progress bar, nech je vidno aj OpenDota latenciu, nielen prechod medzi routami.
//
// `rawPendingCount` drží skutočnú hodnotu; `pendingCount` je len jej reaktívna
// projekcia. Dôležité: vnútri watchEffect nižšie sa do `pendingCount.value`
// vždy len ZAPISUJE (nikdy `pendingCount.value++`) — čítanie vlastnej hodnoty
// v synchrónnej (trackovanej) časti watchEffect by naň effect nabindovalo ako
// závislosť a zápis by ho okamžite znova spustil → nekonečná slučka.
let rawPendingCount = 0
const pendingCount = ref(0)

export function useGlobalLoading() {
  return computed(() => pendingCount.value > 0)
}

/**
 * Spustí async loader a vystaví data/loading/error. Loader beží v rámci
 * watchEffect, takže sa automaticky re-spustí, keď sa zmení reaktívna
 * závislosť použitá vnútri (napr. route param).
 */
export function useAsync<T>(loader: () => Promise<T>) {
  const data = ref<T | null>(null) as Ref<T | null>
  const loading = ref(true)
  const error = ref<string | null>(null)
  // Each run gets a sequence number; a slower, older run never overwrites a
  // newer one (e.g. /player/A → /player/B while A is still loading).
  let seq = 0

  watchEffect(async () => {
    const run = ++seq
    loading.value = true
    error.value = null
    // Drop the previous result so a reused component never shows the old
    // entity's data under the new one, even if the new load fails.
    data.value = null
    rawPendingCount++
    pendingCount.value = rawPendingCount
    try {
      const result = await loader()
      if (run === seq) data.value = result
    } catch (e) {
      if (run === seq) error.value = e instanceof Error ? e.message : String(e)
    } finally {
      if (run === seq) loading.value = false
      rawPendingCount--
      pendingCount.value = rawPendingCount
    }
  })

  return { data, loading, error }
}
