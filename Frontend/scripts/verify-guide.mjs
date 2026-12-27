import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { siteUrl } from './deployment-config.mjs';
import guide from '../src/components/CybercrimeGuide/guide.json' with { type: 'json' };
import chapters from '../src/components/CybercrimeGuide/data/chapters.json' with { type: 'json' };
import faq from '../src/components/CybercrimeGuide/data/faq.json' with { type: 'json' };
import law from '../src/components/CybercrimeGuide/data/sections.json' with { type: 'json' };
import support from '../src/components/CybercrimeGuide/data/support.json' with { type: 'json' };

const route = '/blogs/' + guide.slug;
const preview = process.env.CYBERCRIME_PREVIEW === '1';
const listing = await fs.readFile('dist/blogs/index.html', 'utf8');
const file = 'dist' + route + '/index.html';
const exists = await fs.stat(file).then(
  () => true,
  () => false,
);
const visible = (await fs.readFile('dist/sitemap.xml', 'utf8')).includes(siteUrl + route + '</loc>');
assert.equal(visible, !preview && exists);
assert.equal(listing.includes('href="' + new URL(siteUrl + route).pathname + '"'), exists);
if (preview) assert.ok(exists);
if (!preview && !guide.approved) assert.ok(!exists);
if (exists) {
  const html = await fs.readFile(file, 'utf8');
  const article = html.split('<article class="cyber-guide">')[1].split('</article>')[0];
  assert.ok(!html.includes('id="S:0"'));
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  assert.ok(html.includes('rel="canonical" href="' + siteUrl + route + '"'));
  assert.equal(html.includes('name="robots" content="noindex, follow"'), preview);
  assert.doesNotMatch(article, /Advocate High Court|<iframe/i);
  const ids = [...article.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, hash] of article.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(hash), hash);
  assert.deepEqual([chapters.length, law.length, faq.length], [12, 34, 30]);
  const text = article.replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&quot;', '"');
  for (const [i, ch] of chapters.entries()) {
    assert.ok(ids.includes('ch' + (i + 1)));
    for (const field of [
      'name',
      'caption',
      'intro',
      'types',
      'case',
      'sign',
      'act',
      'prevent',
      'cta',
      'scenario',
    ])
      assert.ok(text.includes(ch[field]), field);
  }
  for (const [n, ...fields] of law) {
    assert.ok(ids.includes('s' + n));
    for (const field of fields) assert.ok(text.includes(field), n);
  }
  for (const [question, answer] of faq) assert.ok(text.includes(question) && text.includes(answer), question);
  for (const { paragraphs = [] } of Object.values(support))
    for (const p of paragraphs) assert.ok(text.includes(p));
  const scripts = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  const graph = JSON.parse(scripts[0][1])['@graph'];
  assert.equal(new Set(graph.map((item) => item['@id'])).size, 9);
  const posting = graph.find((item) => item['@type'] === 'BlogPosting');
  assert.equal(Boolean(posting.datePublished), !preview);
  assert.equal(graph.find((item) => item['@type'] === 'FAQPage').mainEntity.length, 30);
  assert.equal(graph.find((item) => item['@type'] === 'ItemList').itemListElement.length, 12);
  for (const [, filename] of html.matchAll(/\/guides\/cybercrime\/([a-z0-9.-]+)/gi)) {
    await fs.access('dist/guides/cybercrime/' + filename);
  }
  console.log('Verified guide content, anchors, assets, metadata, publication status and structured data.');
}
