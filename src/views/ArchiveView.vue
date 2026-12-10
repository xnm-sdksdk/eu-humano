<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import BaseTag from '@/components/atoms/BaseTag.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'

const REPORTS = [
  {
    id: 'REL-0013',
    title: 'Relatório de aproveitamento escolar',
    chapter: 'ensino',
    mission: '03',
    used: '0 vezes',
    approved: true,
  },
  {
    id: 'REL-0012',
    title: 'Censo escolar 2070, distrito de Coimbra',
    chapter: 'ensino',
    mission: '01',
    used: '3 vezes',
    approved: true,
    body: [
      'Em 2070 o distrito tinha 41 escolas e 0 docentes humanos. Os alunos assistem às aulas a partir de casa, três dias por semana.',
      'Nove edifícios continuam abertos. Servem de centros de avaliação: os exames são feitos ali, sob câmara.',
    ],
    usedIn: ['Missão 02 · afirmação 03', 'Missão 03 · afirmação 01', 'Missão 03 · afirmação 04'],
  },
  {
    id: 'REL-0011',
    title: 'Comunicado sobre exames automáticos',
    chapter: 'ensino',
    mission: '02',
    used: '1 vez',
    approved: true,
    body: ['Os exames passaram a ser corrigidos em 0,2 s. Não há recurso.'],
  },
  {
    id: 'REL-0010',
    title: 'Extinção dos conselhos pedagógicos',
    chapter: 'ensino',
    mission: '02',
    used: '—',
    approved: false,
  },
  {
    id: 'REL-0009',
    title: 'Registo de queixas, Ministério da Educação Automatizada',
    chapter: 'ensino',
    mission: 'inicial',
    used: '2 vezes',
    approved: true,
  },
  {
    id: 'REL-0004',
    title: 'Publicações indexadas 2069–2071',
    chapter: 'ensino',
    mission: 'inicial',
    used: '4 vezes',
    approved: true,
  },
]

const FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'ensino', label: 'Ensino' },
  { value: 'trabalho', label: 'Trabalho' },
]

const filter = ref('all')
const query = ref('')
const selectedId = ref('REL-0012')

const countFor = (value) =>
  value === 'all' ? REPORTS.length : REPORTS.filter((r) => r.chapter === value).length

const rows = computed(() => {
  const text = query.value.trim().toLowerCase()
  return REPORTS.filter(
    (r) =>
      (filter.value === 'all' || r.chapter === filter.value) &&
      (!text || r.title.toLowerCase().includes(text) || r.id.toLowerCase().includes(text)),
  )
})

const selected = computed(() => REPORTS.find((r) => r.id === selectedId.value))
const missionLabel = (r) =>
  r.mission === 'inicial' ? 'no arquivo inicial' : `na missão ${r.mission}`

// "/" jumps to the search, like in the design's key hint
const search = useTemplateRef('search')
const onKeydown = (event) => {
  if (event.key !== '/' || event.target.closest('input, textarea, [contenteditable]')) return
  event.preventDefault()
  search.value?.focus()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

const titleGlow = 'text-shadow-red-glow'
</script>

<template>
  <GameScreen nav>
    <h1 class="sr-only">Arquivo de relatórios</h1>

    <div class="flex min-h-0 flex-1 gap-5 p-5">
      <AppWindow title="Arquivo" subtitle="Relatórios verificados" class="flex-1">
        <template #meta>{{ `${REPORTS.length} entradas` }}</template>
        <div class="flex flex-col gap-5 px-3 py-1">
          <div class="flex items-center gap-4">
            <div class="flex flex-1 flex-col gap-1">
              <h3 class="text-red-text display-m" :class="titleGlow">Arquivo de relatórios</h3>
              <p class="text-text-secondary mono-body">
                Tudo o que aprovaste passa a ser fonte. Verifica bem o que guardas.
              </p>
            </div>
            <label
              class="flex w-[280px] items-center gap-2 rounded-xs border border-line-strong px-3 py-2 text-text-muted focus-within:border-red-main"
            >
              <BaseIcon name="search" />
              <span class="sr-only">Procurar no arquivo</span>
              <input
                ref="search"
                v-model="query"
                type="search"
                placeholder="Procurar no arquivo"
                aria-keyshortcuts="/"
                class="min-w-0 flex-1 bg-transparent text-text-primary mono-label outline-none placeholder:text-text-muted"
              />
              <KeyCap aria-hidden="true">/</KeyCap>
            </label>
          </div>

          <div class="flex items-center gap-2" role="group" aria-label="Filtrar por capítulo">
            <button
              v-for="item in FILTERS"
              :key="item.value"
              type="button"
              :aria-pressed="filter === item.value"
              class="rounded-xs border px-2.5 py-1.5 mono-label focus-visible:outline-2 focus-visible:outline-red-main"
              :class="
                filter === item.value
                  ? 'border-transparent bg-bg-raised text-text-primary'
                  : 'border-line-hair text-text-secondary hover:bg-bg-raised/50'
              "
              @click="filter = item.value"
            >
              {{ item.label }} {{ countFor(item.value) }}
            </button>
          </div>

          <table class="w-full table-fixed border-collapse text-left">
            <caption class="sr-only">
              Relatórios no arquivo. Escolhe um para ver o detalhe.
            </caption>
            <colgroup>
              <col class="w-[140px]" />
              <col />
              <col class="w-28" />
              <col class="w-44" />
              <col class="w-32" />
            </colgroup>
            <thead>
              <tr class="border-b border-line-hair bg-red-main text-red-on uppercase mono-meta">
                <th scope="col" class="py-1.5 pl-3 font-normal">ID</th>
                <th scope="col" class="py-1.5 pr-4 font-normal">Relatório</th>
                <th scope="col" class="py-1.5 pr-4 font-normal">Missão</th>
                <th scope="col" class="py-1.5 pr-4 font-normal">Usado como fonte</th>
                <th scope="col" class="py-1.5 pr-3 font-normal">Estado</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="report in rows"
                :key="report.id"
                class="cursor-pointer"
                :class="
                  report.id === selectedId
                    ? 'bg-bg-raised shadow-[inset_2px_0_0_var(--color-red-main)]'
                    : 'border-b border-line-hair hover:bg-bg-raised/50'
                "
                :aria-current="report.id === selectedId ? 'true' : undefined"
                @click="selectedId = report.id"
              >
                <td
                  class="py-3 text-text-muted mono-label"
                  :class="report.id === selectedId ? 'pl-3.5' : 'pl-3'"
                >
                  {{ report.id }}
                </td>
                <td class="py-3 pr-4">
                  <button
                    type="button"
                    class="text-left text-text-primary mono-body focus-visible:outline-2 focus-visible:outline-red-main"
                    aria-controls="arquivo-detalhe"
                    :aria-pressed="report.id === selectedId"
                    @click.stop="selectedId = report.id"
                  >
                    {{ report.title }}
                  </button>
                </td>
                <td class="py-3 pr-4 text-text-muted mono-label">{{ report.mission }}</td>
                <td class="py-3 pr-4 text-text-primary mono-label">{{ report.used }}</td>
                <td class="py-3 pr-3">
                  <BaseTag
                    :type="report.approved ? 'valid' : 'halluc'"
                    :label="report.approved ? 'aprovado' : 'rejeitado'"
                  />
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td
                  colspan="5"
                  class="border-b border-line-hair px-3 py-3 text-text-muted mono-label"
                >
                  Nenhum relatório encontrado.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </AppWindow>

      <AppWindow
        id="arquivo-detalhe"
        :title="selected.id"
        subtitle="Detalhe"
        class="w-[440px] shrink-0"
        aria-live="polite"
      >
        <div class="flex flex-col gap-5 px-1 py-1">
          <p class="text-text-muted mono-meta">
            {{ selected.id }} · {{ selected.approved ? 'aprovado' : 'rejeitado' }}
            {{ missionLabel(selected) }}
          </p>
          <h3 class="text-red-text display-s" :class="titleGlow">{{ selected.title }}</h3>
          <p
            v-for="(paragraph, index) in selected.body"
            :key="index"
            class="text-text-secondary mono-body"
          >
            {{ paragraph }}
          </p>

          <div v-if="selected.usedIn?.length" class="flex flex-col gap-2 pt-2">
            <h4 class="text-text-muted mono-meta">Serviu de fonte em</h4>
            <ul class="flex flex-col gap-2">
              <li
                v-for="use in selected.usedIn"
                :key="use"
                class="flex items-center gap-2 text-text-secondary mono-label"
              >
                <BaseIcon name="corner-down-right" class="text-text-muted" />
                {{ use }}
              </li>
            </ul>
          </div>
          <p v-else class="text-text-muted mono-meta">Ainda não serviu de fonte.</p>
        </div>
      </AppWindow>
    </div>
  </GameScreen>
</template>
