<script setup>
import { computed } from 'vue'
import { useMissionStore } from '@/stores/mission'
import { useStoryStore } from '@/stores/story'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { useRoute } from 'vue-router'

const missionStore = useMissionStore()
const story = useStoryStore()
const route = useRoute()
const missionId = computed(() => route.params.id)
const mission = computed(() => story.dilemmaById(missionId.value))
const verdicts = computed(() => missionStore.missionResults[missionId.value] ?? {})

const results = computed(() => {
  if (!mission.value?.claims) return []
  return mission.value.claims.map((claim, index) => {
    const userVerdict = verdicts.value[claim.id]
    const correctVerdict = claim.verdict
    const right = userVerdict === correctVerdict
    return {
      number: String(index + 1).padStart(2, '0'),
      text: claim.text,
      note: right ? 'marcaste correta' : `marcaste ${userVerdict} · ${claim.note}`,
      right,
      points: right ? '+20' : '−10',
    }
  })
})

const correctCount = computed(() => results.value.filter((r) => r.right).length)
const totalCount = computed(() => results.value.length)

const totalPoints = computed(
  () => correctCount.value * 20 - (totalCount.value - correctCount.value) * 10,
)

const missionContext = computed(() => {
  if (!mission.value) return 'Resultado'
  const num = mission.value.nodeId?.split('_').pop() || ''
  return `Missão ${num} · Resultado`
})
</script>

<template>
  <GameScreen :context="missionContext">
    <h1 class="sr-only">{{ missionContext }}</h1>

    <div class="flex min-h-0 flex-1 gap-5 p-5">
      <AppWindow body-class="p-0" title="Relatório" subtitle="revisão" class="min-w-0 flex-1">
        <div class="flex flex-1 flex-col gap-6 px-8 py-6">
          <header class="flex flex-col gap-2">
            <p class="text-text-muted mono-meta">Análise submetida</p>
            <h2 class="text-red-text display-m">
              {{ correctCount }} de {{ totalCount }} afirmações certas
            </h2>
          </header>

          <ol class="flex flex-col gap-2" aria-label="Afirmações classificadas">
            <li
              v-for="result in results"
              :key="result.number"
              class="flex gap-4 border-b border-line-hair px-4 py-3.5"
              :class="{ 'bg-state-halluc-tint': !result.right }"
            >
              <BaseIcon
                :name="result.right ? 'check' : 'x'"
                :class="result.right ? 'text-state-valid' : 'text-state-halluc'"
              />
              <div class="flex min-w-0 flex-1 flex-col gap-1">
                <p class="text-text-primary mono-body">{{ result.text }}</p>
                <p
                  class="mono-meta"
                  :class="result.right ? 'text-text-muted' : 'text-state-halluc'"
                >
                  {{ result.note }}
                </p>
              </div>
              <span class="text-text-primary mono-label">{{ result.points }} pontos</span>
            </li>
          </ol>

          <div class="mt-auto flex flex-wrap items-center gap-3">
            <BaseButton variant="outline" :to="`/mission/${missionId}`">Repetir Missão</BaseButton>
            <BaseButton icon="arrow-right" to="/base">Voltar à base</BaseButton>
          </div>
        </div>
      </AppWindow>

      <AppWindow body-class="p-0" title="Pontuação" subtitle="missão" class="w-[400px] shrink-0">
        <div class="flex flex-col gap-7 p-6">
          <section>
            <h3 class="text-text-muted mono-meta">Pontos de integridade</h3>
            <p class="text-red-text display-xl">
              {{ totalPoints >= 0 ? '+' : '' }}{{ totalPoints }}
            </p>
          </section>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
