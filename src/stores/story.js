import { defineStore } from 'pinia'
import { INIT_RANK } from './gameState'
import ensino from '@/data/capitulo_ensino.json'
import trabalho from '@/data/capitulo_trabalho.json'


export const CHAPTERS = {
    ensino: { label: 'Ensino', level: 1 },
    trabalho: { label: 'Trabalho', level: 2 }
}

export const INIT_CHAPTER = 'ensino'

const DILEMMAS = { ensino, trabalho }
const CHAPTER_IDS = Object.keys(CHAPTERS)

export const chapterOfDilemma = (id) =>
    CHAPTER_IDS.find((chapter) => DILEMMAS[chapter].dilemmas.some((dilemma) => dilemma.id === id))

const inChapter = (decisions, chapter) =>
    decisions.filter((decision) => chapterOfDilemma(decision.dilemmaId) === chapter)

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
        dilemmaById: () => (id) =>
            DILEMMAS[chapterOfDilemma(id)]?.dilemmas.find((dilemma) => dilemma.id === id),
        decisionFor: (state) => (id) =>
            state.decisions.find((decision) => decision.dilemmaId === id),
        pendingDilemmaId(state) {
            return (chapter) => {
                const last = inChapter(state.decisions, chapter).at(-1)
                if (!last) return DILEMMAS[chapter].start
                const { choices } = this.dilemmaById(last.dilemmaId)
                return choices.find((choice) => choice.key === last.choice)?.next ?? null
            }
        },
        resumeDilemmaId(state) {
            return this.pendingDilemmaId(state.currentChapter) ?? DILEMMAS[state.currentChapter].start
        },
        canOpenDilemma(state) {
            return (id) => {
                const chapter = chapterOfDilemma(id)
                if (!chapter) return false
                if (this.decisionFor(id)) return true
                const unlocked = CHAPTERS[chapter].level <= CHAPTERS[state.currentChapter].level
                return unlocked && id === this.pendingDilemmaId(chapter)
            }
        },
        previousDilemmaId: (state) => (id) => {
            const decisions = inChapter(state.decisions, chapterOfDilemma(id))
            const index = decisions.findIndex((decision) => decision.dilemmaId === id)
            const previous = index === -1 ? decisions.length - 1 : index - 1
            return decisions[previous]?.dilemmaId ?? null
        }
    },
    actions: {
        registerDecision(dilemmaId, choiceKey) {
            const choice = this.dilemmaById(dilemmaId).choices.find((item) => item.key === choiceKey)
            if (this.decisionFor(dilemmaId)?.choice !== choiceKey) {
                const chapter = chapterOfDilemma(dilemmaId)
                const path = inChapter(this.decisions, chapter)
                const index = path.findIndex((decision) => decision.dilemmaId === dilemmaId)
                const dropped = index === -1 ? [] : path.slice(index)
                this.decisions = this.decisions.filter((decision) => !dropped.includes(decision))
                this.decisions.push({ dilemmaId, choice: choiceKey, ownDecision: choice.own })
            }
            return choice.next
        },
        advanceChapter() {
            const next = CHAPTER_IDS[CHAPTER_IDS.indexOf(this.currentChapter) + 1]
            if (next) this.currentChapter = next
        },
        checkClearance(missionId) { },
        completeOnboarding() { this.onboardingDone = true }
    },
    persist: true
})
