// Textos lidos pelo leitor de tela (TalkBack). Lógica pura, testável no Node.

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

/** '2026-12-21' → '21 de dezembro' ('1º de janeiro' no primeiro dia do mês). */
export function diaPorExtenso(dia: string): string {
  const [, m, d] = dia.split('-').map(Number);
  return `${d === 1 ? '1º' : d} de ${MESES[m - 1]}`;
}

/** "Mateus 5:3" seria lido como horário; por extenso não há dúvida. */
export function referenciaFalada(nomeLivro: string, capitulo: number, de: number, ate = de): string {
  const versiculos = ate === de ? `versículo ${de}` : `versículos ${de} a ${ate}`;
  return `${nomeLivro}, capítulo ${capitulo}, ${versiculos}`;
}
