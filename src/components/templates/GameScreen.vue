<script setup>
import { computed, ref, onMounted, onUnmounted, useTemplateRef } from 'vue'
import CrtGlass from '@/components/organisms/CrtGlass.vue'
import HudBackground from '@/components/organisms/HudBackground.vue'
import MenuBar from '@/components/organisms/MenuBar.vue'
import StatusBar from '@/components/organisms/StatusBar.vue'

const props = defineProps({
  menu: { type: Boolean, default: true },
  chapter: { type: String, default: 'Capítulo 1 · Ensino' },
  nav: { type: Boolean, default: false },
  context: { type: String, default: '' },
  time: { type: String, default: '' },
  points: { type: String, default: '1 240' },
  rank: { type: String, default: 'Resistente' },
  activeScreen: { type: String, default: '' },
  modal: { type: Boolean, default: false },
})

const content = useTemplateRef('content')
const now = ref(new Date())
let timer

const hours = computed(() => String(now.value.getHours()).padStart(2, '0'))
const minutes = computed(() => String(now.value.getMinutes()).padStart(2, '0'))
const seconds = computed(() => String(now.value.getSeconds()).padStart(2, '0'))

const currentTime = computed(() => props.time || `${hours.value}:${minutes.value}:${seconds.value}`)

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  clearInterval(timer)
})

const SCREENS = [
  { id: 'base', label: 'Base', to: '/base', shortcut: 'F2' },
  { id: 'archive', label: 'Arquivo', to: '/archive', shortcut: 'F3' },
  { id: 'profile', label: 'Perfil', to: '/profile', shortcut: 'F4' },
]

const screens = computed(() =>
  SCREENS.map((screen) => ({ ...screen, active: screen.id === props.activeScreen })),
)

const SHORTCUTS = [
  { key: 'F1', label: 'Ajuda' },
  { key: 'F2', label: 'Base' },
  { key: 'F3', label: 'Arquivo' },
  { key: 'F4', label: 'Perfil' },
  { key: 'F10', label: 'Sair' },
]
</script>

<template>
  <div class="relative isolate flex h-dvh min-h-[600px] flex-col overflow-hidden bg-bg-base">
    <a
      href="#conteudo"
      :inert="modal"
      @click.prevent="content.focus()"
      class="sr-only z-50 bg-red-main px-3 py-2 text-red-on pixel-label focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
    >
      Saltar para o conteúdo
    </a>

    <HudBackground class="-z-10" />

    <MenuBar
      v-if="menu"
      :inert="modal"
      :chapter="chapter"
      :items="nav ? screens : []"
      :context="context"
      :time="currentTime"
      :points="points"
      :rank="rank"
    />

    <main
      id="conteudo"
      ref="content"
      tabindex="-1"
      class="relative flex min-h-0 flex-1 flex-col outline-none"
    >
      <slot />
    </main>

    <StatusBar
      :inert="modal"
      :shortcuts="SHORTCUTS"
      status="Célula 07 · Ligação segura · 9600 baud"
    />

    <CrtGlass class="z-40 opacity-20" />
  </div>
</template>
