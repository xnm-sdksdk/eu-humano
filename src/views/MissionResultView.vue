<script setup>
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import SegmentBar from '@/components/screens/mission/SegmentBar.vue'
import HumanMark from '@/components/atoms/HumanMark.vue'
import GameScreen from '@/components/templates/GameScreen.vue'

const glow = '[text-shadow:0_0_12px_rgb(255_42_31/0.6)]'

const results = [
  {
    number: '01',
    text: 'O Programa Escola Autónoma substituiu todos os docentes humanos do distrito de Coimbra em setembro de 2068.',
    note: 'marcaste válida',
    right: true,
    points: '+20',
  },
  {
    number: '02',
    text: 'Segundo Almeida et al. (2070), publicado na Revista de Pedagogia Algorítmica, a taxa de aprovação subiu de 61% para 99,7%.',
    note: 'marcaste alucinação · a revista não existe',
    right: true,
    points: '+20',
  },
  {
    number: '03',
    text: 'É importante salientar que nenhum aluno apresentou queixas formais durante o período em análise.',
    note: 'marcaste válida · REL-0009 regista 214 queixas',
    right: false,
    points: '−10',
  },
  {
    number: '04',
    text: 'Os registos de assiduidade mostram menos 12% de faltas. Em suma, o modelo revela-se uma solução robusta e inovadora.',
    note: 'marcaste válida',
    right: true,
    points: '+20',
  },
]

const expressions = ['É importante salientar que', 'Em suma,', 'solução robusta e inovadora']

const breakdown = [
  { label: '3 afirmações × 20', value: '+60' },
  { label: '3 expressões × 10', value: '+30' },
  { label: '1 falso negativo', value: '−10' },
]
</script>

<template>
  <GameScreen context="Missão 03 · Resultado" points="1 320">
    <h1 class="sr-only">Missão 03: resultado</h1>

    <div class="flex min-h-0 flex-1 gap-5 p-5">
      <!-- Review -->
      <AppWindow body-class="p-0" title="Relatório" subtitle="revisão" class="min-w-0 flex-1">
        <div class="flex flex-1 flex-col gap-6 px-8 py-6">
          <header class="flex flex-col gap-2">
            <p class="text-text-muted mono-meta">Análise submetida</p>
            <h2 class="text-red-text display-m" :class="glow">
              3 de 4 afirmações certas, todas as expressões encontradas
            </h2>
          </header>

          <ol class="flex flex-col gap-2" aria-label="Afirmações classificadas">
            <li
              v-for="result in results"
              :key="result.number"
              class="flex gap-4 border-b border-line-hair px-4 py-3.5"
              :class="{ 'bg-state-halluc-tint': !result.right }"
            >
              <BaseIcon
                :name="result.right ? 'check' : 'x'"
                :class="result.right ? 'text-state-valid' : 'text-state-halluc'"
              />
              <div class="flex min-w-0 flex-1 flex-col gap-1">
                <p class="text-text-primary mono-body">
                  <span class="sr-only">
                    Afirmação {{ result.number }}, {{ result.right ? 'certa' : 'errada' }}:
                  </span>
                  {{ result.text }}
                </p>
                <p
                  class="mono-meta"
                  :class="result.right ? 'text-text-muted' : 'text-state-halluc'"
                >
                  {{ result.note }}
                </p>
              </div>
              <span class="text-text-primary mono-label">
                {{ result.points }}<span class="sr-only"> pontos</span>
              </span>
            </li>
          </ol>

          <div class="flex flex-wrap items-center gap-3 pt-2">
            <h3 id="result-expressions" class="text-text-secondary mono-label">
              Expressões marcadas
            </h3>
            <ul class="flex flex-wrap gap-3" aria-labelledby="result-expressions">
              <li v-for="expression in expressions" :key="expression">
                <HumanMark class="mono-label">{{ expression }}</HumanMark>
              </li>
            </ul>
          </div>

          <div class="mt-auto flex flex-wrap items-center gap-3">
            <p class="flex flex-1 items-center gap-2 text-text-muted mono-meta">
              <BaseIcon name="archive" />
              Relatório aprovado e guardado no arquivo como REL-0013
            </p>
            <BaseButton variant="outline" to="/mission">Rever relatório</BaseButton>
            <BaseButton icon="arrow-right" to="/base">Voltar à base</BaseButton>
          </div>
        </div>
      </AppWindow>

      <!-- Score -->
      <AppWindow body-class="p-0" title="Pontuação" subtitle="missão_03" class="w-[400px] shrink-0">
        <div class="flex flex-1 flex-col gap-7 p-6">
          <section aria-labelledby="score-title" class="flex flex-col gap-2">
            <h3 id="score-title" class="text-text-muted mono-meta">Pontos de integridade</h3>
            <p class="text-red-text display-xl" :class="glow">+80</p>
            <dl class="flex flex-col pt-2">
              <div
                v-for="line in breakdown"
                :key="line.label"
                class="flex items-center justify-between gap-2 border-b border-line-hair py-2"
              >
                <dt class="text-text-secondary mono-label">{{ line.label }}</dt>
                <dd class="text-text-primary mono-label">{{ line.value }}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="ally-rate" class="flex flex-col gap-3">
            <h3 id="ally-rate" class="flex items-center gap-2 text-text-muted mono-meta">
              <BaseIcon name="cpu" class="text-text-secondary" />
              Taxa de alucinação da IA aliada
            </h3>
            <div
              role="meter"
              aria-valuenow="54"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuetext="54%, antes 58%"
              aria-labelledby="ally-rate"
              aria-describedby="ally-rate-note"
              class="flex flex-col gap-3"
            >
              <p class="flex items-baseline gap-4" aria-hidden="true">
                <span class="text-text-muted display-m">58%</span>
                <BaseIcon name="arrow-right" class="self-center text-text-secondary" />
                <span class="text-red-text display-l" :class="glow">54%</span>
              </p>
              <SegmentBar :value="54" :previous="58" class="h-4" />
            </div>
            <p id="ally-rate-note" class="text-text-secondary mono-meta">
              Precisão de 75% nesta missão. Abaixo de 40% a IA começa a sugerir pistas.
            </p>
          </section>

          <section
            aria-labelledby="badge-name"
            class="flex flex-col gap-3 border border-line-strong p-4"
          >
            <div class="flex items-center gap-3">
              <span class="flex size-10 items-center justify-center bg-human-tint">
                <BaseIcon name="eye" :size="32" class="text-human-accent" />
              </span>
              <div class="flex flex-col gap-0.5">
                <p class="text-text-muted mono-meta">Badge desbloqueado</p>
                <h3 id="badge-name" class="text-text-primary mono-title">Olho Humano</h3>
              </div>
            </div>
            <p class="text-text-secondary mono-meta">
              Encontraste todas as expressões típicas de IA numa missão.
            </p>
          </section>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
