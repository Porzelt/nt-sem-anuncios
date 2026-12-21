import { memo, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, Text, type LayoutChangeEvent, type TextStyle, type View } from 'react-native';

import { useFonteLeitura } from '@/hooks/use-fonte-leitura';
import { useTheme } from '@/hooks/use-theme';
import { semColchetes } from '@/lib/busca';
import { tamanhoNumero } from '@/lib/letra';
import { separarAcrescimos } from '@/lib/livros';

type Props = {
  numero: number;
  texto: string;
  marcado: boolean;
  destacado: boolean;
  fonte: number;
  alinhamento: TextStyle['textAlign'];
  onToque: (numero: number) => void;
  /** Só no versículo vindo da busca, para rolar até ele e pôr o foco. */
  ref?: Ref<ComponentRef<typeof View>>;
  onLayout?: (e: LayoutChangeEvent) => void;
};

/**
 * Um versículo como item próprio, usado quando o leitor de tela está ligado:
 * cada um pode receber o foco, ser ouvido e selecionado. memo: selecionar um
 * versículo não redesenha os outros (Lucas 1 tem 80).
 */
export const Versiculo = memo(function Versiculo({
  numero,
  texto,
  marcado,
  destacado,
  fonte,
  alinhamento,
  onToque,
  ref,
  onLayout,
}: Props) {
  const theme = useTheme();
  const fonteLeitura = useFonteLeitura();
  return (
    <Pressable
      ref={ref}
      onLayout={onLayout}
      accessibilityLabel={`Versículo ${numero}. ${semColchetes(texto)}`}
      accessibilityState={{ selected: marcado }}
      // Com esta ação, o toque duplo do TalkBack chega em onAccessibilityAction
      // e não em onPress; os dois não disparam juntos.
      accessibilityActions={[{ name: 'activate', label: marcado ? 'desmarcar' : 'selecionar' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'activate') onToque(numero);
      }}
      onPress={() => onToque(numero)}
      style={[
        styles.versiculo,
        { borderLeftColor: marcado ? theme.tint : 'transparent' },
        (marcado || destacado) && { backgroundColor: theme.selecao },
      ]}>
      <Text
        style={[
          fonteLeitura.regular,
          { fontSize: fonte, lineHeight: fonte * 1.6, textAlign: alinhamento, color: theme.text },
        ]}>
        <Text style={{ fontSize: tamanhoNumero(fonte), fontWeight: 700, color: theme.textSecondary }}>
          {numero}{' '}
        </Text>
        {separarAcrescimos(texto).map((trecho, i) => (
          <Text key={i} style={trecho.acrescimo ? fonteLeitura.italico : undefined}>
            {trecho.texto}
          </Text>
        ))}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  // O traço fica na margem da página: o texto não muda de lugar ao marcar.
  versiculo: { borderLeftWidth: 3, paddingLeft: 8, marginLeft: -11 },
});
