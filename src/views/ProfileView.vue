<script setup>
import { computed } from 'vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import AbilityRow from '@/components/molecules/AbilityRow.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import HallucinationChart from '@/components/screens/profile/HallucinationChart.vue'
import RankLadder from '@/components/screens/rank/RankLadder.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { useMissionStore } from '@/stores/mission'

const mission = useMissionStore()

const quizKpi = (label, id) => {
  const result = mission.quizResult(id)
  return {
    label,
    value: result ? `${result.rate}%` : '—',
    note: result ? `${result.correct} de ${result.total} certas` : 'por fazer',
  }
}

const KPIS = computed(() => [
  { label: 'Precisão', value: '81%', note: '+4 pts vs Ensino a meio' },
  { label: 'Taxa de verificação', value: '75%', note: 'meta 80% no Trabalho' },
  { label: 'Decisões próprias', value: '67%', note: 'meta 60%' },
  quizKpi('Quiz do Ensino', 'ensino'),
  quizKpi('Quiz do Trabalho', 'trabalho'),
  quizKpi('Quiz final', 'final'),
])

const HALLUCINATION = [
  { label: 'início', value: 60 },
  { label: 'M01', value: 57 },
  { label: 'M02', value: 55 },
  { label: 'M03', value: 54 },
  { label: 'M04', value: 49 },
  { label: 'quiz', value: 45 },
]

const BADGES = [
  {
    name: 'Olho Humano',
    rule: 'Todas as expressões de IA numa missão',
    icon: 'eye',
    earned: true,
  },
  {
    name: 'Pensador Livre',
    rule: '60% ou mais de decisões próprias',
    icon: 'git-branch',
    earned: true,
  },
  {
    name: 'Caçador de Fontes Fantasma',
    rule: 'Detetar uma fonte que não existe',
    icon: 'skull',
    earned: false,
  },
  {
    name: 'Verificador Incansável',
    rule: 'Consultar o arquivo em todas as missões de um capítulo',
    icon: 'folder',
    earned: false,
  },
]

const ABILITIES = [
  { label: 'Sugerir pistas', requirement: '< 40%' },
  { label: 'Destacar o que te escapou', requirement: '< 20%' },
]

const glow = 'text-shadow-red-glow'
</script>

<template>
  <GameScreen nav chapter="Capítulo 2 · Trabalho" points="1 520" rank="Combatente">
    <h1 class="sr-only">Perfil</h1>

    <div class="flex min-h-0 flex-1 gap-5 p-5">
      <AppWindow title="Operativo" subtitle="Registo" class="min-w-0 flex-1">
        <div class="flex flex-col gap-7 px-3 py-1">
          <div class="flex items-end justify-between gap-6">
            <div class="flex flex-col gap-2">
              <p class="text-text-muted mono-meta">Patente</p>
              <p class="text-red-text display-l" :class="glow">Combatente</p>
            </div>
            <RankLadder :current="1" class="w-[560px]" />
          </div>

          <dl class="grid grid-cols-3 divide-x divide-line-hair border border-line-hair">
            <div v-for="kpi in KPIS" :key="kpi.label" class="flex flex-col gap-1 px-5 py-4">
              <dt class="text-text-muted mono-meta">{{ kpi.label }}</dt>
              <dd class="text-red-text display-m" :class="glow">{{ kpi.value }}</dd>
              <dd class="text-text-secondary mono-meta">{{ kpi.note }}</dd>
            </div>
          </dl>

          <div class="flex flex-col gap-4">
            <HallucinationChart
              title="Taxa de alucinação da IA aliada, por missão"
              :points="HALLUCINATION"
            />
            <p class="text-text-muted mono-meta">
              Abaixo de 40%: a IA sugere pistas. Abaixo de 20%: destaca o que te escapou.
            </p>
          </div>
        </div>
      </AppWindow>

      <AppWindow title="Badges" subtitle="Parâmetros da IA" class="w-[400px] shrink-0">
        <div class="flex flex-col gap-5 p-1">
          <h3 class="text-text-muted mono-meta">Badges · 2 de 4</h3>
          <ul class="flex flex-col gap-5">
            <li v-for="badge in BADGES" :key="badge.name" class="flex gap-4">
              <span
                class="flex size-12 shrink-0 items-center justify-center"
                :class="
                  badge.earned
                    ? 'bg-human-tint text-human-accent'
                    : 'border border-line-strong text-text-muted'
                "
              >
                <BaseIcon :name="badge.icon" :size="32" />
              </span>
              <span class="flex min-w-0 flex-col gap-1">
                <span
                  class="mono-label"
                  :class="badge.earned ? 'text-text-primary' : 'text-text-secondary'"
                >
                  {{ badge.name }}
                  <span class="sr-only">
                    {{ badge.earned ? '(conquistado)' : '(por conquistar)' }}
                  </span>
                </span>
                <span class="text-text-muted mono-meta">{{ badge.rule }}</span>
              </span>
            </li>
          </ul>

          <hr class="border-line-hair" />

          <h3 class="text-text-muted mono-meta">Parâmetros da IA aliada</h3>
          <ul class="flex flex-col gap-5">
            <li v-for="ability in ABILITIES" :key="ability.label">
              <AbilityRow :label="ability.label" :requirement="ability.requirement" />
            </li>
          </ul>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
