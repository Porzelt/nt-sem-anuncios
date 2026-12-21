// Substituto de `@/lib/lembrete` (notificações ficam fora destes testes):
// só conta as chamadas feitas por lidos.ts.
export const chamadas = { reagendar: 0, convidar: 0 };

export function zerarChamadas() {
  chamadas.reagendar = 0;
  chamadas.convidar = 0;
}

export async function reagendarLembretes() {
  chamadas.reagendar++;
}

export function convidarLembreteUmaVez() {
  chamadas.convidar++;
}
