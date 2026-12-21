// Substituto de `expo-store-review`: conta quantas vezes a janela foi pedida.
export const chamadas = { requestReview: 0 };
export let disponivel = true;

export function definirDisponivel(valor: boolean) {
  disponivel = valor;
}

export async function isAvailableAsync() {
  return disponivel;
}

export async function requestReview() {
  chamadas.requestReview++;
  if (falhar) throw new Error('janela indisponível');
}

export let falhar = false;

export function definirFalha(valor: boolean) {
  falhar = valor;
}
