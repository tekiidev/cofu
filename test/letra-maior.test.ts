import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lerLetraMaior, salvarLetraMaior } from '../src/lib/letraMaior.ts';

test('letra maior guarda a escolha e tolera armazenamento bloqueado', (t) => {
  const anterior = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (anterior) Object.defineProperty(globalThis, 'localStorage', anterior);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });

  const dados = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (chave: string) => dados.get(chave),
      setItem: (chave: string, valor: string) => dados.set(chave, valor),
      removeItem: (chave: string) => dados.delete(chave),
    },
  });
  assert.equal(lerLetraMaior(), false);
  salvarLetraMaior(true);
  assert.equal(lerLetraMaior(), true);
  salvarLetraMaior(false);
  assert.equal(lerLetraMaior(), false);

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw Error('Bloqueado'); },
  });
  assert.equal(lerLetraMaior(), false);
  assert.doesNotThrow(() => salvarLetraMaior(true));
});
