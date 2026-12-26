import { defineStore } from 'pinia'
import { INIT_RANK } from './gameState'
import ensino from '@/data/capitulo_ensino.json'


export const CHAPTERS = {
    ensino: { label: 'Ensino', level: 1 },
    trabalho: { label: 'Trabalho', level: 2 }
}

export const INIT_CHAPTER = 'ensino'

const DILEMMAS = { ensino }

export const useStoryStore = defineStore('story', {
    state: () => ({
        currentChapter: INIT_CHAPTER,
        decisions: [],
        requiredClearance: INIT_RANK,
        onboardingDone: false
    }),
    getters: {
        ownDecisionRate: (state) => {
            if (!state.decisions.length) return null
            const own = state.decisions.filter((decision) => decision.ownDecision).length
            return Math.round((own / state.decisions.length) * 100)
        },
        dilemmaById: (state) => (id) =>
            DILEMMAS[state.currentChapter]?.dilemmas.find((dilemma) => dilemma.id === id),
        decisionFor: (state) => (id) =>
            state.decisions.find((decision) => decision.dilemmaId === id),
        pendingDilemmaId(state) {
            const last = state.decisions.at(-1)
            if (!last) return DILEMMAS[state.currentChapter]?.start ?? null
            const dilemma = this.dilemmaById(last.dilemmaId)
            return dilemma?.choices.find((choice) => choice.key === last.choice)?.next ?? null
        },
        resumeDilemmaId(state) {
            return this.pendingDilemmaId ?? DILEMMAS[state.currentChapter]?.start ?? null
        },
        canOpenDilemma() {
            return (id) => id === this.pendingDilemmaId || Boolean(this.decisionFor(id))
        },
        previousDilemmaId: (state) => (id) => {
            const index = state.decisions.findIndex((decision) => decision.dilemmaId === id)
            const previous = index === -1 ? state.decisions.length - 1 : index - 1
            return state.decisions[previous]?.dilemmaId ?? null
        }
    },
    actions: {
        registerDecision(dilemmaId, choiceKey) {
            const choice = this.dilemmaById(dilemmaId).choices.find((item) => item.key === choiceKey)
            const index = this.decisions.findIndex((decision) => decision.dilemmaId === dilemmaId)
            if (this.decisions[index]?.choice !== choiceKey) {
                if (index !== -1) this.decisions.splice(index)
                this.decisions.push({ dilemmaId, choice: choiceKey, ownDecision: choice.own })
            }
            return choice.next
        },
        advanceChapter() { },
        checkClearance(missionId) { },
        completeOnboarding() { this.onboardingDone = true }
    },
    persist: true
})
