import { test } from 'node:test';
import assert from 'node:assert/strict';
import { definirQuantidade, lerQuantidadeDigitada } from '../src/lib/quantidade.ts';

test('número sozinho fica com a unidade do item', () => {
  assert.deepEqual(lerQuantidadeDigitada('1,5', 'kg'), { quantidade: 1.5, unidade: 'kg' });
  assert.deepEqual(lerQuantidadeDigitada(' 3 ', null), { quantidade: 3, unidade: null });
});

test('unidade escrita por extenso, grudada ou abreviada', () => {
  assert.deepEqual(lerQuantidadeDigitada('800g', 'kg'), { quantidade: 800, unidade: 'g' });
  assert.deepEqual(lerQuantidadeDigitada('2 litros', null), { quantidade: 2, unidade: 'L' });
  assert.deepEqual(lerQuantidadeDigitada('1.2 Quilos', null), { quantidade: 1.2, unidade: 'kg' });
  assert.deepEqual(lerQuantidadeDigitada('2 maços', null), { quantidade: 2, unidade: 'maço' });
});

test('"un" vira sem unidade, e unidade desconhecida entra como foi escrita', () => {
  assert.deepEqual(lerQuantidadeDigitada('4 un', 'kg'), { quantidade: 4, unidade: null });
  assert.deepEqual(lerQuantidadeDigitada('2 cumbucas', null), { quantidade: 2, unidade: 'cumbucas' });
});

test('1000 g vira kg e 1500 ml vira L', () => {
  assert.deepEqual(lerQuantidadeDigitada('1500 g', null), { quantidade: 1.5, unidade: 'kg' });
  assert.deepEqual(lerQuantidadeDigitada('1000ml', null), { quantidade: 1, unidade: 'L' });
});

test('o que não dá pra entender é recusado', () => {
  for (const texto of ['', 'muito', '0', '-2', 'kg 2', '1000', '2 kg 3']) {
    assert.equal(lerQuantidadeDigitada(texto, null), null, texto);
  }
});

test('preço acompanha na mesma unidade e trocando kg por g', () => {
  const arroz = { quantidade: 2, unidade: 'kg', preco: 20 };
  assert.deepEqual(definirQuantidade(arroz, { quantidade: 1.5, unidade: 'kg' }), { quantidade: 1.5, unidade: 'kg', preco: 15 });
  assert.deepEqual(definirQuantidade(arroz, { quantidade: 500, unidade: 'g' }), { quantidade: 500, unidade: 'g', preco: 5 });
});

test('trocando pra unidade sem relação, o preço fica', () => {
  const banana = { quantidade: 6, unidade: null, preco: 6 };
  assert.deepEqual(definirQuantidade(banana, { quantidade: 1, unidade: 'kg' }), { quantidade: 1, unidade: 'kg', preco: 6 });
});
