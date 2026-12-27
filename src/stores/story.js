import { defineStore } from 'pinia'
import { INIT_RANK } from './gameState'


export const CHAPTERS = {
    ensino: { label: 'Ensino', level: 1 },
    trabalho: { label: 'Trabalho', level: 2 }
}

export const INIT_CHAPTER = 'ensino'

export const useStoryStore = defineStore('story', {
    state: () => ({
        currentChapter: INIT_CHAPTER,
        decisions: [],
        requiredClearance: INIT_RANK,
        onboardingDone: false
    }),
    getters: {
        ownDecisionRate() {
            if (!this.decisions.length) return 0
            return this.decisions.filter(d => d.ownDecision).length / this.decisions.length
        }
    },
    actions: {
        registerDecision(dilemmaId, ownDecision) {
            this.decisions.push({ dilemmaId, ownDecision, chapter: this.currentChapter })
        },
        advanceChapter() {
            this.currentChapter = 'trabalho'
        },
        checkClearance(missionId) { },
        completeOnboarding() { this.onboardingDone = true }
    },
    persist: true
})