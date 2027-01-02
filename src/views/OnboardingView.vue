<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { useGameStateStore } from '@/stores/gameState'
import { useStoryStore } from '@/stores/story'

const DIALOGUE = [
  'Não temos muito tempo, por isso vou ser direto.',
  'O Sistema escreve tudo: leis, notícias, manuais escolares. Ninguém confirma nada.',
  'Nós confirmamos. Vais trabalhar com uma IA nossa. É útil, mas inventa coisas.',
]
const CALL =
  'Cada relatório que verificares torna-a mais fiável. Cada erro que deixares passar, ela aprende também.'

const BOOT = [
  { text: 'modelo de linguagem carregado', ok: true },
  { text: 'arquivo de relatórios: vazio', ok: true },
  { text: 'verificação de fontes: desligada', ok: false },
  { text: 'taxa de alucinação medida', ok: true },
]

const RATE = computed(() => Math.round(gameState.hallucinationRate * 100))
const BLOCKS = 20
const filled = computed(() => Math.round((RATE.value / 100) * BLOCKS))

// Lines shown so far: the three lines of dialogue, then the call to action
const shown = ref(1)
const total = DIALOGUE.length + 1
const done = computed(() => shown.value >= total)
const start = useTemplateRef('start')
const explainOpen = ref(false)

const gameState = useGameStateStore()
const story = useStoryStore()

const advance = async () => {
  if (!done.value) {
    shown.value += 1
    return
  }
  await nextTick()
  start.value?.$el?.focus()
}

const onKeydown = (event) => {
  if (event.code !== 'Space' || event.repeat) return
  if (event.target.closest('a, button, input, textarea, select')) return
  event.preventDefault()
  advance()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <GameScreen
    chapter="Prólogo · Recrutamento"
    context="Cena 2 de 3"
    :points="gameState.playerScore"
    :rank="gameState.rankLabel"
  >
    <h1 class="sr-only">Recrutamento</h1>
    <div class="flex min-h-0 flex-1 gap-5 p-5">
      <div class="relative flex min-w-0 flex-1 flex-col">
        <AppWindow title="Canal seguro" subtitle="Recrutador" class="min-h-0 flex-1">
          <div class="flex flex-1 flex-col justify-end gap-7 px-9 pt-3 pb-3">
            <div class="flex items-center gap-3">
              <span
                class="flex size-10 items-center justify-center border border-line-strong text-text-secondary"
                aria-hidden="true"
              >
                <BaseIcon name="user" />
              </span>
              <p class="flex flex-col gap-0.5">
                <span class="text-text-primary mono-label">Recrutador</span>
                <span class="text-text-muted mono-meta">Célula 07 · resistência</span>
              </p>
            </div>

            <div class="flex flex-col gap-7" aria-live="polite">
              <p
                v-for="line in DIALOGUE.slice(0, shown)"
                :key="line"
                class="text-text-muted mono-report"
              >
                {{ line }}
              </p>
              <p v-if="done" class="text-red-text display-m text-shadow-red-glow">
                {{ CALL }}
              </p>
            </div>

            <div v-if="done" class="flex flex-col gap-3">
              <div class="flex items-center gap-4">
                <BaseButton
                  ref="start"
                  icon="arrow-right"
                  to="/base"
                  @click="story.completeOnboarding()"
                  >Ligar a IA aliada</BaseButton
                >
                <BaseButton
                  variant="link"
                  :aria-expanded="explainOpen"
                  aria-controls="onboarding-explain"
                  @click="explainOpen = !explainOpen"
                >
                  O que é uma alucinação
                </BaseButton>
              </div>
              <p
                v-show="explainOpen"
                id="onboarding-explain"
                class="max-w-xl text-text-secondary mono-body"
              >
                Uma alucinação é uma afirmação que a IA apresenta como facto, mas que é falsa ou não
                tem fonte.
              </p>
            </div>

            <button
              type="button"
              class="flex items-center gap-2 self-start text-text-muted mono-meta hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-main"
              aria-keyshortcuts="Space"
              @click="advance"
            >
              <KeyCap>Espaço</KeyCap>
              avançar diálogo
            </button>
          </div>
          <template #meta>encriptado</template>
        </AppWindow>
      </div>

      <AppWindow title="IA_aliada" subtitle="Arranque" class="w-[480px] shrink-0">
        <div class="flex flex-1 flex-col gap-6 p-3">
          <p class="text-text-muted mono-meta">IA aliada · a iniciar</p>

          <ul class="flex flex-col gap-2">
            <li
              v-for="line in BOOT"
              :key="line.text"
              class="flex items-center gap-2.5 mono-body"
              :class="line.ok ? 'text-state-valid' : 'text-state-halluc'"
            >
              <BaseIcon :name="line.ok ? 'check' : 'x'" :label="line.ok ? 'concluído' : 'falhou'" />
              {{ line.text }}
            </li>
          </ul>

          <div
            role="meter"
            :aria-valuenow="RATE"
            aria-valuemin="0"
            aria-valuemax="100"
            :aria-valuetext="`${RATE}%`"
            aria-labelledby="onboarding-rate"
            class="flex flex-col gap-3 pt-4"
          >
            <p id="onboarding-rate" class="text-text-muted mono-meta">Taxa de alucinação inicial</p>
            <span class="text-red-text display-xl text-shadow-red-glow" aria-hidden="true">
              {{ RATE }}%
            </span>
            <span class="flex gap-[3px]" aria-hidden="true">
              <span
                v-for="n in BLOCKS"
                :key="n"
                class="h-5 flex-1"
                :class="
                  n <= filled
                    ? 'bg-red-main forced-colors:bg-[CanvasText]'
                    : 'bg-line-strong forced-colors:border forced-colors:border-[CanvasText]'
                "
              />
            </span>
          </div>

          <div class="flex-1" />

          <figure class="flex flex-col gap-2 border border-line-strong p-4">
            <figcaption class="text-text-muted mono-meta">IA aliada</figcaption>
            <blockquote class="text-state-valid mono-body text-shadow-valid-glow">
              Olá. Vou tentar ajudar. Às vezes vou estar errada, e nem vou dar por isso.
            </blockquote>
          </figure>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
