import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

const semAssinatura = () => () => {};

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web.
 * Na renderização estática e na hidratação vale o valor do servidor ('light');
 * depois da hidratação o React re-renderiza com o esquema real do navegador.
 */
export function useColorScheme() {
  const hidratado = useSyncExternalStore(
    semAssinatura,
    () => true,
    () => false,
  );

  const colorScheme = useRNColorScheme();

  if (hidratado) {
    return colorScheme;
  }

  return 'light';
}
