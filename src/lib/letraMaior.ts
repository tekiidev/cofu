const CHAVE = 'cofu-letra-maior';

export function lerLetraMaior() {
  try {
    return localStorage.getItem(CHAVE) === '1';
  } catch {
    return false;
  }
}

export function salvarLetraMaior(ativa: boolean) {
  try {
    if (ativa) localStorage.setItem(CHAVE, '1');
    else localStorage.removeItem(CHAVE);
  } catch {
    // A mudança continua valendo nesta página.
  }
}
