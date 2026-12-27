import { sitePath } from './utils/deployment.js';
import React from 'react';
import { renderToPipeableStream, renderToString } from 'react-dom/server';
import BlogList from './pages/Blog/BlogList.jsx';
import CybercrimeGuide from './components/CybercrimeGuide/CybercrimeGuide.jsx';
import { guidePath } from './components/CybercrimeGuide/registry.js';
import { HelmetProvider } from 'react-helmet-async';
import { PassThrough } from 'node:stream';
import App from './App.jsx';
export async function render(url) {
  const context = {};
  const tree = <HelmetProvider context={context}><App url={sitePath(url)} ListPage={BlogList} GuidePage={CybercrimeGuide} /></HelmetProvider>;
  let html = '';
  if (url === guidePath || url === '/blogs') {
    // A static reader must not depend on React's streamed suspense reveal script.
    html = renderToString(tree);
    if (html.includes('<!--$!') || html.includes('<!--$?')) throw Error('Incomplete static blog route ' + url);
  } else html = await new Promise((resolve, reject) => {
    const output = new PassThrough(); let text = '';
    output.on('data', chunk => { text += chunk; });
    output.on('end', () => resolve(text)); output.on('error', reject);
    const stream = renderToPipeableStream(tree, {
      onAllReady() { stream.pipe(output); }, onError: reject,
    });
  });
  const tags = [];
  html = html.replace(/<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b[^>]*>|<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g, tag => { tags.push(tag.replace(/^<([a-z]+)/, '<$1 data-ssg="true"')); return ''; });
  return { html, head: tags.join('\n') };
}
