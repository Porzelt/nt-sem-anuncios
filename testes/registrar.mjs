// Carregado com `node --import ./testes/registrar.mjs --test ...`.
// Faz o Node entender os imports do app sem instalar nada:
// - `@/x` → `src/x` (alias do tsconfig), e imports sem extensão → `.ts`;
// - módulos nativos do Expo → substitutos em memória (testes/falsos/).
// Os hooks rodam na mesma thread dos testes, então o teste e o código do
// app enxergam a mesma instância de cada substituto.
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const falso = (nome) => pathToFileURL(join(raiz, 'testes/falsos', `${nome}.ts`)).href;

const SUBSTITUTOS = {
  'expo-sqlite/kv-store': falso('kv-store'),
  'expo-store-review': falso('store-review'),
  // lembrete.ts depende de expo, expo-constants, expo-notifications e
  // react-native; fora do escopo destes testes.
  '@/lib/lembrete': falso('lembrete'),
};

function comExtensao(caminho) {
  for (const ext of ['', '.ts', '.tsx', '/index.ts']) {
    if (existsSync(caminho + ext) && (ext || /\.\w+$/.test(caminho))) return caminho + ext;
  }
  return null;
}

registerHooks({
  resolve(especificador, contexto, proximo) {
    if (SUBSTITUTOS[especificador]) {
      return { url: SUBSTITUTOS[especificador], shortCircuit: true };
    }
    let caminho = null;
    if (especificador.startsWith('@/')) {
      caminho = join(raiz, 'src', especificador.slice(2));
    } else if (especificador.startsWith('.') && contexto.parentURL?.startsWith('file:')) {
      caminho = join(dirname(fileURLToPath(contexto.parentURL)), especificador);
    }
    const arquivo = caminho && comExtensao(caminho);
    if (arquivo) return { url: pathToFileURL(arquivo).href, shortCircuit: true };
    return proximo(especificador, contexto);
  },
});
