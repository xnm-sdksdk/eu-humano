import { defineStore } from 'pinia'
import { INIT_RANK } from './gameState'
import ensino from '@/data/capitulo_ensino.json'
import trabalho from '@/data/capitulo_trabalho.json'

const CHAPTERS_DATA = { ensino, trabalho }
const CHAPTER_IDS = Object.keys(CHAPTERS_DATA)

export const CHAPTERS = Object.fromEntries(
    CHAPTER_IDS.map((key, index) => [
        key,
        {
            label: key.charAt(0).toUpperCase() + key.slice(1),
            level: index + 1,
        },
    ]),
)

export const INIT_CHAPTER = CHAPTER_IDS[0]

const rawNodesOf = (chapter) => {
    const data = CHAPTERS_DATA[chapter]
    if (!data) return []
    return [...(data.nos ?? []), ...(data.dilemmas ?? [])]
}

const idOf = (node) => node?.id ?? node?.nodeId ?? null

const startOf = (chapter) => {
    const data = CHAPTERS_DATA[chapter]
    return data?.start ?? data?.noInicial ?? null
}

const asDilemma = (node) => {
    if (!node) return null
    if (node.question) return node
    if (node.nodeId) {
        return {
            id: node.nodeId,
            placeholder: node.placeholder ?? false,
            context: node.title,
            question: node.title,
            detail: node.text,
            suggestion: node.suggestion ?? '',
            choices: (node.choices ?? []).map((choice) => ({
                key: choice.key ?? choice.id,
                own:
                    choice.own ??
                    (choice.eventoKPI === 'verificacao' || choice.eventoKPI === 'verificacao_parcial'),
                title: choice.label ?? choice.title,
                text: choice.text ?? '',
                next: choice.next ?? choice.nextNode ?? null,
            })),
        }
    }
    return node
}

export const chapterOfDilemma = (id) =>
    CHAPTER_IDS.find((chapter) => rawNodesOf(chapter).some((node) => idOf(node) === id))

const inChapter = (decisions, chapter) =>
    decisions.filter((decision) => chapterOfDilemma(decision.dilemmaId) === chapter)

export const useStoryStore = defineStore('story', {
    state: () => ({
        currentChapter: INIT_CHAPTER,
        decisions: [],
        requiredClearance: INIT_RANK,
        onboardingDone: false,
    }),
    getters: {
        ownDecisionRate: (state) => {
            if (!state.decisions.length) return null
            const own = state.decisions.filter((decision) => decision.ownDecision).length
            return Math.round((own / state.decisions.length) * 100)
        },
        dilemmaById: () => (id) => {
            const chapter = chapterOfDilemma(id)
            if (!chapter) return null
            return asDilemma(rawNodesOf(chapter).find((node) => idOf(node) === id))
        },
        decisionFor: (state) => (id) => state.decisions.find((decision) => decision.dilemmaId === id),
        pendingDilemmaId(state) {
            return (chapter) => {
                if (!CHAPTERS_DATA[chapter]) return null
                const last = inChapter(state.decisions, chapter).at(-1)
                if (!last) return startOf(chapter)
                const dilemma = this.dilemmaById(last.dilemmaId)
                const choice = dilemma?.choices.find((item) => item.key === last.choice)
                return choice?.next ?? null
            }
        },
        resumeDilemmaId(state) {
            const pending = this.pendingDilemmaId(state.currentChapter)
            if (pending) return pending
            const hasDecisions = inChapter(state.decisions, state.currentChapter).length > 0
            return hasDecisions ? null : startOf(state.currentChapter)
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
            const chapter = chapterOfDilemma(id)
            if (!chapter) return null
            const decisions = inChapter(state.decisions, chapter)
            const index = decisions.findIndex((decision) => decision.dilemmaId === id)
            const previous = index === -1 ? decisions.length - 1 : index - 1
            return decisions[previous]?.dilemmaId ?? null
        },
    },
    actions: {
        registerDecision(dilemmaId, choiceKey) {
            const dilemma = this.dilemmaById(dilemmaId)
            const choice = dilemma?.choices.find((item) => item.key === choiceKey)
            if (!dilemma || !choice) return null
            if (this.decisionFor(dilemmaId)?.choice !== choiceKey) {
                const chapter = chapterOfDilemma(dilemmaId)
                const path = inChapter(this.decisions, chapter)
                const index = path.findIndex((decision) => decision.dilemmaId === dilemmaId)
                const dropped = index === -1 ? [] : path.slice(index)
                this.decisions = this.decisions.filter((decision) => !dropped.includes(decision))
                this.decisions.push({
                    dilemmaId,
                    choice: choiceKey,
                    ownDecision: Boolean(choice.own),
                })
            }
            return choice.next ?? null
        },
        advanceChapter() {
            const next = CHAPTER_IDS[CHAPTER_IDS.indexOf(this.currentChapter) + 1]
            if (next) this.currentChapter = next
        },
        checkClearance() { },
        completeOnboarding() {
            this.onboardingDone = true
        },
    },
    persist: true,
})
