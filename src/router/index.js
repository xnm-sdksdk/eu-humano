import { createRouter, createWebHashHistory } from 'vue-router'
import StartView from '@/views/StartView.vue'
import { useMissionStore } from '@/stores/mission'
import { useStoryStore } from '@/stores/story'

// One route per screen of the Figma file (Ecrãs v2 · retro), in play order
const router = createRouter({
  // Hash URLs, because GitHub Pages can't serve index.html for paths like /mission
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'start', // 01 Ecrã inicial
      component: StartView,
    },
    {
      path: '/onboarding',
      name: 'onboarding', // 02 Recrutamento
      component: () => import('@/views/OnboardingView.vue'),
    },
    {
      path: '/base',
      name: 'base', // 03 Base da célula
      component: () => import('@/views/BaseView.vue'),
    },
    {
      path: '/mission/alert',
      name: 'mission-alert', // 04 Alerta de missão
      component: () => import('@/views/MissionAlertView.vue'),
    },
    {
      path: '/mission',
      name: 'mission', // 05 Análise de relatório
      component: () => import('@/views/MissionView.vue'),
    },
    {
      path: '/mission/result',
      name: 'mission-result', // 06 Resultado da missão
      component: () => import('@/views/MissionResultView.vue'),
    },
    {
      path: '/dilema/:id?',
      name: 'dilema', // 07 Dilema
      component: () => import('@/views/DilemaView.vue'),
      props: true,
    },
    {
      path: '/archive',
      name: 'archive', // 08 Arquivo de relatórios
      component: () => import('@/views/ArchiveView.vue'),
    },
    {
      path: '/quiz/:id?',
      name: 'quiz', // 09 Quiz do capítulo
      component: () => import('@/views/QuizView.vue'),
      props: true,
    },
    {
      path: '/rank',
      name: 'rank', // 10 Nova patente
      component: () => import('@/views/RankView.vue'),
    },
    {
      path: '/profile',
      name: 'profile', // 11 Perfil
      component: () => import('@/views/ProfileView.vue'),
    },
    {
      path: '/design-system',
      name: 'design-system',
      component: () => import('@/views/DesignSystemView.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const story = useStoryStore()
  if (!story.onboardingDone && to.name !== 'start' && to.name !== 'onboarding') return { name: 'start' }
  if (story.onboardingDone && to.name === 'start') return { name: 'base' }
  return true
})

router.beforeEach((to) => {
  if (to.name !== 'dilema') return
  const story = useStoryStore()
  const id = to.params.id
  if (id && story.canOpenDilemma(id)) return
  const resume = story.resumeDilemmaId
  if (resume && resume !== id && story.canOpenDilemma(resume)) {
    return { name: 'dilema', params: { id: resume }, replace: true }
  }
  return { name: 'base' }
})

router.beforeEach((to) => {
  if (to.name !== 'quiz') return
  const mission = useMissionStore()
  const id = to.params.id
  if (id && mission.canOpenQuiz(id)) return
  const next = mission.currentQuizId
  if (next && next !== id && mission.canOpenQuiz(next)) {
    return { name: 'quiz', params: { id: next }, replace: true }
  }
  return { name: 'base' }
})

export default router
