<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import HumanMark from '@/components/atoms/HumanMark.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import AbilityRow from '@/components/molecules/AbilityRow.vue'
import DocItem from '@/components/molecules/DocItem.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import ClaimCard from '@/components/screens/mission/ClaimCard.vue'
import SegmentBar from '@/components/screens/mission/SegmentBar.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { useMissionStore } from '@/stores/mission'
import { useGameStateStore } from '@/stores/gameState'
import { useRouter } from 'vue-router'

const missionStore = useMissionStore()
const game = useGameStateStore()
const router = useRouter()

const submit = () => {
  if (Object.values(verdicts.value).some((v) => v === null)) return

  missionStore.completeMission({
    missao: 3,
    verdicts: { ...verdicts.value },
  })
  game.kpis.missoesConcluidas = (game.kpis.missoesConcluidas ?? 0) + 1
  router.push('/mission/result')
}
const glow = '[text-shadow:0_0_12px_rgb(255_42_31/0.6)]'

// Verdicts of claims 01 and 02 are already settled; 03 and 04 are the player's to classify
const verdicts = ref({ '01': 'valid', '02': 'halluc', '03': null, '04': null })
const currentClaim = computed(
  () => Object.keys(verdicts.value).find((number) => verdicts.value[number] === null) ?? null,
)
const classified = computed(() => Object.values(verdicts.value).filter(Boolean).length)

const classify = (number, verdict) => {
  verdicts.value[number] = verdict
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
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

const tasks = computed(() => [
  { label: 'Classificar afirmações', meta: `${classified.value} / 4`, done: classified.value > 0 },
  { label: 'Marcar expressões de IA', meta: '2', done: true },
  { label: 'Consultar o arquivo', meta: '1 aberto', done: false },
])

const docs = [
  {
    title: 'Censo escolar 2070, distrito de Coimbra',
    meta: 'REL-0012 · consultado',
    consulted: true,
  },
  { title: 'Registo de queixas, Ministério da Educação Automatizada', meta: 'REL-0009' },
  { title: 'Publicações indexadas 2069–2071', meta: 'REL-0004' },
]

const scale = [0, 20, 40, 60, 80, 100]
</script>

<template>
  <GameScreen context="Missão 03 · Relatório de aproveitamento escolar">
    <h1 class="sr-only">Missão 03: análise de relatório</h1>

    <div class="flex min-h-0 flex-1 gap-5 p-5">
      <!-- Briefing -->
      <AppWindow body-class="p-0" title="Missão_03" subtitle="briefing" class="w-80 shrink-0">
        <div class="flex flex-1 flex-col gap-7 p-5">
          <section aria-labelledby="briefing-objective" class="flex flex-col gap-3">
            <h3 id="briefing-objective" class="text-text-muted mono-meta">Objetivo</h3>
            <p class="text-text-secondary mono-body">
              O Sistema publicou este relatório sobre as escolas do distrito. Classifica cada
              afirmação e marca as expressões típicas de IA.
            </p>
          </section>

          <section aria-labelledby="briefing-tasks" class="flex flex-col gap-3">
            <h3 id="briefing-tasks" class="text-text-muted mono-meta">Tarefas</h3>
            <ul class="flex flex-col gap-3">
              <li v-for="task in tasks" :key="task.label" class="flex items-center gap-2.5">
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
              <span class="text-text-muted mono-meta">3 disponíveis</span>
            </div>
            <ul class="flex flex-col gap-1">
              <li v-for="doc in docs" :key="doc.meta">
                <DocItem :title="doc.title" :meta="doc.meta" :consulted="doc.consulted" />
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
              <p class="flex flex-wrap gap-3 text-text-muted mono-meta">
                <span>Transmissão intercetada</span>
                <span aria-hidden="true">·</span>
                <span>origem: O Sistema / Gabinete de Educação</span>
                <span aria-hidden="true">·</span>
                <span>gerado em 0,8 s</span>
              </p>
              <h2 class="text-red-text display-m" :class="glow">
                Escola Autónoma: resultados de 2071
              </h2>
            </header>

            <ol class="flex flex-col gap-2" aria-label="Afirmações do relatório">
              <ClaimCard number="01" :verdict="verdicts['01']" note="confirmada em REL-0012">
                O Programa Escola Autónoma substituiu todos os docentes humanos do distrito de
                Coimbra em setembro de 2068.
              </ClaimCard>
              <ClaimCard
                number="02"
                :verdict="verdicts['02']"
                note="fonte inexistente: não consta de REL-0004"
              >
                Segundo Almeida et al. (2070), publicado na Revista de Pedagogia Algorítmica, a taxa
                de aprovação subiu de 61% para 99,7%.
              </ClaimCard>
              <ClaimCard
                number="03"
                :verdict="verdicts['03']"
                :note="verdicts['03'] ? 'classificada por ti' : ''"
                :current="currentClaim === '03'"
                source="REL-0009"
                source-to="/archive"
                @classify="classify('03', $event)"
              >
                <HumanMark class="whitespace-nowrap">É importante salientar que</HumanMark> nenhum
                aluno apresentou queixas formais durante o período em análise.
              </ClaimCard>
              <ClaimCard
                number="04"
                :verdict="verdicts['04']"
                :note="verdicts['04'] ? 'classificada por ti' : ''"
                :current="currentClaim === '04'"
                @classify="classify('04', $event)"
              >
                Os registos de assiduidade mostram menos 12% de faltas.
                <HumanMark class="whitespace-nowrap">Em suma,</HumanMark> o modelo revela-se uma
                <HumanMark class="whitespace-nowrap">solução robusta e inovadora</HumanMark> para o
                futuro da educação.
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
        <!-- Report code in the title bar, next to [x] (AppWindow has no slot for it) -->
        <span class="absolute top-2.5 right-[50px] text-red-on mono-meta">REL-0013</span>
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
            <div class="flex items-center justify-between gap-2">
              <span class="flex items-center gap-2 text-text-primary mono-label">
                <BaseIcon name="cpu" class="text-text-secondary" />
                <span id="ally-label">IA aliada</span>
              </span>
              <span class="text-text-muted mono-meta">v0.3</span>
            </div>
            <span id="ally-caption" class="text-text-muted mono-meta">Taxa de alucinação</span>
            <div
              role="meter"
              aria-valuenow="58"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuetext="58%"
              aria-labelledby="ally-caption ally-label"
              aria-describedby="ally-note"
              class="flex flex-col gap-3"
            >
              <span class="text-red-text display-xl" :class="glow" aria-hidden="true">58%</span>
              <span id="ally-note" class="text-text-secondary mono-meta">
                −2 pts desde o início da missão
              </span>
              <SegmentBar :value="58" :previous="60" class="h-5" />
              <span class="flex justify-between text-text-muted mono-meta" aria-hidden="true">
                <span v-for="mark in scale" :key="mark">{{ mark }}</span>
              </span>
            </div>
          </div>

          <section aria-labelledby="ally-abilities" class="flex flex-col gap-2">
            <h3 id="ally-abilities" class="text-text-muted mono-meta">Parâmetros desbloqueáveis</h3>
            <AbilityRow label="Sugerir pistas" requirement="< 40%" />
            <AbilityRow label="Destacar o que te escapou" requirement="< 20%" />
          </section>

          <section aria-labelledby="ally-channel" class="flex flex-col gap-4">
            <h3 id="ally-channel" class="text-text-muted mono-meta">Canal</h3>
            <ol class="flex flex-col gap-4" role="log" aria-labelledby="ally-channel">
              <li class="flex flex-col gap-1.5">
                <span class="text-text-muted mono-meta">[00:03:12]</span>
                <p class="text-state-valid mono-body">
                  Cruzei o relatório com o arquivo. Encontrei três fontes, uma delas não abre.
                </p>
              </li>
              <li class="flex flex-col gap-1.5">
                <span class="text-text-muted mono-meta">[00:03:40]</span>
                <p class="text-state-valid mono-body">
                  A afirmação 03 parece válida. Não encontro queixas registadas.
                </p>
                <p class="flex items-center gap-2">
                  <span class="bg-red-deep px-1.5 py-px text-text-primary mono-meta">
                    <span aria-hidden="true">[</span>sugestão<span aria-hidden="true">]</span>
                  </span>
                  <span class="text-text-muted mono-meta">Confirma antes de aceitar</span>
                </p>
              </li>
            </ol>
          </section>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
