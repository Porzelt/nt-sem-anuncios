import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Se há um leitor de tela (TalkBack) ligado agora. */
export function useLeitorDeTela(): boolean {
  const [ligado, setLigado] = useState(false);
  useEffect(() => {
    let montado = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((v) => {
      if (montado) setLigado(v);
    });
    const assinatura = AccessibilityInfo.addEventListener('screenReaderChanged', setLigado);
    return () => {
      montado = false;
      assinatura.remove();
    };
  }, []);
  return ligado;
}
