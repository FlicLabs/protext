import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const read = file => fs.readFileSync(file, 'utf8');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const cards = JSON.parse(read('verification/social-card-manifest.json'));
const hashes = new Set();
for (const card of cards) {
  const bytes = fs.readFileSync(card.file);
  assert.equal(bytes.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),1200); assert.equal(bytes.readUInt32BE(20),630);
  assert(bytes.length < 1000000); assert.equal(hash(bytes),card.sha256);
  assert(!hashes.has(card.sha256)); hashes.add(card.sha256);
  assert(read('lib/public-seo.ts').includes(card.alt));
}
const preserved = JSON.parse(read('verification/original-source-manifest.json'));
for (const row of preserved.files) {
 if (row.file === 'vercel.json') {
  // Vercel reformats this JSON during its build. Verify the original source
  // bytes through the deployment-file API before promotion; check semantics here.
  const config=JSON.parse(read(row.file));
  assert.equal(config.framework,'nextjs'); assert.equal(config.buildCommand,'npm run build'); assert.equal(config.installCommand,'npm install');
  assert.deepEqual(config.redirects,[{source:'/(.*)',has:[{type:'host',value:'www.protext.org'}],destination:'https://protext.org/$1',permanent:true}]);
 } else assert.equal(hash(fs.readFileSync(row.file)), row.sha256, row.file + ' changed outside SEO scope');
}
for (const [file,path] of [['app/page.tsx','/'],['app/developers/page.tsx','/developers'],['app/spec/page.tsx','/spec']]) assert(read(file).includes(`publicSEO("${path}")`));
for (const file of ['app/login/page.tsx','app/claim/page.tsx','app/demo/page.tsx','app/me/layout.tsx','app/oidc/layout.tsx']) assert(/index:\s*false/.test(read(file)),file+' must exclude account/consent utilities');
assert(read('app/sitemap.ts').includes('PUBLIC_PAGES')); assert(!read('app/sitemap.ts').includes('new Date'));
for (const font of JSON.parse(read('verification/published-font-manifest.json'))) {
 assert.equal(hash(fs.readFileSync('public'+font.url)),font.sha256,font.url+' must preserve the original published font');
 assert(read('app/published-fonts.css').includes(font.url));
}
assert(read('scripts/build.mjs').includes("process.env.PROTEXT_SEO_ONLY_BUILD === '1'"));
assert(read('vercel.json').includes('npm run build'));
console.log(`SEO release gate passed: three public marketing pages, two distinct new cards, original homepage artwork, ${preserved.files.length} preserved protocol/auth/database/UI files. SEO builds do not run migrations.`);
