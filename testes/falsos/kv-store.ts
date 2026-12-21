// Substituto em memória de `expo-sqlite/kv-store` (só a API síncrona usada
// pelo app). Ver testes/registrar.mjs.
const dados = new Map<string, string>();

const Storage = {
  getItemSync(chave: string): string | null {
    return dados.has(chave) ? dados.get(chave)! : null;
  },
  setItemSync(chave: string, valor: string): void {
    dados.set(chave, valor);
  },
};

export default Storage;

/** Apaga tudo: chame em `beforeEach` para simular a primeira abertura. */
export function limparArmazenamento() {
  dados.clear();
}
