export interface Tema {
  id: string
  nome: string
  cor: string
  pergunta: string
}

// Cada cor é uma lente de leitura: ao marcar, você já classifica o que está vendo.
export const TEMAS: Tema[] = [
  { id: 'motivacao', nome: 'Motivação', cor: '#facc15', pergunta: 'O que move a pessoa?' },
  { id: 'escolha', nome: 'Escolha', cor: '#4ade80', pergunta: 'O que foi decidido, e entre quais opções?' },
  { id: 'vies', nome: 'Viés', cor: '#60a5fa', pergunta: 'Qual atalho mental ou erro de julgamento?' },
  { id: 'emocao', nome: 'Emoção', cor: '#f472b6', pergunta: 'Que emoção guiou a ação?' },
  { id: 'social', nome: 'Social', cor: '#c084fc', pergunta: 'Qual influência do grupo, norma ou status?' },
  { id: 'habito', nome: 'Hábito', cor: '#fb923c', pergunta: 'O que virou automático, e por quê?' },
  { id: 'ideia', nome: 'Ideia / dúvida', cor: '#94a3b8', pergunta: 'O que merece voltar depois?' },
]

export const temaPorId = (id: string): Tema => TEMAS.find((t) => t.id === id) ?? TEMAS[TEMAS.length - 1]
