<script setup>
import { ref, computed } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import BaseTab from '@/components/atoms/BaseTab.vue'
import BaseTag from '@/components/atoms/BaseTag.vue'
import FunctionKey from '@/components/atoms/FunctionKey.vue'
import HumanMark from '@/components/atoms/HumanMark.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import MenuItem from '@/components/atoms/MenuItem.vue'
import AbilityRow from '@/components/molecules/AbilityRow.vue'
import ArchiveEntry from '@/components/molecules/ArchiveEntry.vue'
import BlockGauge from '@/components/molecules/BlockGauge.vue'
import DocItem from '@/components/molecules/DocItem.vue'
import MissionRow from '@/components/molecules/MissionRow.vue'
import StatRow from '@/components/molecules/StatRow.vue'
import TabList from '@/components/molecules/TabList.vue'
import TaskItem from '@/components/molecules/TaskItem.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import CrtGlass from '@/components/organisms/CrtGlass.vue'
import HudBackground from '@/components/organisms/HudBackground.vue'
import MenuBar from '@/components/organisms/MenuBar.vue'
import StatusBar from '@/components/organisms/StatusBar.vue'
import { useGameStateStore } from '@/stores/gameState'

const game = useGameStateStore()
const icons = ['lock', 'circle-check', 'circle', 'file-text', 'check', 'x', 'arrow-right', 'cpu']
const now = ref(new Date())
const hours = computed(() => String(now.value.getHours()).padStart(2, '0'))
const minutes = computed(() => String(now.value.getMinutes()).padStart(2, '0'))
const seconds = computed(() => String(now.value.getSeconds()).padStart(2, '0'))

const chapters = [
  { id: 'ensino', label: 'Capítulo 1 · Ensino', locked: false },
  { id: 'trabalho', label: 'Capítulo 2 · Trabalho', locked: true },
]
const activeChapter = ref('ensino')

const screens = [
  { label: 'Base', to: '/design-system', shortcut: 'F2' },
  { label: 'Arquivo', to: '/progress', shortcut: 'F3' },
  { label: 'Perfil', shortcut: 'F4' },
]
const shortcuts = [
  { key: 'F1', label: 'Ajuda' },
  { key: 'F2', label: 'Base' },
  { key: 'F3', label: 'Arquivo' },
  { key: 'F4', label: 'Perfil' },
  { key: 'F10', label: 'Sair' },
]
const windowOpen = ref(true)
</script>

<template>
  <main class="flex flex-col gap-16 p-8 sm:p-20">
    <h1 class="sr-only">Design system</h1>
    <header class="flex flex-col gap-2">
      <span class="text-red-text mono-meta">01</span>
      <h2 class="text-red-text display-m">Átomos</h2>
    </header>

    <section class="flex flex-col gap-4" aria-labelledby="ds-icons">
      <h3 id="ds-icons" class="text-text-secondary mono-title">Ícones · 24 px</h3>
      <ul class="flex flex-wrap items-center gap-6 text-text-secondary">
        <li v-for="name in icons" :key="name"><BaseIcon :name="name" :label="name" /></li>
      </ul>
    </section>

    <section class="flex flex-col gap-4" aria-labelledby="ds-buttons">
      <h3 id="ds-buttons" class="text-text-secondary mono-title">Botões, etiquetas e teclas</h3>
      <div class="flex flex-wrap items-center gap-10">
        <div class="flex flex-wrap items-center gap-5">
          <BaseButton icon="arrow-right">Continuar</BaseButton>
          <BaseButton variant="link" to="/progress">Abrir arquivo</BaseButton>
          <BaseButton variant="outline" icon="check">Válida</BaseButton>
        </div>
        <FunctionKey key-name="F1" label="Ajuda" />
        <div class="flex items-center gap-5">
          <BaseTag type="valid" />
          <BaseTag type="halluc" />
        </div>
        <p class="text-text-primary mono-report">
          <HumanMark>É importante salientar que</HumanMark>
        </p>
        <KeyCap>V</KeyCap>
      </div>
    </section>

    <section class="flex flex-col gap-4" aria-labelledby="ds-nav">
      <h3 id="ds-nav" class="text-text-secondary mono-title">Navegação</h3>
      <div class="flex flex-wrap items-start gap-10">
        <nav aria-label="Ecrãs" class="flex items-center gap-5">
          <MenuItem to="/design-system" shortcut="F2">Base</MenuItem>
          <MenuItem to="/progress" shortcut="F3">Arquivo</MenuItem>
        </nav>

        <div class="flex flex-col gap-4">
          <TabList label="Capítulos">
            <BaseTab
              v-for="chapter in chapters"
              :id="`tab-${chapter.id}`"
              :key="chapter.id"
              :active="activeChapter === chapter.id"
              :locked="chapter.locked"
              :controls="`panel-${chapter.id}`"
              @select="activeChapter = chapter.id"
            >
              {{ chapter.label }}
            </BaseTab>
          </TabList>
          <div
            v-for="chapter in chapters"
            v-show="activeChapter === chapter.id"
            :id="`panel-${chapter.id}`"
            :key="chapter.id"
            role="tabpanel"
            :aria-labelledby="`tab-${chapter.id}`"
            tabindex="0"
            class="text-text-muted mono-meta"
          >
            Conteúdo de {{ chapter.label }}
          </div>
        </div>
      </div>
    </section>

    <header class="flex flex-col gap-2">
      <span class="text-red-text mono-meta">02</span>
      <h2 class="text-red-text display-m">Moléculas</h2>
    </header>

    <section class="flex flex-col gap-4" aria-labelledby="ds-rows">
      <h3 id="ds-rows" class="text-text-secondary mono-title">Linhas e indicadores</h3>
      <div class="flex flex-wrap items-start gap-10">
        <ol class="flex w-full max-w-[626px] flex-col gap-4">
          <MissionRow number="01" title="Censo escolar 2070" meta="94% · +140 pts" state="done" />
          <MissionRow
            number="03"
            title="Relatório de aproveitamento escolar"
            meta="2 de 4 afirmações"
            state="current"
            to="/mission"
          />
          <MissionRow
            number="04"
            title="Manual de história, edição 2071"
            meta="requer 1 500 pts"
            state="locked"
          />
        </ol>

        <div class="flex w-[282px] flex-col gap-6 pt-5">
          <StatRow label="Precisão" hint="acertos nas afirmações" value="82%" />
          <ArchiveEntry code="REL-0012" title="Censo escolar 2070">
            Coimbra tinha 41 escolas em 2070. Hoje restam 9 edifícios ativos.
          </ArchiveEntry>
        </div>

        <div class="flex w-[282px] flex-col gap-6 pt-5">
          <BlockGauge
            label="IA aliada"
            caption="Taxa de alucinação"
            :value="58"
            note="−2 pts na última missão"
          />
          <DocItem
            title="Censo escolar 2070, distrito de Coimbra"
            meta="REL-0012 · consultado"
            to="/progress"
          />
          <AbilityRow label="Sugerir pistas" requirement="< 40%" />
        </div>
      </div>

      <div class="grid w-full max-w-[1230px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <TaskItem label="Classificar afirmações" meta="2 / 4" done />
        <TaskItem label="Classificar afirmações" meta="2 / 4" done disabled />
        <TaskItem label="Consultar o arquivo" meta="1 aberto" />
        <TaskItem label="Consultar o arquivo" meta="1 aberto" disabled />
      </div>
    </section>
    <header class="flex flex-col gap-2">
      <span class="text-red-text mono-meta">03</span>
      <h2 class="text-red-text display-m">Organismos</h2>
    </header>

    <section class="flex flex-col gap-4" aria-labelledby="ds-structure">
      <h3 id="ds-structure" class="text-text-secondary mono-title">Estrutura do ecrã</h3>
      <div class="flex flex-col gap-10">
        <MenuBar
          chapter="Capítulo 1 · Ensino"
          :items="screens"
          :time="`${hours}:${minutes}:${seconds}`"
          :points="game.playerScore"
          :rank="game.rankLabel"
        />

        <AppWindow
          v-if="windowOpen"
          title="Arquivo"
          subtitle="Entradas recentes"
          :level="4"
          collapsible
          closable
          class="h-[440px] w-[336px]"
          @close="windowOpen = false"
        >
          <p class="text-text-muted mono-meta">Entradas recentes no arquivo</p>
          <ArchiveEntry code="REL-0012" title="Censo escolar 2070">
            Coimbra tinha 41 escolas em 2070. Hoje restam 9 edifícios ativos.
          </ArchiveEntry>
          <ArchiveEntry code="REL-0011" title="Comunicado sobre exames">
            Os exames passaram a ser corrigidos em 0,2 s. Não há recurso.
          </ArchiveEntry>
          <BaseButton variant="link" to="/progress" class="self-start">Abrir arquivo</BaseButton>
        </AppWindow>
        <BaseButton v-else variant="link" class="self-start" @click="windowOpen = true">
          Reabrir janela
        </BaseButton>

        <StatusBar :shortcuts="shortcuts" status="Célula 07 · Ligação segura · 9600 baud" />
      </div>
    </section>

    <section class="flex flex-col gap-4" aria-labelledby="ds-background">
      <h3 id="ds-background" class="text-text-secondary mono-title">
        Fundo do ecrã · HUD por trás, vidro CRT por cima
      </h3>
      <div class="relative aspect-[16/10] w-full max-w-[1440px] overflow-hidden bg-bg-base">
        <HudBackground />
        <CrtGlass />
      </div>
    </section>
  </main>
</template>
