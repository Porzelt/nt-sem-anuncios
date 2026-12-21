/** Tamanho do número do versículo: 70% da letra do texto, nunca menor que 12. */
export function tamanhoNumero(fonte: number): number {
  return Math.max(12, Math.round(fonte * 0.7));
}
