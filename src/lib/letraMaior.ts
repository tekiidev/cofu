const CHAVE = 'cofu-letra-maior';
export const ATRIBUTO_LETRA = 'data-letra-maior';

/** Roda no <head>, antes de a página aparecer, pra letra não pular depois de carregar. */
export const SCRIPT_LETRA = `try{if(localStorage.getItem('${CHAVE}')==='1')document.documentElement.setAttribute('${ATRIBUTO_LETRA}','')}catch(e){}`;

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
