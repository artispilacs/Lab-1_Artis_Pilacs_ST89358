const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('./server');

let server, origin;
test.before(async () => {
  server = await new Promise(resolve => {
    const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
  });
  origin = 'http://127.0.0.1:' + server.address().port;
});
test.after(() => server.close());

test('The home page lists six unique navigation aids', async () => {
  const response = await fetch(origin);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<h1[^>]*>Navigation guide<\/h1>/);
  assert.equal(new Set(html.match(/data-ntl="\d+"/g)).size, 6);
});

test('All local images, styles, scripts and fonts load', async () => {
  const html = await (await fetch(origin)).text();
  const css = await (await fetch(origin + '/style.css')).text();
  const paths = [...html.matchAll(/(?:src|href)="([^"#]+)"/g),
    ...css.matchAll(/url\("([^"]+)"\)/g)].map(match => match[1]);
  assert.ok(paths.length >= 12);
  for (const path of paths) {
    assert.doesNotMatch(path, /^([a-z]+:|\/)/i);
    const response = await fetch(origin + '/' + path);
    assert.equal(response.status, 200, path);
    assert.ok((await response.arrayBuffer()).byteLength > 0);
  }
});

test('Server files stay outside the public directory', async () => {
  for (const path of ['/server.js', '/package.json', '/.gitignore', '/missing']) {
    assert.equal((await fetch(origin + path)).status, 404, path);
  }
});
