import * as Clipboard from 'expo-clipboard';
import { useKeepAwake } from 'expo-keep-awake';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  type TextLayoutEvent,
} from 'react-native';
import { GestureDetector, usePinchGesture } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Versiculo } from '@/components/versiculo';
import { Spacing } from '@/constants/theme';
import { useFonteLeitura } from '@/hooks/use-fonte-leitura';
import { useLeitorDeTela } from '@/hooks/use-leitor-de-tela';
import { useTheme } from '@/hooks/use-theme';
import { registrarUso } from '@/lib/avaliacao';
import { semColchetes } from '@/lib/busca';
import { faixaDeVersiculos, montarCitacao } from '@/lib/citacao';
import { tamanhoNumero } from '@/lib/letra';
import { assinaturaVersiculo } from '@/lib/loja';
import { buscarLivro, LIVROS, separarAcrescimos } from '@/lib/livros';
import { alternarLido, capitulosLidos, marcarLido } from '@/lib/lidos';
import { ajustarPosicaoAoAlternar, capituloSeguinte, salvarPosicao } from '@/lib/posicao';
import { usePreferencias } from '@/lib/preferencias';
import { carregarLivro } from '@/lib/texto';
import { deveMostrarDicaPinca, registrarDicaPinca } from '@/lib/dicas';

// Constante: um [] novo a cada renderização redesenharia todos os versículos.
const NENHUM: number[] = [];

export default function Leitura() {
  useKeepAwake();
  const params = useLocalSearchParams<{ livro: string; cap: string; v?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // Largura útil de cada página: a tela menos as margens laterais seguras
  // (recorte da câmera com o celular deitado), aplicadas no _layout.
  const { width: larguraTela } = useWindowDimensions();
  const width = larguraTela - insets.left - insets.right;
  const livro = buscarLivro(params.livro);
  const texto = useMemo(() => (livro ? carregarLivro(livro.id) : []), [livro]);
  const inicial = Math.min(Math.max(Number(params.cap) || 1, 1), texto.length || 1);
  const [capitulo, setCapitulo] = useState(inicial);
  // Versículo vindo da busca: a página inicial rola até ele e o destaca.
  const versoAlvo = Number(params.v) || undefined;
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [aviso, setAviso] = useState('');
  const [lidos, setLidos] = useState(() => capitulosLidos(params.livro));
  const lista = useRef<FlatList<string[]>>(null);
  const { linkNoCompartilhar } = usePreferencias();
  const leitorDeTela = useLeitorDeTela();

  // Dica da pinça: nas 3 primeiras vezes que a pessoa tenta aumentar a letra
  // com dois dedos, uma faixa explica que o tamanho da letra fica no Aa do topo.
  const [dicaAa, setDicaAa] = useState(false);
  const pinca = usePinchGesture({
    runOnJS: true,
    onActivate: () => {
      if (dicaAa || !deveMostrarDicaPinca()) return;
      registrarDicaPinca();
      setDicaAa(true);
    },
  });
  useEffect(() => {
    if (!dicaAa) return;
    const t = setTimeout(() => setDicaAa(false), 5000);
    return () => clearTimeout(t);
  }, [dicaAa]);

  useEffect(() => {
    if (!aviso) return;
    if (leitorDeTela) AccessibilityInfo.announceForAccessibility(aviso.replace(' ✓', ''));
    const t = setTimeout(() => setAviso(''), leitorDeTela ? 4000 : 1800);
    return () => clearTimeout(t);
  }, [aviso, leitorDeTela]);

  // Diz ao leitor de tela o que mudou na seleção ou de capítulo.
  const anterior = useRef({ capitulo, quantos: 0 });
  const anunciar = useEffectEvent(() => {
    const antes = anterior.current;
    const quantos = selecionados.length;
    anterior.current = { capitulo, quantos };
    if (!leitorDeTela || !livro) return;
    let texto = '';
    if (capitulo !== antes.capitulo) texto = `${livro.nome} ${capitulo}`;
    else if (quantos === antes.quantos || aviso) return;
    else if (quantos === 0) texto = 'Seleção limpa';
    else if (quantos === 1 && antes.quantos === 0)
      texto = `Versículo ${selecionados[0]} selecionado. Opções no fim da tela.`;
    else texto = quantos === 1 ? '1 versículo selecionado' : `${quantos} versículos selecionados`;
    AccessibilityInfo.announceForAccessibility(texto);
  });
  useEffect(() => {
    anunciar();
  }, [capitulo, selecionados]);

  // Cada dia em que um capítulo é aberto conta para o pedido de avaliação.
  useEffect(() => registrarUso(), [capitulo]);

  const alternar = useCallback((numero: number) => {
    setSelecionados((atual) =>
      atual.includes(numero) ? atual.filter((n) => n !== numero) : [...atual, numero],
    );
  }, []);

  // Ao girar a tela a largura muda e o deslocamento antigo apontaria para
  // outro ponto: realinha a página no capítulo atual.
  const realinhar = useEffectEvent(() => {
    lista.current?.scrollToIndex({ index: capitulo - 1, animated: false });
  });
  useEffect(() => {
    realinhar();
  }, [width]);

  if (!livro) return <ThemedText>Livro não encontrado.</ThemedText>;

  const proximoLivro = LIVROS[LIVROS.indexOf(livro) + 1];

  function mudarCapitulo(cap: number) {
    if (cap === capitulo) return;
    setCapitulo(cap);
    setSelecionados([]);
  }

  function aoTerminarDeslize(e: NativeSyntheticEvent<NativeScrollEvent>) {
    mudarCapitulo(Math.round(e.nativeEvent.contentOffset.x / width) + 1);
  }

  function irPara(cap: number) {
    lista.current?.scrollToIndex({ index: cap - 1, animated: true });
    mudarCapitulo(cap);
  }

  // Botão do fim do capítulo: confirma a leitura (marca como lido) e
  // aponta o "Continuar lendo" para o capítulo seguinte.
  function concluir(cap: number) {
    marcarLido(livro!.id, cap);
    if (cap < texto.length) {
      salvarPosicao({ livro: livro!.id, capitulo: cap + 1 });
      irPara(cap + 1);
    } else if (proximoLivro) {
      salvarPosicao({ livro: proximoLivro.id, capitulo: 1 });
      router.replace(`/${proximoLivro.id}/1`);
    } else {
      setAviso('Leitura concluída ✓');
    }
  }

  // Botão "Marcar como lido": marca (ou desmarca) sem sair do capítulo.
  function alternarLeitura(cap: number) {
    if (lidos.includes(cap)) {
      ajustarPosicaoAoAlternar(livro!.id, cap, alternarLido(livro!.id, cap));
    } else {
      marcarLido(livro!.id, cap);
      const seguinte = capituloSeguinte(livro!.id, cap);
      if (seguinte) salvarPosicao(seguinte);
      setAviso('Capítulo marcado como lido ✓');
    }
    setLidos(capitulosLidos(livro!.id));
  }

  const citacao = () => montarCitacao(livro.nome, capitulo, texto[capitulo - 1], selecionados);

  async function copiar() {
    await Clipboard.setStringAsync(citacao());
    setSelecionados([]);
    setAviso('Copiado');
  }

  function pesquisar() {
    // Abre o navegador do celular; o app em si continua sem acesso à internet.
    const consulta = `${livro!.nome} ${capitulo}:${faixaDeVersiculos(selecionados)}`;
    Linking.openURL(`https://www.google.com/search?q=${encodeURIComponent(consulta)}`);
    setSelecionados([]);
  }

  // Só o Compartilhar leva a assinatura com o link (o Copiar fica limpo).
  async function compartilhar() {
    const assinatura = linkNoCompartilhar ? `\n\n${assinaturaVersiculo()}` : '';
    await Share.share({ message: citacao() + assinatura });
    setSelecionados([]);
  }

  return (
    <ThemedView style={styles.tela}>
      <Stack.Screen
        options={{
          title: `${livro.nome} ${capitulo}`,
          // Tocar no título abre a grade de capítulos do livro.
          headerTitle:
            texto.length > 1
              ? () => (
                  <Pressable
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={`${livro.nome} ${capitulo}. Escolher capítulo`}
                    onPress={() => router.dismissTo(`/${livro.id}`)}>
                    <ThemedText type="smallBold" style={styles.tituloTopo}>
                      {`${livro.nome} ${capitulo} ▾`}
                    </ThemedText>
                  </Pressable>
                )
              : undefined,
        }}
      />
      <GestureDetector gesture={pinca}>
      <FlatList
        ref={lista}
        data={texto}
        extraData={[selecionados, lidos, capitulo, leitorDeTela]}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={inicial - 1}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        onMomentumScrollEnd={aoTerminarDeslize}
        keyExtractor={(_, i) => String(i + 1)}
        windowSize={3}
        initialNumToRender={1}
        renderItem={({ item, index }) => {
          const cap = index + 1;
          const atual = cap === capitulo;
          const rotulo =
            cap < texto.length
              ? `Capítulo ${cap + 1} →`
              : proximoLivro
                ? `${proximoLivro.nome} 1 →`
                : 'Concluir leitura ✓';
          return (
            // As páginas vizinhas já estão montadas, mas fora da tela: o leitor de
            // tela não deve entrar nelas.
            <View style={{ width }} importantForAccessibility={atual ? 'auto' : 'no-hide-descendants'}>
              <PaginaCapitulo
                titulo={`${livro.nome} ${cap}`}
                versiculos={item}
                selecionados={atual ? selecionados : NENHUM}
                porVersiculo={leitorDeTela && atual}
                versoAlvo={cap === inicial ? versoAlvo : undefined}
                onToque={alternar}
                proximo={{
                  rotulo,
                  falado: rotulo.startsWith('Concluir')
                    ? 'Concluir leitura'
                    : `Ir para ${rotulo.replace(' →', '')}`,
                  acao: () => concluir(cap),
                }}
                lido={lidos.includes(cap)}
                onMarcarLido={() => alternarLeitura(cap)}
              />
            </View>
          );
        }}
      />
      </GestureDetector>

      {dicaAa && (
        // Escurece o texto e acende um Aa logo abaixo do Aa do topo.
        <Pressable style={styles.escurecer} onPress={() => setDicaAa(false)} accessibilityLabel="Fechar dica">
          <Pressable
            hitSlop={12}
            accessibilityLabel="Ajustes de leitura"
            onPress={() => {
              setDicaAa(false);
              router.push('/ajustes');
            }}
            style={[styles.aaAceso, { backgroundColor: theme.tint }]}>
            <ThemedText type="smallBold" style={{ color: theme.tintText, fontSize: 14 }}>
              ↑
            </ThemedText>
            <ThemedText type="smallBold" style={{ color: theme.tintText, fontSize: 24, lineHeight: 30 }}>
              Aa
            </ThemedText>
          </Pressable>
        </Pressable>
      )}
      {dicaAa && (
        <View style={[styles.barra, { backgroundColor: theme.tint, paddingBottom: Spacing.three + insets.bottom }]}>
          <ThemedText type="smallBold" style={{ color: theme.tintText }}>
            Para mudar o tamanho da letra, toque em Aa no topo da tela
          </ThemedText>
        </View>
      )}
      {!dicaAa && (selecionados.length > 0 || aviso !== '') && (
        <View
          style={[
            styles.barra,
            { backgroundColor: theme.backgroundElement, paddingBottom: Spacing.three + insets.bottom },
          ]}>
          {aviso ? (
            <ThemedText type="smallBold">{aviso}</ThemedText>
          ) : (
            <>
              <View style={styles.topoBarra}>
                <ThemedText type="smallBold" style={styles.referencia}>
                  {`${livro.nome} ${capitulo}:${faixaDeVersiculos(selecionados)}`}
                </ThemedText>
                <BotaoBarra rotulo="✕" falado="Limpar seleção" onPress={() => setSelecionados([])} secundario />
              </View>
              <BotaoBarra rotulo="Copiar" onPress={copiar} />
              <BotaoBarra rotulo="Compartilhar" onPress={compartilhar} />
              <BotaoBarra rotulo="Pesquisar" onPress={pesquisar} />
            </>
          )}
        </View>
      )}
    </ThemedView>
  );
}

function BotaoBarra({
  rotulo,
  falado = rotulo,
  onPress,
  secundario,
}: {
  rotulo: string;
  /** Texto para o leitor de tela, quando o rótulo é só um símbolo. */
  falado?: string;
  onPress: () => void;
  secundario?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={falado}
      onPress={onPress}
      style={[styles.botaoBarra, !secundario && { backgroundColor: theme.tint }]}>
      <ThemedText type="smallBold" style={{ color: secundario ? theme.textSecondary : theme.tintText }}>
        {rotulo}
      </ThemedText>
    </Pressable>
  );
}

type PropsPagina = {
  titulo: string;
  versiculos: string[];
  selecionados: number[];
  onToque: (numero: number) => void;
  versoAlvo?: number;
  proximo?: { rotulo: string; falado: string; acao: () => void };
  /** Cada versículo como item próprio (leitor de tela ligado). */
  porVersiculo: boolean;
  lido: boolean;
  onMarcarLido: () => void;
};

function PaginaCapitulo({
  titulo,
  versiculos,
  selecionados,
  onToque,
  versoAlvo,
  proximo,
  porVersiculo,
  lido,
  onMarcarLido,
}: PropsPagina) {
  const theme = useTheme();
  const { fonte, diagramacao, justificar } = usePreferencias();
  const fonteLeitura = useFonteLeitura();
  // Mesmo comprimento (1 caractere) nos dois modos: o cálculo de rolagem até o
  // versículo (aoMedirLinhas) continua valendo.
  const separador = diagramacao === 'linhas' ? '\n' : ' ';
  const corpo = {
    fontSize: fonte,
    lineHeight: fonte * 1.6,
    textAlign: justificar ? ('justify' as const) : ('left' as const),
  };
  const rolagem = useRef<ScrollViewInstance>(null);
  const topoTexto = useRef(0);
  const jaRolou = useRef(false);
  const [destacado, setDestacado] = useState(versoAlvo);

  useEffect(() => {
    if (!destacado) return;
    const t = setTimeout(() => setDestacado(undefined), 3000);
    return () => clearTimeout(t);
  }, [destacado]);

  // Leitor de tela: rola até o versículo da busca e põe o foco nele, uma vez.
  // As posições chegam em qualquer ordem; espera ter as duas.
  const versiculoAlvo = useRef<ComponentRef<typeof View>>(null);
  const posicaoAlvo = useRef<{ bloco?: number; versiculo?: number }>({});
  const jaFocou = useRef(false);
  function irAoAlvo(parte: { bloco?: number; versiculo?: number }) {
    posicaoAlvo.current = { ...posicaoAlvo.current, ...parte };
    const { bloco, versiculo } = posicaoAlvo.current;
    if (jaFocou.current || bloco === undefined || versiculo === undefined) return;
    jaFocou.current = true;
    rolagem.current?.scrollTo({ y: Math.max(bloco + versiculo - Spacing.three, 0), animated: false });
    // Espera a rolagem e a troca de tela: antes disso o foco volta ao topo.
    setTimeout(() => {
      if (versiculoAlvo.current) AccessibilityInfo.sendAccessibilityEvent(versiculoAlvo.current, 'focus');
    }, 500);
  }

  // Sem leitor de tela, o capítulo é um único <Text>; para achar a altura do versículo, soma o
  // comprimento dos versículos anteriores e procura a linha que o contém.
  function aoMedirLinhas(e: TextLayoutEvent) {
    if (!versoAlvo || jaRolou.current) return;
    jaRolou.current = true;
    let deslocamento = 0;
    for (let i = 0; i < versoAlvo - 1; i++) {
      deslocamento += String(i + 1).length + 1 + semColchetes(versiculos[i]).length + 1;
    }
    let acumulado = 0;
    for (const linha of e.nativeEvent.lines) {
      acumulado += linha.text.length;
      if (acumulado > deslocamento) {
        rolagem.current?.scrollTo({ y: Math.max(topoTexto.current + linha.y - Spacing.three, 0), animated: false });
        return;
      }
    }
  }

  return (
    <ScrollView ref={rolagem} contentContainerStyle={styles.pagina}>
      <ThemedText accessibilityRole="header" style={[styles.titulo, fonteLeitura.titulo]}>{titulo}</ThemedText>
      {porVersiculo ? (
        <View onLayout={versoAlvo ? (e) => irAoAlvo({ bloco: e.nativeEvent.layout.y }) : undefined}>
          {versiculos.map((versiculo, i) => {
            const alvo = versoAlvo === i + 1;
            return (
              <Versiculo
                key={i}
                numero={i + 1}
                texto={versiculo}
                marcado={selecionados.includes(i + 1)}
                destacado={destacado === i + 1}
                fonte={fonte}
                alinhamento={corpo.textAlign}
                onToque={onToque}
                ref={alvo ? versiculoAlvo : undefined}
                onLayout={alvo ? (e) => irAoAlvo({ versiculo: e.nativeEvent.layout.y }) : undefined}
              />
            );
          })}
        </View>
      ) : (
        <Text
          onLayout={(e) => (topoTexto.current = e.nativeEvent.layout.y)}
          onTextLayout={aoMedirLinhas}
          style={[corpo, fonteLeitura.regular, { color: theme.text }]}>
          {versiculos.map((versiculo, i) => {
            const numero = i + 1;
            const marcado = selecionados.includes(numero);
            return (
              <Text key={i}>
                <Text
                  onPress={() => onToque(numero)}
                  style={marcado || destacado === numero ? { backgroundColor: theme.selecao } : undefined}>
                  <Text style={[styles.numero, { fontSize: tamanhoNumero(fonte), color: theme.textSecondary }]}>{numero} </Text>
                  {separarAcrescimos(versiculo).map((trecho, j) => (
                    <Text key={j} style={trecho.acrescimo ? fonteLeitura.italico : undefined}>
                      {trecho.texto}
                    </Text>
                  ))}
                </Text>
                {i < versiculos.length - 1 ? separador : ''}
              </Text>
            );
          })}
        </Text>
      )}
      <View style={styles.fimCapitulo}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: lido }}
          accessibilityLabel="Capítulo lido"
          style={[styles.botaoFim, { backgroundColor: lido ? theme.lido : theme.backgroundElement }]}
          onPress={onMarcarLido}>
          <ThemedText type="smallBold" style={lido ? { color: theme.lidoTexto } : undefined}>
            {lido ? '✓ Lido' : '✓ Marcar como lido'}
          </ThemedText>
        </Pressable>
        {proximo && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={proximo.falado}
            style={[styles.botaoFim, { backgroundColor: theme.backgroundElement }]}
            onPress={proximo.acao}>
            <ThemedText type="smallBold">{proximo.rotulo}</ThemedText>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  escurecer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' },
  aaAceso: {
    position: 'absolute',
    top: Spacing.two,
    right: Spacing.two,
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.three,
  },
  tela: { flex: 1 },
  pagina: {
    // Deitado ou em tablet, linhas muito longas cansam: a coluna para em 720.
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: 120,
  },
  titulo: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: 'normal',
    marginBottom: Spacing.three,
  },
  numero: { fontWeight: 700 },
  tituloTopo: { fontSize: 18, lineHeight: 24 },
  fimCapitulo: {
    marginTop: Spacing.five,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  botaoFim: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
  },
  barra: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.two,
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  topoBarra: { width: '100%', flexDirection: 'row', alignItems: 'center' },
  referencia: { flex: 1 },
  botaoBarra: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
});
