<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { QUIZZES, quizTarget, useMissionStore } from '@/stores/mission'
import { useGameStateStore } from '@/stores/gameState'

const game = useGameStateStore()
const props = defineProps({
  id: { type: String, required: true },
})

const AFTER = {
  ensino: { label: 'Ver nova patente', to: '/rank' },
  trabalho: { label: 'Fazer quiz final', to: { name: 'quiz', params: { id: 'final' } } },
  final: { label: 'Ver perfil', to: '/profile' },
}

const mission = useMissionStore()

const answers = ref([])
const picked = ref(null)
const answered = ref(false)
const finished = ref(false)
const heading = useTemplateRef('heading')

const quiz = computed(() => QUIZZES[props.id] ?? null)
const total = computed(() => quiz.value?.questions.length ?? 0)
const target = computed(() => quizTarget(props.id))
const number = computed(() => answers.value.length + (answered.value ? 0 : 1))
const question = computed(() => quiz.value?.questions[number.value - 1] ?? null)
const correct = computed(() => picked.value === question.value.answer)
const score = computed(() => answers.value.filter(Boolean).length)
const passed = computed(() => score.value >= target.value)
const isLast = computed(() => number.value === total.value)

const blocks = computed(() =>
  Array.from({ length: total.value }, (_, index) => {
    if (index < answers.value.length) {
      return answers.value[index] ? 'bg-state-valid' : 'bg-state-halluc'
    }
    return index === number.value - 1 ? 'bg-text-primary' : 'bg-line-strong'
  }),
)

const optionClass = (key) => {
  if (!answered.value) {
    return picked.value === key
      ? 'border-red-main bg-bg-raised'
      : 'border-line-strong hover:bg-bg-raised/50'
  }
  if (key === question.value.answer) return 'border-state-valid bg-state-valid-tint'
  if (key === picked.value) return 'border-state-halluc bg-state-halluc-tint'
  return 'border-line-strong'
}

const focusHeading = async () => {
  await nextTick()
  heading.value?.focus()
}

const restart = () => {
  answers.value = []
  picked.value = null
  answered.value = false
  finished.value = false
  focusHeading()
}

const submit = () => {
  if (!picked.value) return
  if (!answered.value) {
    const newAnswers = [...answers.value, correct.value]
    answers.value = newAnswers
    answered.value = true
    if (isLast.value) mission.submitQuiz(props.id, newAnswers.filter(Boolean).length)
    return
  }
  if (isLast.value) {
    finished.value = true
    if (passed.value && !mission.quizResult(props.id)?.passed) game.addScore(140)
  } else {
    answered.value = false
    picked.value = null
  }
  focusHeading()
}

watch(() => props.id, restart)

const titleGlow = 'text-shadow-red-glow'
</script>

<template>
  <GameScreen
    v-if="quiz"
    :chapter="id === 'ensino' ? 'Capítulo 1 · Ensino' : 'Capítulo 2 · Trabalho'"
    :context="quiz.title"
  >
    <h1 class="sr-only">{{ quiz.title }}</h1>

    <div class="flex min-h-0 flex-1 flex-col px-60 py-8">
      <AppWindow title="Quiz" :subtitle="quiz.heading" class="flex-1">
        <template #meta>{{ `${number} / ${total}` }}</template>
        <div v-if="finished" class="flex flex-1 flex-col gap-8 px-9 py-3">
          <div class="flex gap-1" aria-hidden="true">
            <span v-for="(color, index) in blocks" :key="index" class="h-1 flex-1" :class="color" />
          </div>
          <div class="flex flex-1 flex-col justify-center gap-3">
            <p class="mono-label" :class="passed ? 'text-state-valid' : 'text-state-halluc'">
              {{ passed ? 'Aprovado' : 'Ainda não passaste' }}
            </p>
            <h3
              ref="heading"
              tabindex="-1"
              class="text-red-text outline-none display-xl"
              :class="titleGlow"
            >
              {{ score }} de {{ total }} certas
            </h3>
            <p class="text-text-secondary mono-report">
              {{
                passed
                  ? `Precisavas de ${target} para passar.`
                  : `Precisas de ${target} para passar. Podes repetir as vezes que quiseres.`
              }}
            </p>
          </div>
          <div class="flex items-center justify-end gap-4">
            <BaseButton variant="link" to="/base">Voltar à base</BaseButton>
            <BaseButton :variant="passed ? 'outline' : 'primary'" @click="restart">
              Repetir quiz
            </BaseButton>
            <BaseButton v-if="passed" icon="arrow-right" :to="AFTER[id].to">
              {{ AFTER[id].label }}
            </BaseButton>
          </div>
        </div>

        <form v-else class="flex flex-1 flex-col gap-8 px-9 py-3" @submit.prevent="submit">
          <div class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <p class="text-text-secondary mono-label">Pergunta {{ number }} de {{ total }}</p>
              <p class="text-text-muted mono-meta">
                {{ score }} certas até agora · precisas de {{ target }} para passar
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
            <legend
              ref="heading"
              tabindex="-1"
              class="mb-8 text-red-text outline-none display-m"
              :class="titleGlow"
            >
              {{ question.text }}
            </legend>
            <div class="flex flex-col gap-2">
              <label
                v-for="option in question.options"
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
                    v-if="option.key === question.answer"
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
              <p>{{ question.explanation }}</p>
            </div>
          </div>

          <div class="flex flex-1 items-end justify-end">
            <BaseButton type="submit" icon="arrow-right" :disabled="!picked">
              {{ !answered ? 'Confirmar resposta' : isLast ? 'Ver resultado' : 'Próxima pergunta' }}
            </BaseButton>
          </div>
        </form>
      </AppWindow>
    </div>
  </GameScreen>
</template>
