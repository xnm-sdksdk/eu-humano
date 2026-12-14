<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'

const TOTAL = 8
const NUMBER = 4
// Results of the questions already answered (true = right)
const PAST = [true, true, true]

const QUESTION = {
  text: 'Um texto cita “Almeida et al. (2070)”. Qual é a forma mais segura de confirmar que a fonte existe?',
  options: [
    { key: 'A', text: 'Perguntar à IA aliada se a fonte é real' },
    { key: 'B', text: 'Procurar a publicação num índice que não foi gerado pela mesma IA' },
    { key: 'C', text: 'Ver se a citação tem ano, autor e título' },
    { key: 'D', text: 'Confiar, porque o resto do texto está correto' },
  ],
  answer: 'B',
  explanation:
    'Uma IA que inventou a fonte também pode confirmá-la. Verifica sempre num sítio independente, como o REL-0004.',
}

const router = useRouter()
const picked = ref(null)
const answered = computed(() => picked.value !== null)
const correct = computed(() => picked.value === QUESTION.answer)

// One block per question: right, wrong, current, still to come
const blocks = computed(() =>
  Array.from({ length: TOTAL }, (_, index) => {
    if (index < PAST.length) return PAST[index] ? 'bg-state-valid' : 'bg-state-halluc'
    if (index === PAST.length) return 'bg-text-primary'
    return 'bg-line-strong'
  }),
)

const optionClass = (key) => {
  if (!answered.value) return 'border-line-strong hover:bg-bg-raised/50'
  if (key === QUESTION.answer) return 'border-state-valid bg-state-valid-tint'
  if (key === picked.value) return 'border-state-halluc bg-state-halluc-tint'
  return 'border-line-strong'
}

const next = () => {
  router.push('/rank')
}

const titleGlow = 'text-shadow-red-glow'
</script>

<template>
  <GameScreen context="Quiz do capítulo · Ensino">
    <h1 class="sr-only">Quiz do capítulo 1, Ensino</h1>

    <div class="flex min-h-0 flex-1 flex-col px-60 py-8">
      <AppWindow title="Quiz" subtitle="Capítulo_1 ensino" class="flex-1">
        <template #meta>{{ `${NUMBER} / ${TOTAL}` }}</template>
        <div class="flex flex-1 flex-col gap-8 px-9 py-3">
          <div class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <p class="text-text-secondary mono-label">Pergunta {{ NUMBER }} de {{ TOTAL }}</p>
              <p class="text-text-muted mono-meta">
                3 certas até agora · precisas de 6 para passar
              </p>
            </div>
            <div class="flex gap-1" aria-hidden="true">
              <span
                v-for="(color, index) in blocks"
                :key="index"
                class="h-1 flex-1"
                :class="color"
              />
            </div>
          </div>

          <fieldset>
            <legend class="mb-8 text-red-text display-m" :class="titleGlow">
              {{ QUESTION.text }}
            </legend>
            <div class="flex flex-col gap-2">
              <label
                v-for="option in QUESTION.options"
                :key="option.key"
                class="flex items-center gap-4 rounded-xs border p-4 text-text-primary mono-body has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-text-primary"
                :class="[optionClass(option.key), answered ? 'cursor-default' : 'cursor-pointer']"
              >
                <input
                  v-model="picked"
                  type="radio"
                  name="quiz"
                  :value="option.key"
                  :disabled="answered && picked !== option.key"
                  class="sr-only"
                />
                <KeyCap>{{ option.key }}</KeyCap>
                <span class="flex-1">{{ option.text }}</span>
                <template v-if="answered">
                  <BaseIcon
                    v-if="option.key === QUESTION.answer"
                    name="check"
                    label="resposta certa"
                    class="text-state-valid"
                  />
                  <BaseIcon
                    v-else-if="option.key === picked"
                    name="x"
                    label="a tua resposta, errada"
                    class="text-state-halluc"
                  />
                </template>
              </label>
            </div>
          </fieldset>

          <div aria-live="polite">
            <div
              v-if="answered"
              class="flex flex-col gap-1.5 border-l border-line-hair pl-4 text-text-secondary mono-body"
            >
              <p class="mono-label" :class="correct ? 'text-state-valid' : 'text-state-halluc'">
                {{ correct ? 'Certo' : 'Errado' }}
              </p>
              <p>{{ QUESTION.explanation }}</p>
            </div>
          </div>

          <div class="flex flex-1 items-end justify-end">
            <BaseButton icon="arrow-right" :disabled="!answered" @click="next">
              Próxima pergunta
            </BaseButton>
          </div>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
