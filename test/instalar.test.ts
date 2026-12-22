import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conviteFechado, daPraInstalar, DIAS_SEM_CONVITE, estaDentroDeApp, fecharConvite, linkProChrome, plataformaDe } from '../src/lib/instalar.ts';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';
const CHROME_MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const INSTAGRAM = `${ANDROID} Instagram 350.0.0.0.0 Android`;
const FACEBOOK_IPHONE = `${IPHONE} [FBAN/FBIOS;FBAV/480.0.0]`;

test('instalar: o caminho no menu muda com o aparelho', () => {
  assert.equal(plataformaDe(IPHONE, 5), 'iphone');
  // O iPad se apresenta como Mac, mas tem toque.
  assert.equal(plataformaDe(IPAD, 5), 'iphone');
  assert.equal(plataformaDe(IPAD, 0), 'mac-safari');
  assert.equal(plataformaDe(CHROME_MAC, 0), 'outro');
  assert.equal(plataformaDe(ANDROID, 5), 'android');
});

test('instalar: o navegador do Instagram e do Facebook precisa sair pro navegador', () => {
  assert.equal(estaDentroDeApp(INSTAGRAM), true);
  assert.equal(estaDentroDeApp(FACEBOOK_IPHONE), true);
  assert.equal(estaDentroDeApp(ANDROID), false);
  assert.equal(estaDentroDeApp(IPHONE), false);
  assert.equal(
    linkProChrome('https://cofu.app/app?falar=1#x'),
    'intent://cofu.app/app?falar=1#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fcofu.app%2Fapp%3Ffalar%3D1%23x;end',
  );
});

test('instalar: o convite só aparece onde dá pra instalar, e fora do app', () => {
  const base = { instalado: false, podePedir: false, plataforma: 'outro' as const, dentroDeApp: false };
  assert.equal(daPraInstalar(base), false);
  assert.equal(daPraInstalar({ ...base, podePedir: true }), true);
  assert.equal(daPraInstalar({ ...base, plataforma: 'iphone' }), true);
  assert.equal(daPraInstalar({ ...base, dentroDeApp: true }), true);
  assert.equal(daPraInstalar({ ...base, plataforma: 'android', instalado: true }), false);
});

test('instalar: o convite fechado volta depois de 30 dias', () => {
  const guardado = new Map<string, string>();
  globalThis.localStorage = { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => void guardado.set(k, v) } as unknown as Storage;
  const dia = 86_400_000;
  assert.equal(conviteFechado(1000 * dia), false);
  fecharConvite(1000 * dia);
  assert.equal(conviteFechado(1000 * dia + (DIAS_SEM_CONVITE - 1) * dia), true);
  assert.equal(conviteFechado(1000 * dia + DIAS_SEM_CONVITE * dia), false);
});
