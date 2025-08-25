import { JSDOM } from 'jsdom';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const html = await fs.readFile('/workspace/fraction-calculator.html', 'utf8');
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  resources: 'usable',
  url: 'https://example.com'
});

await new Promise(resolve => {
  dom.window.addEventListener('load', () => setTimeout(resolve, 10));
});

const { document } = dom.window;

function setValues({ num1, den1, num2, den2, op }) {
  document.getElementById('num1').value = num1 ?? '';
  document.getElementById('den1').value = den1 ?? '1';
  document.getElementById('num2').value = num2 ?? '';
  document.getElementById('den2').value = den2 ?? '1';
  if (op) document.getElementById('operation').value = op;
}

function clickCalculate() {
  document.getElementById('calculate-btn').click();
}

function getResults() {
  return {
    frac: `${document.getElementById('result-num').textContent}/${document.getElementById('result-den').textContent}`,
    dec: document.getElementById('decimal-result').textContent,
    err: document.getElementById('error-message').textContent,
    errDisplay: document.getElementById('error-message').style.display
  };
}

// 1/2 + 1/3 = 5/6
setValues({ num1: '1', den1: '2', num2: '1', den2: '3', op: 'add' });
clickCalculate();
let r = getResults();
assert.equal(r.frac, '5/6');
assert.equal(r.dec, (5/6).toFixed(6));

// 3/4 - 1/8 = 5/8
setValues({ num1: '3', den1: '4', num2: '1', den2: '8', op: 'subtract' });
clickCalculate();
r = getResults();
assert.equal(r.frac, '5/8');
assert.equal(r.dec, (5/8).toFixed(6));

// 2/3 * 3/5 = 2/5
setValues({ num1: '2', den1: '3', num2: '3', den2: '5', op: 'multiply' });
clickCalculate();
r = getResults();
assert.equal(r.frac, '2/5');
assert.equal(r.dec, (2/5).toFixed(6));

// 4/5 ÷ 2/3 = 6/5
setValues({ num1: '4', den1: '5', num2: '2', den2: '3', op: 'divide' });
clickCalculate();
r = getResults();
assert.equal(r.frac, '6/5');
assert.equal(r.dec, (6/5).toFixed(6));

// Denominator zero validation
setValues({ num1: '1', den1: '0', num2: '1', den2: '2', op: 'add' });
clickCalculate();
r = getResults();
assert.equal(r.err, 'Denominator cannot be zero');
assert.equal(r.errDisplay, 'block');

// Division by zero validation: second fraction equals 0
setValues({ num1: '1', den1: '2', num2: '0', den2: '3', op: 'divide' });
clickCalculate();
r = getResults();
assert.equal(r.err, 'Cannot divide by zero');
assert.equal(r.errDisplay, 'block');

// Normalize negative denominator
setValues({ num1: '1', den1: '-2', num2: '0', den2: '1', op: 'add' });
clickCalculate();
r = getResults();
assert.equal(r.frac, '-1/2');

// Simplify 2/4 + 0/1 = 1/2
setValues({ num1: '2', den1: '4', num2: '0', den2: '1', op: 'add' });
clickCalculate();
r = getResults();
assert.equal(r.frac, '1/2');

console.log('All jsdom tests passed.');

