<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import DocItem from '@/components/molecules/DocItem.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import ClaimCard from '@/components/screens/mission/ClaimCard.vue'
import SegmentBar from '@/components/screens/mission/SegmentBar.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { useMissionStore } from '@/stores/mission'
import { useGameStateStore } from '@/stores/gameState'
import { useStoryStore } from '@/stores/story'
import { useRoute, useRouter } from 'vue-router'

const missionStore = useMissionStore()
const game = useGameStateStore()
const story = useStoryStore()
const router = useRouter()
const route = useRoute()
const nodeId = route.params.id
const nodeSearch = computed(() => story.dilemmaById(nodeId))

const submit = () => {
  if (Object.values(verdicts.value).some((v) => v === null)) return
  let points = 0
  nodeSearch.value.claims.forEach((claim) => {
    const userVerdict = verdicts.value[claim.id]
    if (userVerdict === claim.verdict) {
      points += 20
    } else if (userVerdict === 'halluc' && claim.verdict === 'valid') {
      points -= 10
    }
  })

  const totalClaims = nodeSearch.value.claims.length
  const correctClaims = nodeSearch.value.claims.filter(
    (claim) => verdicts.value[claim.id] === claim.verdict,
  ).length
  const passed = correctClaims === totalClaims

  missionStore.saveMissionResult(nodeId, { ...verdicts.value })

  if (passed) {
    missionStore.completeMission(nodeId)
    game.addScore(points)
  }

  game.kpis.missoesConcluidas = (game.kpis.missoesConcluidas ?? 0) + 1
  router.push(`/mission/${nodeId}/result`)
}

const verdicts = ref({})
const currentClaim = computed(
  () => Object.keys(verdicts.value).find((id) => verdicts.value[id] === null) ?? null,
)

const missionContext = computed(() => {
  if (!nodeSearch.value) return ''
  const id = nodeSearch.value.nodeId || nodeSearch.value.id
  const number = id?.split('_').pop() || ''
  return `Missão ${number} · ${nodeSearch.value.title}`
})

const missionTitle = computed(() => {
  if (!nodeSearch.value) return ''
  const id = nodeSearch.value.nodeId || nodeSearch.value.id
  const number = id?.split('_').pop() || ''
  return `Missão ${number}: ${nodeSearch.value.title}`
})

const classify = (id, verdict) => {
  verdicts.value[id] = verdict
}

// V and A classify the current claim, as the footer says
const onKeydown = (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
  if (event.target.closest?.('input, textarea, [contenteditable]')) return
  const key = event.key.toLowerCase()
  if (!currentClaim.value || (key !== 'v' && key !== 'a')) return
  event.preventDefault()
  classify(currentClaim.value, key === 'v' ? 'valid' : 'halluc')
}
onMounted(() => {
  if (nodeSearch.value?.claims) {
    const initial = {}
    nodeSearch.value.claims.forEach((c) => (initial[c.id] = null))
    verdicts.value = initial
  }
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <GameScreen :context="missionContext">
    <h1 class="sr-only">{{ missionTitle }}</h1>

    <div class="flex min-h-0 flex-1 gap-5 p-5">
      <!-- Briefing -->
      <AppWindow
        body-class="p-0"
        :title="nodeSearch?.title"
        subtitle="briefing"
        class="w-80 shrink-0"
      >
        <div class="flex flex-1 flex-col gap-7 p-5">
          <section aria-labelledby="briefing-objective" class="flex flex-col gap-3">
            <h3 id="briefing-objective" class="text-text-muted mono-meta">Objetivo</h3>
            <p class="text-text-secondary mono-body">
              {{
                nodeSearch?.objective ||
                'Classifica cada afirmação e marca as expressões típicas de IA.'
              }}
            </p>
          </section>
          <section aria-labelledby="briefing-tasks" class="flex flex-col gap-3">
            <h3 id="briefing-tasks" class="text-text-muted mono-meta">Tarefas</h3>
            <ul class="flex flex-col gap-3">
              <li
                v-for="task in nodeSearch?.tasks"
                :key="task.label"
                class="flex items-center gap-2.5"
              >
                <BaseIcon
                  :name="task.done ? 'circle-check' : 'circle'"
                  :class="task.done ? 'text-text-secondary' : 'text-text-muted'"
                />
                <span class="flex-1 text-text-primary mono-body">
                  {{ task.label
                  }}<span class="sr-only">{{ task.done ? ' (feita)' : ' (por fazer)' }}</span>
                </span>
                <span class="text-text-muted mono-meta">{{ task.meta }}</span>
              </li>
            </ul>
          </section>

          <section aria-labelledby="briefing-archive" class="flex flex-col gap-1">
            <div class="flex items-center justify-between gap-2 pb-2">
              <h3 id="briefing-archive" class="text-text-muted mono-meta">Arquivo de relatórios</h3>
            </div>
            <ul class="flex flex-col gap-1">
              <li v-for="node in nodeSearch?.docs" :key="node.id">
                <DocItem :title="node.title" :meta="node.meta" />
              </li>
            </ul>
          </section>

          <p class="mt-auto text-text-muted mono-meta">
            Relatórios que aprovas entram no arquivo e passam a ser fonte nas próximas missões.
          </p>
        </div>
      </AppWindow>

      <!-- Intercepted report -->
      <div class="relative flex min-w-0 flex-1">
        <AppWindow
          body-class="p-0"
          title="Transmissão intercetada"
          subtitle="origem: O Sistema"
          class="min-w-0 flex-1"
        >
          <div class="flex flex-1 flex-col px-8 pt-6 pb-5">
            <header class="flex flex-col gap-3 pb-6">
              <h2 class="text-red-text display-m">{{ nodeSearch?.title }}</h2>
            </header>

            <ol class="flex flex-col gap-2" aria-label="Afirmações do relatório">
              <ClaimCard
                v-for="claim in nodeSearch?.claims"
                :key="claim.id"
                :number="claim.id"
                :verdict="verdicts[claim.id]"
                :note="claim.note"
                :current="currentClaim === claim.id"
                @classify="classify(claim.id, $event)"
              >
                {{ claim.text }}
              </ClaimCard>
            </ol>

            <footer
              class="mt-auto flex flex-wrap items-center gap-4 border-t border-line-hair pt-5"
            >
              <p class="flex flex-1 flex-wrap items-center gap-2 text-text-muted mono-meta">
                Marca expressões com o rato
                <KeyCap>V</KeyCap> válida <KeyCap>A</KeyCap> alucinação
              </p>
              <BaseButton icon="arrow-right" @click="submit"> Submeter análise </BaseButton>
            </footer>
          </div>
        </AppWindow>
      </div>

      <!-- AI ally -->
      <AppWindow
        body-class="p-0"
        title="IA_aliada"
        subtitle="diagnóstico"
        class="w-[336px] shrink-0"
      >
        <div class="flex flex-1 flex-col gap-7 p-5">
          <div class="flex flex-col gap-3">
            <span class="text-text-muted mono-meta">Taxa de alucinação</span>
            <div class="flex flex-col gap-3">
              <span class="text-red-text display-xl"
                >{{ Math.round(game.hallucinationRate * 100) }}%</span
              >
              <SegmentBar
                :value="Math.round(game.hallucinationRate * 100)"
                :previous="Math.round(game.hallucinationRate * 100)"
                class="h-5"
              />
            </div>
          </div>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
