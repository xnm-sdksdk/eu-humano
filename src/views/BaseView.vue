<script setup>
import { computed, ref } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseTab from '@/components/atoms/BaseTab.vue'
import ArchiveEntry from '@/components/molecules/ArchiveEntry.vue'
import BlockGauge from '@/components/molecules/BlockGauge.vue'
import MissionRow from '@/components/molecules/MissionRow.vue'
import StatRow from '@/components/molecules/StatRow.vue'
import TabList from '@/components/molecules/TabList.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { QUIZZES, useMissionStore } from '@/stores/mission'
import { RANKS, useGameStateStore } from '@/stores/gameState'
import { useStoryStore } from '@/stores/story'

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

const CHAPTERS = computed(() => [
  {
    id: 'ensino',
    label: 'Capítulo 1 · Ensino',
    locked: false,
    title: 'Alucinações evidentes e fontes falsas',
    intro: 'Passa o quiz do capítulo com 70% ou mais para desbloquear o Trabalho.',
    missions: [
      { number: '01', title: 'Censo escolar 2070', meta: '94% · +140 pts', state: 'done' },
      {
        number: '02',
        title: 'Comunicado sobre exames automáticos',
        meta: '78% · +100 pts',
        state: 'done',
      },
      {
        number: '03',
        title: 'Relatório de aproveitamento escolar',
        meta: '2 de 4 afirmações',
        state: 'current',
        to: '/mission/alert',
      },
      {
        number: '04',
        title: 'Manual de história, edição 2071',
        meta: 'requer 1 500 pts',
        state: 'locked',
      },
      quizRow('ensino', 'Q'),
    ],
  },
  {
    id: 'trabalho',
    label: 'Capítulo 2 · Trabalho',
    locked: !mission.canOpenQuiz('trabalho'),
    title: 'Fontes credíveis e erros escondidos',
    intro: 'Passa o quiz do capítulo com 70% ou mais para desbloquear o quiz final.',
    missions: [quizRow('trabalho', 'Q'), quizRow('final', 'F', 'passa o quiz do Trabalho')],
  },
])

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
            <span class="flex gap-1" aria-hidden="true">
              <span
                v-for="(color, index) in RANK_BLOCKS"
                :key="index"
                class="h-1 flex-1 forced-colors:border forced-colors:border-[CanvasText]"
                :class="color"
              />
            </span>
            <p class="text-text-secondary mono-meta">
              Próxima: Combatente · faltam 260 pts e 80% de precisão
            </p>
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

          <div class="flex-1" />

          <BlockGauge
            label="IA aliada"
            caption="Taxa de alucinação"
            :value="58"
            note="−2 pts na última missão"
          />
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
              <h3 class="text-red-text display-m text-shadow-red-glow">
                {{ chapter.title }}
              </h3>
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

      <!-- Latest archive entries -->
      <AppWindow title="Arquivo" subtitle="Entradas recentes" class="w-[336px] shrink-0">
        <p class="text-text-muted mono-meta">Entradas recentes no arquivo</p>
        <ArchiveEntry code="REL-0012" title="Censo escolar 2070">
          Coimbra tinha 41 escolas em 2070. Hoje restam 9 edifícios ativos.
        </ArchiveEntry>
        <ArchiveEntry code="REL-0011" title="Comunicado sobre exames">
          Os exames passaram a ser corrigidos em 0,2 s. Não há recurso.
        </ArchiveEntry>
        <BaseButton variant="link" to="/archive" class="self-start">Abrir arquivo</BaseButton>
      </AppWindow>
    </div>
  </GameScreen>
</template>
