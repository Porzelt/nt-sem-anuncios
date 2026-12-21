import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Opcao<T extends string> = { valor: T; rotulo: string };

type Props<T extends string> = {
  /** O que está sendo escolhido (ex.: "Tema"), para o leitor de tela. */
  rotulo: string;
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (valor: T) => void;
};

export function SeletorSegmentado<T extends string>({ rotulo, opcoes, valor, onChange }: Props<T>) {
  const theme = useTheme();
  // Com a letra do sistema grande, as opções não cabem lado a lado.
  const empilhar = useWindowDimensions().fontScale > 1.3;

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={rotulo}
      style={[styles.container, empilhar && styles.empilhado, { backgroundColor: theme.backgroundElement }]}>
      {opcoes.map((opcao) => {
        const ativa = opcao.valor === valor;
        return (
          <Pressable
            key={opcao.valor}
            accessibilityRole="radio"
            accessibilityState={{ checked: ativa }}
            accessibilityLabel={`${rotulo}: ${opcao.rotulo}`}
            style={[styles.opcao, !empilhar && styles.ladoALado, ativa && { backgroundColor: theme.tint }]}
            onPress={() => onChange(opcao.valor)}>
            <ThemedText
              type="smallBold"
              style={{ color: ativa ? theme.tintText : theme.textSecondary }}>
              {opcao.rotulo}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: Spacing.two,
    padding: Spacing.one,
    gap: Spacing.one,
  },
  empilhado: { flexDirection: 'column' },
  ladoALado: { flex: 1 },
  opcao: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
  },
});
