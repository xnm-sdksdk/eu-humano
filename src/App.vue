<script setup>
import { onMounted } from 'vue'
import { useGameStateStore } from '@/stores/gameState'
import { useStoryStore } from '@/stores/story'

const game = useGameStateStore()
const story = useStoryStore()

onMounted(() => {
  void game.loadChapter(story.onboardingDone ? story.currentChapter : 'ensino')
})
</script>

<template>
  <RouterView />
</template>
