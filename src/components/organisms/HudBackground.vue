<script setup>
import base from '@/assets/backgrounds/hud-base.png'

// The HUD is drawn in the 1440 × 900 space of the design and scaled like a cover background.
// Rings measured from the design's bitmap: centre, radius, stroke, segment count, share of each
// segment that is drawn, and how long one turn takes (negative turns the other way).
const RING_GROUPS = [
  {
    cx: 562,
    cy: 125,
    rings: [
      { r: 509, stroke: 63, segments: 60, fill: 0.7, turn: 200 },
      { r: 358, stroke: 4, segments: 156, fill: 0.34, turn: -300 },
      { r: 271, stroke: 18, segments: 96, fill: 0.56, turn: -120 },
    ],
  },
  {
    cx: 1430,
    cy: 910,
    rings: [
      { r: 430, stroke: 55, segments: 64, fill: 0.72, turn: -180 },
      { r: 320, stroke: 4, segments: 144, fill: 0.15, turn: 240 },
    ],
  },
]

const dashes = ({ r, segments, fill }) => {
  const period = (2 * Math.PI * r) / segments
  return `${(period * fill).toFixed(2)} ${(period * (1 - fill)).toFixed(2)}`
}

// Positions as a share of the 1440 × 900 design, so they scale with the screen.
// Each digit flickers on its own beat (duration and delay in seconds) so they never sync up.
const DIGITS = [
  { text: '07', left: 29.2, top: 14.4, duration: 6, delay: 0 },
  { text: '05', left: 93.1, top: 10, duration: 7.5, delay: 2.1 },
  { text: '04', left: 6.7, top: 66.7, duration: 9, delay: 4.3 },
  { text: '02', left: 48.6, top: 93.3, duration: 6.8, delay: 1.2 },
  { text: '09', left: 84, top: 46.7, duration: 8.2, delay: 3.4 },
  { text: '06', left: 37.5, top: 40, duration: 10, delay: 5.6 },
]

const STORE_CODE = `export const useResistencia = defineStore('resistencia', {
  state: () => ({
    currentMission: 1,
    hallucinationRate: 0.6,
    playerScore: 0,
    userValidations: {},
    userBadges: [],
    accuracyRate: 0.0,
    currentChapter: 'ensino',
    currentRank: 'resistente',
    consultedDocs: {},
    markedExpressions: {},
    decisions: [],
    reportArchive: [],
    unlockedAbilities: [],
  }),
  actions: {
    validateClaim(claimId, isHallucination) {
      this.userValidations[claimId] = isHallucination
    },
    updateHallucinationRate(delta) {
      this.hallucinationRate = Math.min(1,
        Math.max(0, this.hallucinationRate + delta))
      if (this.hallucinationRate < 0.4) this.unlockAbility('pistas')
      if (this.hallucinationRate < 0.2) this.unlockAbility('destaque')
    },
    addScore(points) { this.playerScore += points },
    consultDoc(missionId, docId) {
      (this.consultedDocs[missionId] ??= []).push(docId)
    },
    registerDecision(dilemmaId, ownDecision) {
      this.decisions.push({ dilemmaId, ownDecision })
    },
    archiveReport(missionId) { this.reportArchive.push(missionId) },
    submitQuiz(chapterId, score) {
      this.quizResults[chapterId] = score
      if (score >= 70) { this.advanceChapter(); this.promoteRank() }
    },
  },
})`
</script>

<template>
  <div
    class="pointer-events-none absolute inset-0 overflow-hidden bg-bg-base select-none forced-colors:hidden"
    aria-hidden="true"
  >
    <svg
      class="absolute inset-0 size-full animate-hud-drift motion-reduce:animate-none"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
    >
      <image :href="base" width="1440" height="900" style="image-rendering: pixelated" />

      <g v-for="group in RING_GROUPS" :key="`${group.cx}-${group.cy}`" class="text-red-hud">
        <circle
          v-for="ring in group.rings"
          :key="ring.r"
          :cx="group.cx"
          :cy="group.cy"
          :r="ring.r"
          fill="none"
          stroke="currentColor"
          :stroke-width="ring.stroke"
          :stroke-dasharray="dashes(ring)"
          class="animate-spin motion-reduce:animate-none"
          :style="{
            transformBox: 'view-box',
            transformOrigin: `${group.cx}px ${group.cy}px`,
            animationDuration: `${Math.abs(ring.turn)}s`,
            animationDirection: ring.turn < 0 ? 'reverse' : 'normal',
          }"
        />
      </g>

      <g
        class="animate-band-rise text-red-deep motion-reduce:animate-none"
        style="transform-box: view-box"
      >
        <rect y="300" width="1440" height="20" fill="currentColor" />
        <rect y="328" width="1440" height="8" fill="currentColor" />
      </g>
    </svg>

    <div
      class="absolute top-[8.9%] bottom-0 left-[59.7%] hidden overflow-hidden mask-y-from-85% mask-y-to-100% lg:block"
    >
      <div class="animate-code-scroll motion-reduce:animate-none">
        <pre class="pb-10 text-red-decor-text mono-label">{{ STORE_CODE }}</pre>
        <pre class="pb-10 text-red-decor-text mono-label">{{ STORE_CODE }}</pre>
      </div>
    </div>

    <span
      v-for="digit in DIGITS"
      :key="digit.text"
      class="absolute animate-digit-flicker text-red-decor-text display-m motion-reduce:animate-none"
      :style="{
        left: `${digit.left}%`,
        top: `${digit.top}%`,
        animationDuration: `${digit.duration}s`,
        animationDelay: `${digit.delay}s`,
      }"
    >
      {{ digit.text }}
    </span>
  </div>
</template>
