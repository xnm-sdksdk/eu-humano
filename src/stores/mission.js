import { defineStore } from 'pinia'
import { useStoryStore } from './story'
import ensino from '@/data/capitulo_ensino.json'
import trabalho from '@/data/capitulo_trabalho.json'
import final from '@/data/quiz_final.json'

export const QUIZZES = {
    ensino: ensino.quiz,
    trabalho: trabalho.quiz,
    final
}

const QUIZ_PASS_RATE = 0.7

export const quizTarget = (id) => Math.ceil(QUIZZES[id].questions.length * QUIZ_PASS_RATE)

export const useMissionStore = defineStore('mission', {
    state: () => ({
        currentMission: 0,
        activeMission: null,
        userValidations: {},
        markedExpressions: {},
        consultedDocs: {},
        missionStarted: 0,
        reportArchive: [],
        quizResults: {}
    }),
    getters: {
        verificationRate() { },
        completionRate() { },
        accuracyRate() { },
        quizResult: (state) => (id) => {
            const correct = state.quizResults[id]
            if (correct === undefined) return null
            const total = QUIZZES[id].questions.length
            return {
                correct,
                total,
                rate: Math.round((correct / total) * 100),
                passed: correct >= quizTarget(id)
            }
        },
        canOpenQuiz() {
            return (id) => {
                const quiz = QUIZZES[id]
                if (!quiz) return false
                return !quiz.requires || Boolean(this.quizResult(quiz.requires)?.passed)
            }
        },
        currentQuizId() {
            return Object.keys(QUIZZES).find((id) => !this.quizResult(id)?.passed) ?? 'final'
        }
    },
    actions: {
        loadMission(missionData) { },
        startMission(id) { },
        consultDoc(missionId, docId) { },
        validateClaim(claimId, isHallucination) { },
        markExpressions(missionId, expressionId) { },
        archiveReport(missionId) { },
        completeMission(id) { },
        submitQuiz(id, correct) {
            this.quizResults[id] = Math.max(correct, this.quizResults[id] ?? 0)
            const story = useStoryStore()
            if (id === story.currentChapter && this.quizResult(id).passed) story.advanceChapter()
        }
    },
    persist: true
})