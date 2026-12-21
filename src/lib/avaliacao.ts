// Pedido de avaliação com a janela oficial do Google Play (dentro do app).
// Convida quem usa o app: no 3º, no 10º e no 30º dia de uso, com pelo menos
// 60 dias entre um pedido e outro, ao voltar da leitura para o início. O
// próprio Google ainda limita quantas vezes a janela aparece e não informa se
// a pessoa avaliou. Seguindo a orientação do Google, não há pergunta antes da
// janela ("gostou?", "dê 5 estrelas"). Regra explicada em docs/regra-avaliacao.md.
import Storage from 'expo-sqlite/kv-store';
import * as StoreReview from 'expo-store-review';

import { dataLocal, diasDeLeitura } from '@/lib/ofensiva';

/** Quantos pedidos já foram feitos (a chave já existia na 1.4). */
const CHAVE_FEITOS = 'pedidosAvaliacao';
const CHAVE_ULTIMO = 'ultimoPedidoAvaliacao';
const CHAVE_TENTATIVA = 'tentativaAvaliacao';
const CHAVE_USO = 'diasDeUso';

const DIAS_DO_PEDIDO = [3, 10, 30];
const INTERVALO = 60;

// Só em memória: o pedido nunca sai ao abrir o app, só ao voltar da leitura.
let leuAgora = false;
let adiado = false;

function lerUso(): string[] {
  try {
    const dias = JSON.parse(Storage.getItemSync(CHAVE_USO) ?? '[]');
    return Array.isArray(dias) ? dias : [];
  } catch {
    return [];
  }
}

/** Um capítulo foi aberto: conta o dia de uso, marcado como lido ou não. */
export function registrarUso(hoje = dataLocal()) {
  leuAgora = true;
  const dias = lerUso();
  if (dias.includes(hoje)) return;
  // O último pedido é no 30º dia: não precisa guardar muito mais que isso.
  Storage.setItemSync(CHAVE_USO, JSON.stringify([...dias, hoje].slice(-60)));
}

/** Outro aviso apareceu durante a leitura: o pedido fica para a próxima volta. */
export function adiarPedido() {
  adiado = true;
}

function diasEntre(a: string, b: string): number {
  const dia = (s: string) => {
    const [ano, mes, d] = s.split('-').map(Number);
    return Date.UTC(ano, mes - 1, d) / 86_400_000;
  };
  // Valor absoluto: se o relógio do celular foi corrigido, o intervalo vale igual.
  return Math.abs(dia(a) - dia(b));
}

/** Se já é hora de pedir, pelos dias de uso e pelos pedidos anteriores. */
export function podePedirAvaliacao(hoje = dataLocal()): boolean {
  const feitos = Number(Storage.getItemSync(CHAVE_FEITOS) ?? 0) || 0;
  if (feitos >= DIAS_DO_PEDIDO.length) return false;
  if (Storage.getItemSync(CHAVE_TENTATIVA) === hoje) return false;
  const ultimo = Storage.getItemSync(CHAVE_ULTIMO);
  if (feitos > 0 && !ultimo) {
    // Pedido feito pela 1.4, que não guardava a data: o intervalo conta de hoje.
    Storage.setItemSync(CHAVE_ULTIMO, hoje);
    return false;
  }
  if (ultimo && diasEntre(ultimo, hoje) < INTERVALO) return false;
  // Os dias de leitura guardados antes da 1.5 também são dias de uso.
  const uso = new Set([...lerUso(), ...diasDeLeitura()]).size;
  return uso >= DIAS_DO_PEDIDO[feitos];
}

/**
 * Chamada sempre que o início aparece. Diz se é para pedir agora: só ao voltar
 * da leitura e se nenhum outro aviso apareceu (ex.: comemoração de um marco).
 */
export function devePedirAoVoltar(houveAviso: boolean, hoje = dataLocal()): boolean {
  const momento = leuAgora && !adiado && !houveAviso;
  leuAgora = false;
  adiado = false;
  return momento && podePedirAvaliacao(hoje);
}

/** Mostra a janela do Google Play. Só conta como feito se não houver erro. */
export async function pedirAvaliacao(hoje = dataLocal()) {
  Storage.setItemSync(CHAVE_TENTATIVA, hoje);
  try {
    if (!(await StoreReview.isAvailableAsync())) return;
    await StoreReview.requestReview();
  } catch {
    // Tenta de novo em outro dia. Há também o botão "Avaliar" nos Ajustes.
    return;
  }
  const feitos = Number(Storage.getItemSync(CHAVE_FEITOS) ?? 0) || 0;
  Storage.setItemSync(CHAVE_FEITOS, String(feitos + 1));
  Storage.setItemSync(CHAVE_ULTIMO, hoje);
}
