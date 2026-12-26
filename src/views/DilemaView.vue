<script setup>
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { CHAPTERS, chapterOfDilemma, useStoryStore } from '@/stores/story'

const props = defineProps({
  id: { type: String, required: true },
})

const router = useRouter()
const story = useStoryStore()

const dilemma = computed(() => story.dilemmaById(props.id))
const chapterLabel = computed(() => {
  const { level, label } = CHAPTERS[chapterOfDilemma(props.id)]
  return `Capítulo ${level} · ${label}`
})
const previousId = computed(() => story.previousDilemmaId(props.id))
const ownRate = computed(() => (story.ownDecisionRate === null ? '—' : `${story.ownDecisionRate}%`))

const choice = ref(null)
const question = useTemplateRef('question')

watch(
  () => props.id,
  (id) => {
    choice.value = story.decisionFor(id)?.choice ?? null
  },
  { immediate: true },
)

watch(
  () => props.id,
  () => question.value?.focus(),
  { flush: 'post' },
)

const confirm = () => {
  if (!choice.value) return
  const next = story.registerDecision(props.id, choice.value)
  router.push(next ? { name: 'dilema', params: { id: next } } : { name: 'archive' })
}

const titleGlow = 'text-shadow-red-glow'
</script>

<template>
  <GameScreen :chapter="chapterLabel" :context="`Dilema · Nó ${id}`">
    <h1 class="sr-only">Dilema, nó {{ id }}</h1>

    <div class="flex min-h-0 flex-1 flex-col px-40 py-8">
      <AppWindow title="Dilema" :subtitle="`Nó_${id}`" class="flex-1">
        <template #meta>sem caminho certo</template>
        <form class="flex flex-1 flex-col gap-8 px-9 py-3" @submit.prevent="confirm">
          <div class="flex-1" />

          <div class="flex flex-col gap-3">
            <p class="flex items-center gap-3 text-text-muted mono-meta">
              <BaseIcon name="clock" />
              {{ dilemma.context }}
            </p>
            <h3
              id="dilema-pergunta"
              ref="question"
              tabindex="-1"
              class="text-red-text outline-none display-l"
              :class="titleGlow"
            >
              {{ dilemma.question }}
            </h3>
            <p class="text-text-secondary mono-report">
              {{ dilemma.detail }}
            </p>
          </div>

          <p class="flex items-center gap-3 bg-bg-surface px-4 py-3.5 text-state-valid mono-body">
            <BaseIcon name="cpu" />
            <span class="flex-1">IA aliada: “{{ dilemma.suggestion }}”</span>
            <span class="bg-red-deep px-1.5 py-px text-text-primary mono-meta">
              <span aria-hidden="true">[</span>sugestão<span aria-hidden="true">]</span>
            </span>
          </p>

          <fieldset class="flex items-start gap-4" aria-labelledby="dilema-pergunta">
            <legend class="sr-only">O que fazes?</legend>
            <label
              v-for="item in dilemma.choices"
              :key="item.key"
              class="flex flex-1 cursor-pointer flex-col gap-4 rounded-xs border p-5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-text-primary"
              :class="
                choice === item.key
                  ? 'border-red-main bg-bg-raised'
                  : 'border-line-strong hover:bg-bg-raised/50'
              "
            >
              <input
                v-model="choice"
                type="radio"
                name="dilema"
                :value="item.key"
                class="sr-only"
              />
              <span class="flex items-center justify-between gap-2">
                <KeyCap>{{ item.key }}</KeyCap>
                <span class="text-text-muted mono-meta">{{
                  item.own ? 'decides tu' : 'sugerida pela IA'
                }}</span>
              </span>
              <span class="text-text-primary mono-title">{{ item.title }}</span>
              <span class="text-text-secondary mono-body">{{ item.text }}</span>
            </label>
          </fieldset>

          <div class="flex-1" />

          <div class="flex items-center gap-4">
            <p class="flex flex-1 items-center gap-2 text-text-muted mono-meta">
              Decisões próprias
              <span class="text-text-primary mono-label">{{ ownRate }}</span>
              · não há caminho certo; cada escolha muda o que vem a seguir
            </p>
            <BaseButton
              v-if="previousId"
              variant="outline"
              :to="{ name: 'dilema', params: { id: previousId } }"
            >
              Dilema anterior
            </BaseButton>
            <BaseButton type="submit" icon="arrow-right" :disabled="!choice">
              Confirmar escolha {{ choice }}
            </BaseButton>
          </div>
        </form>
      </AppWindow>
    </div>
  </GameScreen>
</template>
