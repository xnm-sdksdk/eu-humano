import { defineStore } from 'pinia'
import { useStoryStore } from './story'
import ensino from '@/data/capitulo_ensino.json'
import trabalho from '@/data/capitulo_trabalho.json'
import final from '@/data/quiz_final.json'

const QUIZ_PASS_RATE = 0.7

const normalizeQuiz = (capitulo, title, heading) => {
    if (capitulo.quiz) return capitulo.quiz
    if (Array.isArray(capitulo.nos)) {
        const questions = capitulo.nos.flatMap((no) => no.quiz ?? [])
        return { title, heading, requires: null, questions }
    }
    return null
}

export const QUIZZES = {
    ensino: normalizeQuiz(ensino, 'Quiz do capítulo · Ensino', 'Capítulo_1 ensino'),
    trabalho: normalizeQuiz(trabalho, 'Quiz do capítulo · Trabalho', 'Capítulo_2 trabalho'),
    final
}

export const quizTarget = (id) => {
    const quiz = QUIZZES[id]
    if (!quiz) return 0
    return Math.ceil(quiz.questions.length * QUIZ_PASS_RATE)
}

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
        verificationRate() {
            const total = Object.keys(this.userValidations).length
            return total ? 1 : null
        },
        completionRate() {
            return this.reportArchive.length ? this.reportArchive.length / 3 : null
        },
        accuracyRate() {
            const ids = Object.keys(QUIZZES).filter((id) => QUIZZES[id])
            const done = ids.filter((id) => this.quizResult(id)?.passed).length
            return ids.length ? Math.round((done / ids.length) * 100) : null
        },
        quizResult: (state) => (id) => {
            const quiz = QUIZZES[id]
            const correct = state.quizResults[id]
            if (!quiz || correct === undefined) return null
            const total = quiz.questions.length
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
            return (
                Object.keys(QUIZZES)
                    .filter((id) => QUIZZES[id])
                    .find((id) => !this.quizResult(id)?.passed) ?? 'final'
            )
        }
    },
    actions: {
        loadMission(missionData) {
            this.activeMission = missionData
        },
        startMission(id) {
            this.currentMission = Number(id) || this.currentMission
            this.activeMission = id
            this.missionStarted += 1
        },
        consultDoc(missionId, docId) {
            const key = String(missionId)
            this.consultedDocs[key] ??= []
            if (!this.consultedDocs[key].includes(docId)) this.consultedDocs[key].push(docId)
        },
        validateClaim(claimId, isHallucination) {
            this.userValidations[claimId] = Boolean(isHallucination)
        },
        markExpressions(missionId, expressionId) {
            const key = String(missionId)
            this.markedExpressions[key] ??= []
            if (!this.markedExpressions[key].includes(expressionId)) {
                this.markedExpressions[key].push(expressionId)
            }
        },
        archiveReport(missionId) {
            if (!this.reportArchive.includes(missionId)) this.reportArchive.push(missionId)
        },
        completeMission(payload) {
            const id = typeof payload === 'object' && payload !== null ? payload.missao : payload
            this.archiveReport(id)
            this.currentMission = Math.max(this.currentMission, Number(id) || 0)
            this.missionStarted += 1
        },
        submitQuiz(id, correct) {
            if (!QUIZZES[id]) return
            this.quizResults[id] = Math.max(correct, this.quizResults[id] ?? 0)
            const story = useStoryStore()
            if (id === story.currentChapter && this.quizResult(id)?.passed) story.advanceChapter()
        }
    },
    persist: true
})