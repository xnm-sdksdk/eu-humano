<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import RankLadder from '@/components/screens/rank/RankLadder.vue'
import GameScreen from '@/components/templates/GameScreen.vue'
import { useMissionStore } from '@/stores/mission'

const router = useRouter()
const dialog = useTemplateRef('dialog')
const mission = useMissionStore()
const quiz = computed(() => mission.quizResult('ensino'))

const UNLOCKS = [
  { title: 'Capítulo 2 · Trabalho', meta: '4 missões novas', icon: 'unlock' },
  { title: 'Pensador Livre', meta: 'badge desbloqueado', icon: 'git-branch' },
]

const toProfile = () => {
  router.push('/profile')
}

const onKeydown = (event) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    toProfile()
  }
}

onMounted(async () => {
  window.addEventListener('keydown', onKeydown)
  await nextTick()
  dialog.value?.focus()
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <GameScreen nav modal active-screen="base" points="1 520" rank="Combatente">
    <!-- The screen behind the order, dimmed and out of reach while the dialog is open -->
    <div class="flex flex-col gap-3 px-[360px] py-8" aria-hidden="true" inert>
      <span v-for="n in 5" :key="n" class="h-16 bg-bg-surface" />
    </div>

    <div class="fixed inset-0 z-30 flex items-center justify-center bg-bg-base/80 p-5">
      <div
        ref="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rank-title"
        aria-describedby="rank-summary"
        tabindex="-1"
        class="w-[640px] max-w-full outline-none"
      >
        <AppWindow title="Promoção" subtitle="Ordem do recrutador" closable @close="toProfile">
          <div class="flex flex-col gap-7 px-5 py-3">
            <p v-if="quiz" class="text-text-muted mono-meta">
              Quiz do Ensino: {{ quiz.correct }} de {{ quiz.total }} certas · capítulo concluído
            </p>

            <h1 id="rank-title" class="flex flex-col gap-2">
              <span class="text-text-secondary mono-label">Nova patente</span>
              <span class="text-red-text display-xl text-shadow-red-glow"> Combatente </span>
            </h1>

            <RankLadder :current="1" />

            <p id="rank-summary" class="text-text-secondary mono-body">
              O recrutador confia-te missões com autorização de nível 2. O capítulo Trabalho está
              aberto: as fontes parecem credíveis e os erros escondem-se melhor.
            </p>

            <ul class="flex gap-3" aria-label="Desbloqueado">
              <li
                v-for="unlock in UNLOCKS"
                :key="unlock.title"
                class="flex flex-1 items-center gap-3 rounded-xs border border-line-hair p-3"
              >
                <BaseIcon :name="unlock.icon" class="text-text-secondary" />
                <span class="flex flex-col gap-0.5">
                  <span class="text-text-primary mono-label">{{ unlock.title }}</span>
                  <span class="text-text-muted mono-meta">{{ unlock.meta }}</span>
                </span>
              </li>
            </ul>

            <div class="flex items-center justify-end gap-3">
              <BaseButton variant="link" to="/profile">Ver perfil</BaseButton>
              <BaseButton icon="arrow-right" to="/base">Entrar no Trabalho</BaseButton>
            </div>
          </div>
        </AppWindow>
      </div>
    </div>
  </GameScreen>
</template>
