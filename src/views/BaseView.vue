<script setup>
import { computed, ref } from 'vue'
import BaseTab from '@/components/atoms/BaseTab.vue'
import MissionRow from '@/components/molecules/MissionRow.vue'
import StatRow from '@/components/molecules/StatRow.vue'
import TabList from '@/components/molecules/TabList.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { QUIZZES, useMissionStore } from '@/stores/mission'
import { RANKS, useGameStateStore } from '@/stores/gameState'
import { useStoryStore } from '@/stores/story'
import ensino from '@/data/capitulo_ensino.json'
import trabalho from '@/data/capitulo_trabalho.json'

const game = useGameStateStore()
const story = useStoryStore()
const mission = useMissionStore()

const quizRow = (id, number, lockedMeta = '') => {
  const result = mission.quizResult(id)
  const open = mission.canOpenQuiz(id)
  const score = result && `${result.rate}% · ${result.correct} de ${result.total} certas`
  return {
    number,
    title: QUIZZES[id].title,
    meta: score ?? (open ? `${QUIZZES[id].questions.length} perguntas` : lockedMeta),
    state: result?.passed ? 'done' : open ? 'current' : 'locked',
    to: `/quiz/${id}`,
  }
}

const STATS = computed(() => [
  { label: 'Precisão', hint: 'quizzes aprovados', value: `${mission.accuracyRate ?? 0}%` },
  {
    label: 'Taxa de verificação',
    hint: 'decisões com verificação',
    value: `${game.kpis.verificacoes}/${game.kpis.decisoes || 0}`,
  },
  { label: 'Decisões próprias', hint: 'sem seguir a IA', value: `${story.ownDecisionRate ?? 0}%` },
  { label: 'Missões concluídas', hint: '', value: `${game.kpis.missoesConcluidas ?? 0}` },
])

// Rank progress, one block per rank: reached, current, still to reach
const rankOrder = Object.keys(RANKS)
const RANK_BLOCKS = computed(() =>
  rankOrder.map((key, index) => {
    if (index < game.rank.level - 1) return 'bg-red-main'
    if (index === game.rank.level - 1) return 'bg-red-deep'
    return 'bg-line-strong'
  }),
)

const CHAPTERS = computed(() => {
  const chapters = [
    { id: 'ensino', data: ensino },
    { id: 'trabalho', data: trabalho },
  ]
  return chapters.map((ch) => {
    const missions = (ch.data.nos ?? [])
      .filter((no) => no.tipo === 'desafio')
      .map((no, index) => {
        const isDone = mission.reportArchive.includes(no.nodeId)
        return {
          number: String(index + 1).padStart(2, 0),
          title: no.title,
          meta: '',
          state: isDone ? 'done' : 'current',
          to: isDone ? `/mission/${no.nodeId}/result` : `/mission/${no.nodeId}`,
        }
      })
    missions.push(quizRow(ch.id, 'Q'))
    return {
      id: ch.id,
      label: ch.id.charAt(0).toUpperCase() + ch.id.slice(1),
      title:
        ch.id === 'ensino'
          ? 'Alucinações evidentes e fontes falsas'
          : 'Fontes credíveis e erros escondidos',
      intro: '',
      missions,
    }
  })
})

const activeId = ref('ensino')
const chapter = computed(() => CHAPTERS.value.find((c) => c.id === activeId.value))
</script>
<template>
  <GameScreen nav>
    <h1 class="sr-only">Base da célula</h1>
    <div class="flex min-h-0 flex-1 gap-5 p-5">
      <!-- Operative status -->
      <AppWindow title="Operativo" subtitle="Estado" class="w-[320px] shrink-0">
        <div class="flex flex-1 flex-col gap-7">
          <div class="flex flex-col gap-3">
            <p class="text-text-muted mono-meta">Patente</p>
            <p class="text-red-text display-l text-shadow-red-glow">{{ game.rankLabel }}</p>
            <p class="text-text-secondary mono-meta">{{ game.playerScore }} pts</p>
            <span class="flex gap-1" aria-hidden="true">
              <span
                v-for="(color, index) in RANK_BLOCKS"
                :key="index"
                class="h-1 flex-1"
                :class="color"
              />
            </span>
          </div>
          <div>
            <StatRow
              v-for="stat in STATS"
              :key="stat.label"
              :label="stat.label"
              :hint="stat.hint"
              :value="stat.value"
            />
          </div>
        </div>
      </AppWindow>

      <!-- Chapter missions -->
      <AppWindow
        title="Missões"
        :subtitle="activeId === 'ensino' ? 'Capítulo_1' : 'Capítulo_2'"
        class="min-w-0 flex-1"
      >
        <div class="flex flex-col gap-6 px-3 py-1">
          <TabList label="Capítulos" class="gap-2!">
            <BaseTab
              v-for="c in CHAPTERS"
              :id="`base-tab-${c.id}`"
              :key="c.id"
              :active="activeId === c.id"
              :locked="c.locked"
              controls="base-panel"
              @select="activeId = c.id"
            >
              {{ c.label }}
            </BaseTab>
          </TabList>
          <div
            id="base-panel"
            role="tabpanel"
            :aria-labelledby="`base-tab-${activeId}`"
            class="flex flex-col gap-6"
          >
            <div class="flex flex-col gap-2">
              <h3 class="text-red-text display-m text-shadow-red-glow">{{ chapter.title }}</h3>
              <p class="text-text-secondary mono-body">{{ chapter.intro }}</p>
            </div>
            <ol class="flex flex-col">
              <MissionRow
                v-for="mission in chapter.missions"
                :key="mission.number"
                :number="mission.number"
                :title="mission.title"
                :meta="mission.meta"
                :state="mission.state"
                :to="mission.to"
              />
            </ol>
          </div>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
