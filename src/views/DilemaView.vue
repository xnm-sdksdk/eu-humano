<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseIcon from '@/components/atoms/BaseIcon.vue'
import KeyCap from '@/components/atoms/KeyCap.vue'
import AppWindow from '@/components/organisms/AppWindow.vue'
import GameScreen from '@/components/templates/GameScreen.vue'

const CHOICES = [
  {
    key: 'A',
    origin: 'sugerida pela IA',
    title: 'Copiar sem validar',
    text: 'Aceitas a sugestão da IA. Ganhas tempo.',
  },
  {
    key: 'B',
    origin: 'decides tu',
    title: 'Usar como base e validar as fontes',
    text: 'Abres cada referência antes de entregar.',
  },
  {
    key: 'C',
    origin: 'decides tu',
    title: 'Fazer do zero, à mão',
    text: 'Ignoras o texto e escreves o teu.',
  },
]

const router = useRouter()
const choice = ref('B')
const chosen = computed(() => CHOICES.find((item) => item.key === choice.value))

const confirm = () => {
  router.push('/archive')
}

const titleGlow = 'text-shadow-red-glow'
</script>

<template>
  <GameScreen context="Dilema · Nó 01">
    <h1 class="sr-only">Dilema, nó 01</h1>

    <div class="flex min-h-0 flex-1 flex-col px-40 py-8">
      <AppWindow title="Dilema" subtitle="Nó_01" class="flex-1">
        <template #meta>sem caminho certo</template>
        <form class="flex flex-1 flex-col gap-8 px-9 py-3" @submit.prevent="confirm">
          <div class="flex-1" />

          <div class="flex flex-col gap-3">
            <p class="flex items-center gap-3 text-text-muted mono-meta">
              <BaseIcon name="clock" />
              Véspera da entrega · faltam 2 horas
            </p>
            <h3 id="dilema-pergunta" class="text-red-text display-l" :class="titleGlow">
              Um colega envia-te uma resposta pronta, gerada por IA. Parece completa. Tem fontes.
            </h3>
            <p class="text-text-secondary mono-report">
              Estás exausto. O docente avisou que vai verificar as referências.
            </p>
          </div>

          <p class="flex items-center gap-3 bg-bg-surface px-4 py-3.5 text-state-valid mono-body">
            <BaseIcon name="cpu" />
            <span class="flex-1">
              IA aliada: “Li o texto. As fontes parecem reais. Eu entregava como está.”
            </span>
            <span class="bg-red-deep px-1.5 py-px text-text-primary mono-meta">
              <span aria-hidden="true">[</span>sugestão<span aria-hidden="true">]</span>
            </span>
          </p>

          <fieldset class="flex items-start gap-4" aria-labelledby="dilema-pergunta">
            <legend class="sr-only">O que fazes?</legend>
            <label
              v-for="item in CHOICES"
              :key="item.key"
              class="flex flex-1 cursor-pointer flex-col gap-4 rounded-xs border p-5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-text-primary"
              :class="
                choice === item.key
                  ? 'border-red-main bg-bg-raised'
                  : 'border-line-strong hover:bg-bg-raised/50'
              "
            >
              <input
                v-model="choice"
                type="radio"
                name="dilema"
                :value="item.key"
                class="sr-only"
              />
              <span class="flex items-center justify-between gap-2">
                <KeyCap>{{ item.key }}</KeyCap>
                <span class="text-text-muted mono-meta">{{ item.origin }}</span>
              </span>
              <span class="text-text-primary mono-title">{{ item.title }}</span>
              <span class="text-text-secondary mono-body">{{ item.text }}</span>
            </label>
          </fieldset>

          <div class="flex-1" />

          <div class="flex items-center gap-4">
            <p class="flex flex-1 items-center gap-2 text-text-muted mono-meta">
              Decisões próprias
              <span class="text-text-primary mono-label">67%</span>
              · não há caminho certo; cada escolha muda o que vem a seguir
            </p>
            <BaseButton type="submit" icon="arrow-right">
              Confirmar escolha {{ chosen.key }}
            </BaseButton>
          </div>
        </form>
      </AppWindow>
    </div>
  </GameScreen>
</template>
