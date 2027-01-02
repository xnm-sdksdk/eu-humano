import { defineStore } from 'pinia'
import capituloEnsino from '../data/capitulo_ensino.json'
import capituloTrabalho from '../data/capitulo_trabalho.json'

export const RANKS = {
    resistente: { label: 'Resistente', level: 1, minPoints: 0 },
    combatente: { label: 'Combatente', level: 2, minPoints: 200 },
    sabotador: { label: 'Sabotador', level: 3, minPoints: 500 },
    operador: { label: 'Operador', level: 4, minPoints: 900 },
    lider_celula: { label: 'Líder de Célula', level: 5, minPoints: 1300 },
}

export const INIT_RANK = 'resistente'

const capitulos = {
    ensino: capituloEnsino,
    trabalho: capituloTrabalho,
}

const nodesOf = (data) => {
    if (Array.isArray(data.nos)) return data.nos
    if (Array.isArray(data.dilemmas)) return data.dilemmas
    return []
}

const idOf = (node) => node.nodeId ?? node.id ?? null

const startOf = (data) => data.noInicial ?? data.start ?? null

export const useGameStateStore = defineStore('gameState', {
    state: () => ({
        playerScore: 0,
        userBadges: [],
        currentRank: INIT_RANK,
        unlockedSkills: [],
        hallucinationRate: 0.6,
        capituloAtual: 'ensino',
        currentNodeId: null,
        nodes: {},
        variaveis: { sinalHumanidade: 100, bateriaMissao: 100 },
        kpis: {
            decisoes: 0,
            verificacoes: 0,
            verificacoesParciais: 0,
            missoesConcluidas: 0,
            quizesCertos: 0,
            quizesTotais: 0,
        },
        scoring: {
            correctClaim: 20,
            correctExpression: 10,
            falsePositive: -10,
        },
    }),
    getters: {
        rank() {
            const score = this.playerScore
            let current = RANKS[INIT_RANK]
            for (const key in RANKS) {
                if (score >= RANKS[key].minPoints) current = RANKS[key]
            }
            return current
        },
        rankLabel() {
            return this.rank.label ?? 'Sem Patente'
        },
        currentNode: (state) => state.nodes[state.currentNodeId] ?? null,
        inMission() {
            return this.currentNode?.tipo === 'desafio'
        },
    },
    actions: {
        async loadChapter(chapter) {
            const data = capitulos[chapter]
            if (!data) return

            this.capituloAtual = chapter
            const nodes = nodesOf(data)

            this.nodes = Object.fromEntries(nodes.map((node) => [idOf(node), node]))
            this.currentNodeId = startOf(data)
        },
        applyChoice(choice) {
            for (const [variavel, delta] of Object.entries(choice.effects ?? {})) {
                if (typeof this.variaveis[variavel] === 'number') {
                    this.variaveis[variavel] += delta
                } else {
                    this.variaveis[variavel] = delta
                }
            }

            if (choice.badge && !this.userBadges.includes(choice.badge)) {
                this.userBadges.push(choice.badge)
            }

            this.kpis.decisoes++
            if (choice.eventoKPI === 'verificacao') this.kpis.verificacoes++
            if (choice.eventoKPI === 'verificacao_parcial') this.kpis.verificacoesParciais++

            this.currentNodeId = choice.nextNode ?? choice.next ?? null
        },
        addScore(points) {
            this.playerScore += points
        },
        addBadges(badge) {
            if (badge && !this.userBadges.includes(badge)) {
                this.userBadges.push(badge)
            }
        },
        updateHallucinationRate(delta = 0) {
            this.hallucinationRate = Math.min(1, Math.max(0, this.hallucinationRate + delta))
        },
        promoteRank() { },
        unlockAbility(ability) {
            if (ability && !this.unlockedSkills.includes(ability)) {
                this.unlockedSkills.push(ability)
            }
        },
    },

    persist: true,
})
