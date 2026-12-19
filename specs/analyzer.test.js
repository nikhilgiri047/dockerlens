const { DockerLens } = require('../core/analyzer.js');

console.log('=== DockerLens Test Suite ===\n');

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); console.log(`  ✅ ${name}`); passed++; }
  catch (e) { console.log(`  ❌ ${name}: ${e.message}`); failed++; }
}

test('DockerLens constructor', () => {
  const dl = new DockerLens();
  if (!dl) throw new Error('Not instantiated');
});

test('analyze returns object', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:18\nRUN npm install\nCOPY . .');
  if (typeof result !== 'object') throw new Error('Not an object');
});

test('detects root user', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:18\nUSER root\nRUN echo hi');
  if (!result.issues.some(i => i.rule === 'DL001')) throw new Error('Missed root user');
});

test('detects latest tag', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:latest\nRUN echo hi');
  if (!result.issues.some(i => i.rule === 'DL003')) throw new Error('Missed latest tag');
});

test('detects missing USER', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:18\nRUN echo hi');
  if (!result.issues.some(i => i.rule === 'DL004')) throw new Error('Missed missing USER');
});

test('detects missing HEALTHCHECK', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:18\nRUN echo hi');
  if (!result.issues.some(i => i.rule === 'DL008')) throw new Error('Missed missing HEALTHCHECK');
});

test('health score calculation', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:18\nUSER root\nRUN echo hi');
  if (typeof result.healthScore !== 'number') throw new Error('No health score');
  if (result.healthScore >= 100) throw new Error('Score should be reduced');
});

test('stats are present', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:18\nRUN npm install');
  if (!result.stats) throw new Error('No stats');
  if (typeof result.stats.stages !== 'number') throw new Error('No stages count');
});

test('stages parsed', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:18\nFROM nginx:alpine');
  if (result.stages.length !== 2) throw new Error(`Expected 2 stages, got ${result.stages.length}`);
});

test('layers parsed', () => {
  const dl = new DockerLens();
  const result = dl.analyze('FROM node:18\nRUN npm install\nCOPY . .\nEXPOSE 3000');
  if (result.layers.length < 3) throw new Error(`Expected 3+ layers, got ${result.layers.length}`);
});

test('getRules returns array', () => {
  const dl = new DockerLens();
  const rules = dl.getRules();
  if (!Array.isArray(rules)) throw new Error('Not an array');
  if (rules.length < 12) throw new Error('Too few rules');
});

test('analyzeCompose works', () => {
  const dl = new DockerLens();
  const result = dl.analyzeCompose('services:\n  web:\n    privileged: true\n    network_mode: host');
  if (!result.issues || result.issues.length === 0) throw new Error('No compose issues found');
});

console.log(`\n=== RESULT ===\nAll tests pass: ${failed === 0 ? 'YES' : 'NO'} (${passed} passed, ${failed} failed)`);