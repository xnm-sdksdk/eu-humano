<script setup>
import { nextTick, onBeforeUnmount, onMounted, useTemplateRef, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import ensino from '@/data/capitulo_ensino.json'
import trabalho from '@/data/capitulo_trabalho.json'
import { useGameStateStore } from '@/stores/gameState'

const game = useGameStateStore()
const router = useRouter()
const dialog = useTemplateRef('dialog')
const route = useRoute()
const missionId = computed(() => route.params.id)
const mission = computed(() => {
  const id = missionId.value
  if (!id) return null
  const chapters = [ensino, trabalho]
  for (const data of chapters) {
    const node = (data.nos ?? []).find((no) => no.nodeId === id)
    if (node) return node
  }
  return null
})

const chapterLabel = computed(() => {
  const id = mission.value?.nodeId
  if (!id) return ''
  if (id.startsWith('ENS')) return 'Capítulo 1 · Ensino'
  if (id.startsWith('TRAB')) return 'Capítulo 2 · Trabalho'
  return ''
})

const rules = computed(() => [
  { label: 'Afirmação bem classificada', value: `+${game.scoring.correctClaim} pts` },
  { label: 'Expressão típica de IA marcada', value: `+${game.scoring.correctExpression} pts` },
  { label: 'Falso positivo', value: `${game.scoring.falsePositive} pts` },
])

const onKeydown = (event) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    router.push('/base')
  }
}

onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  await nextTick()
  dialog.value?.focus()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <GameScreen nav modal active-screen="base">
    <!-- The base screen behind, dimmed -->
    <div class="mx-auto flex w-full max-w-[720px] flex-col gap-3 py-8" inert aria-hidden="true">
      <div v-for="n in 5" :key="n" class="h-16 bg-bg-surface" />
    </div>

    <div class="fixed inset-0 z-30 flex items-center justify-center bg-bg-base/80 p-5">
      <div
        ref="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="alert-title"
        aria-describedby="alert-summary"
        tabindex="-1"
        class="w-[560px] max-w-full outline-none"
      >
        <AppWindow
          body-class="p-0"
          title="Alerta de missão"
          subtitle="prioridade 1"
          class="max-h-[calc(100dvh-40px)]"
        >
          <div class="flex flex-col gap-6 p-7">
            <div class="flex items-center gap-2.5">
              <BaseIcon name="radio" class="text-red-text" />
              <p class="flex-1 text-red-text mono-label">Nova transmissão</p>
              <p class="text-text-muted mono-meta">{{ chapterLabel }}</p>
            </div>

            <h1 id="alert-title" class="text-red-text display-m text-shadow-red-glow">
              {{ mission?.title }}
            </h1>

            <p id="alert-summary" class="text-text-secondary mono-body">{{ mission?.text }}</p>

            <dl class="flex flex-col border border-line-hair" aria-label="Pontuação e requisitos">
              <div
                v-for="rule in rules"
                :key="rule.label"
                class="flex items-center justify-between gap-2 border-b border-line-hair px-4 py-2.5 last:border-b-0"
              >
                <dt class="text-text-secondary mono-label">{{ rule.label }}</dt>
                <dd class="text-text-primary mono-label">{{ rule.value }}</dd>
              </div>
            </dl>

            <p class="flex items-center gap-2 text-text-muted mono-meta">
              <BaseIcon name="folder" />
              Três relatórios do arquivo podem servir de fonte.
            </p>

            <div class="flex flex-wrap items-center justify-end gap-3">
              <BaseButton variant="link" to="/base">Voltar à base</BaseButton>
              <BaseButton icon="arrow-right" to="`/mission/${missionId}`"
                >Iniciar análise</BaseButton
              >
            </div>
          </div>
        </AppWindow>
      </div>
    </div>
  </GameScreen>
</template>
