// Shared by the build and the tests: turns src/spend-map.html into a runnable page.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const SRC = path.join(ROOT, 'src', 'spend-map.html');
export const SAMPLES = path.join(ROOT, 'samples');

/** Every CSV in samples/, keyed by file name, sorted for a stable build. */
export function sampleFiles() {
  return Object.fromEntries(readdirSync(SAMPLES).filter(f => f.endsWith('.csv')).sort()
    .map(f => [f, readFileSync(path.join(SAMPLES, f), 'utf8')]));
}

/** Put the sample CSVs into the page. "</" is escaped so a CSV can never close the script tag. */
export function embedSamples(html) {
  if (!html.includes('__SAMPLE_FILES__')) throw new Error('src/spend-map.html is missing the __SAMPLE_FILES__ placeholder');
  return html.replace('__SAMPLE_FILES__', JSON.stringify(sampleFiles()).replace(/<\//g, '<\\/'));
}

/** The artifact page is a fragment; this wraps it as a standalone document for local use. */
/** Content security policy: the page may run only its own inline code (pinned by hash) and the
 *  two libraries it loads (pdf.js from cdnjs, the price-tag reader from jsDelivr). Nothing else. */
export function csp(page) {
  const hashes = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(m => `'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`);
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')} https://cdnjs.cloudflare.com https://cdn.jsdelivr.net 'wasm-unsafe-eval'`,
    "worker-src 'self' blob: https://cdn.jsdelivr.net",
    "connect-src 'self' blob: data: https://cdn.jsdelivr.net https://tessdata.projectnaptha.com https://fonts.googleapis.com https://fonts.gstatic.com https://assets.mailerlite.com",
    "manifest-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "object-src 'none'", "base-uri 'none'", "form-action 'self'",
  ].join('; ');
}

/** What search engines and assistants read about the app. Every line is also said on the page or in privacy.html. */
export const APP_FACTS = {'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':'https://banutz.ro/#org',name:'Banutz',url:'https://banutz.ro/',logo:'https://banutz.ro/icon-512.png',sameAs:['https://github.com/becheruanne-prog/banutz']},
  {'@type':'WebSite','@id':'https://banutz.ro/#site',name:'Banutz',url:'https://banutz.ro/',publisher:{'@id':'https://banutz.ro/#org'},inLanguage:['en','ro']},
  {'@type':'WebApplication','@id':'https://banutz.ro/#app',name:'Banutz',url:'https://banutz.ro/',applicationCategory:'FinanceApplication',operatingSystem:'Any (web browser)',browserRequirements:'Requires JavaScript',isAccessibleForFree:true,
    description:'Free budgeting app for students in Romania. Add a bank statement and get a report: how you spend and what to change first. Everything stays on your device.',
    offers:{'@type':'Offer',price:'0',priceCurrency:'RON'},audience:{'@type':'EducationalAudience',educationalRole:'student'},publisher:{'@id':'https://banutz.ro/#org'},
    featureList:['Spending report from a CSV bank statement','Spending by category','Changes to try, in lei a month','Savings goal map','Price tag scanner','Works without an account']},
]};

export function standalone(page) {
  const end = page.indexOf('</style>') + '</style>'.length;
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
    `<meta http-equiv="Content-Security-Policy" content="${csp(page)}">\n` +
    '<meta name="description" content="Upload your bank statement and get your money report: how you spend and what to adjust. Free for students, and nothing leaves your phone.">\n' +
    '<link rel="canonical" href="https://banutz.ro/">\n<link rel="alternate" type="text/plain" title="Guide for AI assistants" href="llms.txt">\n' +
    `<script type="application/ld+json">${JSON.stringify(APP_FACTS)}</script>\n` +
    '<meta name="theme-color" content="#5B3DD6">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n' +
    '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Banutz">\n' +
    '<meta property="og:type" content="website">\n<meta property="og:url" content="https://banutz.ro/">\n<meta property="og:title" content="Banutz · Save to grow">\n' +
    '<meta property="og:description" content="Upload your bank statement and get your money report: how you spend and what to adjust. Free, and nothing leaves your phone.">\n' +
    '<meta property="og:image" content="https://banutz.ro/og.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}' +
    'body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>\n' +
    page.slice(0, end) + '\n</head>\n<body>\n' + page.slice(end) + '\n</body>\n</html>\n';
}
