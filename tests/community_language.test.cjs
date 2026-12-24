const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');

const root = join(__dirname, '../site/community');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const script = readFileSync(join(root, 'community.js'), 'utf8');

function page({locale = 'en-US', saved, search = '', copy = true} = {}) {
  const nodes = [...html.matchAll(/<[^>]+>/g)].map(([tag]) => {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], m[2]]));
    return {attrs, textContent: '', handlers: {}, dataset: Object.fromEntries(Object.entries(attrs)
      .filter(([key]) => key.startsWith('data-')).map(([key, value]) => [key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()), value])),
    setAttribute(key, value) { this.attrs[key] = value; }, addEventListener(key, fn) { this.handlers[key] = fn; }};
  });
  const status = nodes.find(n => n.attrs.id === 'status');
  const stored = new Map(saved ? [['banana-language', saved]] : []);
  const document = {documentElement: {}, querySelector: () => status,
    querySelectorAll(selector) {
      const attribute = selector.match(/\[([^\]]+)\]/)[1];
      return nodes.filter(n => attribute in n.attrs && (!selector.startsWith('.join') || (n.attrs.class || '').split(' ').includes('join')));
    },
    createElement: () => ({style: {}, setAttribute() {}, select() {}, setSelectionRange() {}, remove() {}}),
    body: {append() {}}, execCommand: () => false};
  vm.runInNewContext(script, {document, localStorage: {getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value)},
    navigator: {language: locale, clipboard: {async writeText() { if (!copy) throw new Error('Copy denied'); }}},
    window: {isSecureContext: true}, location: {search}, URLSearchParams});
  return {document, nodes, status, stored,
    switchTo: language => nodes.find(n => n.dataset.languageButton === language).handlers.click(),
    copy: () => nodes.find(n => n.dataset.copy).handlers.click()};
}

test('language defaults, saved preference and explicit English link select the right content', () => {
  assert.equal(page({locale: 'zh-CN'}).document.title, '加入社群 · Banana');
  assert.equal(page({locale: 'de-DE'}).document.title, 'Join the Community · Banana');
  assert.equal(page({locale: 'en-US', saved: 'zh-Hans'}).document.title, '加入社群 · Banana');
  assert.equal(page({locale: 'zh-CN', saved: 'zh-Hans', search: '?lang=en'}).document.title, 'Join the Community · Banana');
});

test('language buttons translate all marked content and save the selected language', () => {
  const p = page({locale: 'zh-CN'});
  p.switchTo('en');
  assert.equal(p.document.documentElement.lang, 'en');
  assert.equal(p.stored.get('banana-language'), 'en');
  for (const node of p.nodes.filter(n => n.dataset.i18n)) {
    assert.equal(typeof node.textContent, 'string');
    assert.ok(node.textContent.length);
    assert.doesNotMatch(node.textContent, /[\u4e00-\u9fff]/);
  }
  p.switchTo('zh-Hans');
  assert.equal(p.document.documentElement.lang, 'zh-CN');
  assert.equal(p.document.title, '加入社群 · Banana');
});

test('copy feedback follows the active language and failure offers manual copying', async () => {
  const en = page();
  await en.copy();
  assert.match(en.status.textContent, /^Copied group number 1126594257/);
  const zh = page({locale: 'zh-CN'});
  await zh.copy();
  assert.match(zh.status.textContent, /^已复制群号 1126594257/);
  const denied = page({copy: false});
  await denied.copy();
  assert.equal(denied.status.textContent, 'Please copy the group number manually: 1126594257');
});

test('QQ click feedback uses the chosen language without rewriting its official URL', () => {
  const p = page();
  const link = p.nodes.find(n => n.dataset.qq);
  link.handlers.click();
  assert.match(p.status.textContent, /^Opening the official QQ group invite/);
  assert.equal(link.attrs.href, 'https://qm.qq.com/q/A3XCsS5Vqo');
});
