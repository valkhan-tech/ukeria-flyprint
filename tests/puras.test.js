const { test } = require('node:test');
const assert = require('node:assert/strict');
const { arcoKeyframes, pontoInicial, dividirTextoEmLinhas } = require('../assets/js/animacoes.js');

test('arcoKeyframes termina na posição e na inclinação do logo', () => {
  const q = arcoKeyframes({ x: -500, y: 200 });
  const ultimo = q[q.length - 1];
  assert.equal(ultimo.transform, 'translate(0px, 0px) rotate(0deg) scale(1)');
  assert.equal(ultimo.opacity, 1);
});

test('arcoKeyframes começa no ponto inicial, invisível', () => {
  const [primeiro] = arcoKeyframes({ x: -500, y: 200 });
  assert.ok(primeiro.transform.includes('translate(-500px, 200px)'), primeiro.transform);
  assert.equal(primeiro.opacity, 0);
});

test('arcoKeyframes tem offsets crescentes de 0 a 1', () => {
  const q = arcoKeyframes({ x: -500, y: 200 });
  assert.equal(q[0].offset, 0);
  assert.equal(q[q.length - 1].offset, 1);
  for (let i = 1; i < q.length; i++) assert.ok(q[i].offset > q[i - 1].offset);
});

test('as rotações nunca passam de 90° em módulo', () => {
  for (const inicio of [{ x: -500, y: 200 }, { x: -1200, y: 260 }, { x: -200, y: 100 }]) {
    for (const quadro of arcoKeyframes(inicio)) {
      const graus = Number(/rotate\((-?[\d.]+)deg\)/.exec(quadro.transform)[1]);
      assert.ok(Math.abs(graus) <= 90, `${graus} em ${JSON.stringify(inicio)}`);
    }
  }
});

test('pontoInicial fica totalmente fora da tela à esquerda', () => {
  const alvo = { left: 365, top: 493, width: 88, height: 91 };
  const p = pontoInicial(alvo, { largura: 1440, altura: 900 });
  assert.ok(p.x + alvo.left + alvo.width < 0);
  assert.equal(p.y, 225);
});

test('dividirTextoEmLinhas', () => {
  assert.equal(dividirTextoEmLinhas('Materializamos<br>visões com<br/>segurança e<br>excelência.').length, 4);
  assert.deepEqual(dividirTextoEmLinhas('a<br><br>b'), ['a', 'b']);
});
