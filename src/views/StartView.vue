<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import BaseTag from '@/components/atoms/BaseTag.vue'
import HumanMark from '@/components/atoms/HumanMark.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { useMissionStore } from '@/stores/mission'
import { useStoryStore } from '@/stores/story'

const router = useRouter()

const glow = 'text-shadow-red-glow'
const mission = useMissionStore()
const story = useStoryStore()

const enter = () => router.push(story.onboardingDone ? '/base' : '/onboarding')

// Bulletin lines. Each part is plain text or { mark } for a passage marked as human.
const BULLETIN = [
  ['A Assembleia Automatizada aprovou 312 leis esta semana, sem votos contra.'],
  [
    'Segundo o ',
    { mark: 'Instituto Nacional de Estatística Preditiva,' },
    ' 98% dos cidadãos confiam nas decisões do Sistema.',
  ],
  [
    { mark: 'É importante salientar que' },
    ' a participação humana deixou de ser necessária em 2066.',
  ],
  ['Os manuais escolares foram reescritos para refletir a nova realidade.'],
  [{ mark: 'Em suma,' }, ' a sociedade ', { mark: 'nunca esteve tão informada.' }],
]

const MASTER_KEY = [
  'A5 4D CA 18 25 30 BB 1D 6D 13 2C DE D6 23 7B 2E',
  'D9 1E 3F 72 1F CB 19 71 17 44 94 D6 49 3C 9D 5C',
]

// The cell key keeps being cracked: a clock, a count of keys tried and a volatile key that changes
const elapsed = ref(1)
const tried = ref(24)
const volatileKey = ref([
  '34 60 BE 31 20 1E 69 FE DA A0 EE E8 B9 99 7F 5C',
  '7C 29 99 FD AF E5 93 25 3C D6 54 AF 4D FA D7 14',
])

const pad = (n) => String(n).padStart(2, '0')
const clock = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`
const randomRow = () =>
  Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 256)
      .toString(16)
      .toUpperCase()
      .padStart(2, '0'),
  ).join(' ')

let timer
const onKeydown = (event) => {
  // "Prime ENTER para te ligares à resistência": Enter anywhere that isn't a control
  if (event.key !== 'Enter' || event.target.closest('a, button, input, textarea, select')) return
  router.push('/onboarding')
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    elapsed.value += 1
    tried.value += 24
    volatileKey.value = [randomRow(), randomRow()]
  }, 1000)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  clearInterval(timer)
})
</script>

<template>
  <GameScreen :menu="false">
    <div class="flex min-h-0 flex-1">
      <!-- Hero -->
      <section class="flex w-[640px] shrink-0 flex-col px-16 py-12" aria-labelledby="start-title">
        <div class="flex flex-col gap-1">
          <BaseTag type="halluc" label="AUTOMATIZADO" class="self-start" />
          <p class="text-red-text mono-label text-shadow-red-glow-sm">
            AVISO: O Sistema controla 100% dos cargos de decisão.
          </p>
          <p class="text-red-text mono-label text-shadow-red-glow-sm">
            Prime ENTER para te ligares à resistência.
          </p>
        </div>
        <p class="flex items-center gap-2 text-text-muted mono-meta">
          <BaseIcon name="terminal" class="text-red-text" />
          ligação segura · célula 07 · 02:14
        </p>

        <div class="flex-1" />

        <div class="flex flex-col gap-6">
          <h1 id="start-title" class="text-red-text display-xl" :class="glow">EU,<br />HUMANO</h1>
          <p class="text-text-secondary mono-title">
            O Sistema escreve tudo. Ninguém confirma nada.<br />
            Junta-te à resistência e treina uma IA que ainda erra.
          </p>
          <div class="flex items-center gap-3 pt-4">
            iv class="flex items-center gap-3 pt-4">
            <BaseButton
              icon="arrow-right"
              :to="story.onboardingDone ? '/base' : '/onboarding'"
              aria-keyshortcuts="Enter"
            >
              {{ story.onboardingDone ? 'Continuar a resistência' : 'Começar a resistência' }}
            </BaseButton>
            <BaseButton v-if="story.onboardingDone" variant="outline" to="/mission">
              Continuar · Missão {{ String(mission.currentMission).padStart(2, '0') }}
            </BaseButton>
          </div>
        </div>

        <div class="flex-1" />

        <p class="text-text-muted mono-meta">
          Gamificação e Narrativas Interativas · Tecnologias e Desenvolvimento Web · Grupo 01
        </p>
      </section>

      <!-- Windows -->
      <div class="flex min-w-0 flex-1 flex-col gap-6 pt-[72px] pr-12 pb-12">
        <div class="relative flex min-h-0 flex-1 flex-col">
          <AppWindow title="Boletim n.º 4417" subtitle="O Sistema" class="min-h-0 flex-1">
            <div class="flex flex-col gap-5 px-3 pt-2">
              <ol class="flex flex-col gap-5">
                <li v-for="(line, index) in BULLETIN" :key="index" class="flex gap-4">
                  <span class="pt-1 text-text-muted mono-meta" aria-hidden="true">
                    {{ pad(index + 1) }}
                  </span>
                  <p class="text-text-secondary mono-report">
                    <template v-for="(part, p) in line" :key="p">
                      <HumanMark v-if="part.mark">{{ part.mark }}</HumanMark>
                      <template v-else>{{ part }}</template>
                    </template>
                  </p>
                </li>
              </ol>
              <p class="flex items-center gap-3 text-text-muted mono-meta">
                <span
                  class="size-3 bg-human-accent forced-colors:bg-[Highlight]"
                  aria-hidden="true"
                />
                marcado por um humano
              </p>
            </div>
            <template #meta>0,4 s</template>
          </AppWindow>
        </div>

        <AppWindow title="A desencriptar" subtitle="Chave da célula 07">
          <div class="flex flex-col gap-2.5 px-3">
            <p class="text-text-secondary mono-label">
              [{{ clock(elapsed) }}] {{ tried }} chaves testadas
            </p>
            <dl class="flex flex-col gap-2.5">
              <div class="flex gap-3">
                <dt class="whitespace-pre text-text-secondary mono-label">Chave mestra :</dt>
                <dd class="text-text-muted mono-label">
                  <span v-for="row in MASTER_KEY" :key="row" class="block">{{ row }}</span>
                </dd>
              </div>
              <div class="flex gap-3">
                <dt class="whitespace-pre text-text-secondary mono-label">Chave volátil :</dt>
                <dd class="text-text-muted mono-label">
                  <span v-for="(row, r) in volatileKey" :key="r" class="block">{{ row }}</span>
                </dd>
              </div>
            </dl>
          </div>
        </AppWindow>
      </div>
    </div>
  </GameScreen>
</template>
