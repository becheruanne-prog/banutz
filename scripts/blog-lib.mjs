// The guides: articles/*.md become plain, fast pages (no JavaScript), plus a Markdown copy, a feed,
// sitemap.xml, robots.txt and llms.txt. An article with "status: draft" is only built with DRAFTS=1.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './build-lib.mjs';

const SITE = 'https://banutz.ro', esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LUNI = ['ianuarie','februarie','martie','aprilie','mai','iunie','iulie','august','septembrie','octombrie','noiembrie','decembrie'];
const zi = iso => `${+iso.slice(8)} ${LUNI[+iso.slice(5,7)-1]} ${iso.slice(0,4)}`;
const slugOf = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

/** Front matter: "key: value" lines; "faq:" and "sources:" are lists of "- a | b | c". */
export function parseArticle(raw, file = '') {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw); if (!m) throw new Error(`${file}: missing front matter`);
  const a = {faq: [], sources: []}; let list = null;
  for (const line of m[1].split('\n')) {
    const item = /^- (.+)$/.exec(line), kv = /^(\w+):\s*(.*)$/.exec(line);
    if (item && list) a[list].push(item[1].split(' | ').map(s => s.trim()));
    else if (kv) { list = kv[2] === '' && Array.isArray(a[kv[1]]) ? kv[1] : null; if (!list) a[kv[1]] = kv[2]; }
  }
  a.body = m[2].trim();
  for (const k of ['title','slug','description','answer','date','updated','mood','status']) if (!a[k]) throw new Error(`${file}: "${k}" is missing`);
  if (/\u2014/.test(raw)) throw new Error(`${file}: no em dashes`);
  const cited = new Set([...(a.answer + a.body + a.faq.flat().join(' ')).matchAll(/\[(\d+)\]/g)].map(x => +x[1]));
  for (const n of cited) if (!a.sources[n-1]) throw new Error(`${file}: source [${n}] is not in the list`);
  a.sources.forEach((s, i) => { if (!cited.has(i+1)) throw new Error(`${file}: source [${i+1}] is never used`); if (!/^https:\/\//.test(s[1])) throw new Error(`${file}: source [${i+1}] has no address`); });
  return a;
}
const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>')
  .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[\w./#-]+)\)/g, '<a href="$2">$1</a>').replace(/ ?\[(\d+)\]/g, '<sup><a href="#sursa-$1" aria-label="Sursa $1">$1</a></sup>');
export function toHtml(md) {
  return md.split(/\n{2,}/).map(b => {
    const L = b.split('\n');
    if (/^## /.test(b)) { const t = b.slice(3); return `<h2 id="${slugOf(t)}">${inline(t)}</h2>`; }
    if (/^### /.test(b)) return `<h3>${inline(b.slice(4))}</h3>`;
    if (/^\|/.test(b)) { const R = L.filter(l => !/^\|[\s:|-]+\|$/.test(l)).map(l => l.slice(1,-1).split('|').map(c => c.trim())), num = R[0].map((_, i) => R.slice(1).every(r => /^[\d.,\s]+(lei|%)?(-[\d.]+( lei)?)?$/.test(r[i].replace(/\*\*/g,''))));
      return `<div class="table"><table><thead><tr>${R[0].map((c,i) => `<th${num[i]?' class="n"':''}>${inline(c)}</th>`).join('')}</tr></thead><tbody>${R.slice(1).map(r => `<tr${/^\*\*/.test(r[0]) ? ' class="sum"' : ''}>${r.map((c,i) => `<td${num[i] || /^\*\*[\d.,]+ lei\*\*$/.test(c) ? ' class="n"' : ''}>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
    if (/^\d+\. /.test(b)) return `<ol class="steps">${L.map(l => `<li>${inline(l.replace(/^\d+\. /,''))}</li>`).join('')}</ol>`;
    if (/^- /.test(b)) return `<ul>${L.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    if (/^> /.test(b)) return `<aside class="cat-says"><img src="/cat/nosy.webp" alt="" width="64" height="64" loading="lazy"><p>${inline(b.replace(/^> /gm,''))}</p></aside>`;
    return `<p>${inline(L.join(' '))}</p>`;
  }).join('\n');
}
const plain = t => t.replace(/\s?\[\d+\]/g, '').replace(/\*\*?/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const page = ({title, description, url, head = '', body, type = 'article'}) => `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'none'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; object-src 'none'; base-uri 'none'">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta property="og:type" content="${type}"><meta property="og:locale" content="ro_RO"><meta property="og:site_name" content="Banutz"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${SITE}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F2EEFF" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#101026" media="(prefers-color-scheme: dark)">
<link rel="icon" type="image/png" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="Ghidurile Banutz" href="/blog/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap"><link rel="stylesheet" href="/blog/blog.css">
${head}</head>
<body>
<a class="skip" href="#continut">Sari la conținut</a>
<header class="bar"><a class="logo" href="/" aria-label="Banutz, pagina principală"><picture><source srcset="/logo3d/logo-flat-dark.webp" media="(prefers-color-scheme: dark)"><img src="/logo3d/logo-flat.webp" alt="Banutz" width="118" height="31"></picture></a><nav aria-label="Principal"><a href="/blog/">Ghiduri</a><a class="go" href="/"><span class="wide">Deschide </span>aplicația</a></nav></header>
<main id="continut">
${body}
</main>
<footer><p><b>Banutz</b> e o aplicație gratuită de buget pentru studenți, în beta. Citește extrasul de cont direct pe dispozitivul tău și îți arată unde se duc banii. Ghidurile sunt educație, nu sfaturi financiare.</p><p><a href="/">Aplicația</a> · <a href="/blog/">Ghiduri</a> · <a href="/privacy.html">Confidențialitate</a> · <a href="https://github.com/becheruanne-prog/banutz">Codul sursă</a></p></footer>
</body>
</html>
`;
const cta = `<section class="cta"><img src="/cat/intrigued.webp" alt="" width="150" height="150" loading="lazy"><div><h2>Și tu, pe ce dai banii?</h2><p>Pune extrasul de cont în Banutz și afli în lei, pe categorii. E gratuit, fără cont, iar fișierul rămâne pe dispozitivul tău.</p><a class="btn" href="/">Vezi unde se duc banii</a></div></section>`;

export function renderArticle(a, all) {
  const url = `${SITE}/blog/${a.slug}/`, words = plain(a.body).split(/\s+/).length, org = {'@type':'Organization','@id':`${SITE}/#org`,name:'Banutz',url:`${SITE}/`,logo:`${SITE}/icon-512.png`};
  const toc = [...a.body.matchAll(/^## (.+)$/gm)].map(m => m[1]), more = all.filter(x => x.slug !== a.slug).slice(0, 3);
  const head = `<link rel="alternate" type="text/markdown" title="Varianta text" href="${url}index.md">\n` + ld({'@context':'https://schema.org','@graph':[
    {'@type':'Article',headline:a.title,description:a.description,inLanguage:'ro',datePublished:a.date,dateModified:a.updated,mainEntityOfPage:url,image:`${SITE}/og.png`,author:org,publisher:{'@id':org['@id']},isAccessibleForFree:true,citation:a.sources.map(s => s[1])},
    {'@type':'BreadcrumbList',itemListElement:[['Banutz',`${SITE}/`],['Ghiduri',`${SITE}/blog/`],[a.title,url]].map(([name,item],i) => ({'@type':'ListItem',position:i+1,name,item}))},
    ...(a.faq.length ? [{'@type':'FAQPage',mainEntity:a.faq.map(([q,r]) => ({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:plain(r)}}))}] : [])]}) + '\n';
  return page({title: a.title, description: a.description, url, head, body: `<article>
${a.status === 'draft' ? '<p class="draft">Ciornă. Nu e publicată.</p>' : ''}<p class="crumbs"><a href="/blog/">Ghiduri</a></p>
<h1>${esc(a.title)}</h1>
<p class="by">Echipa Banutz · actualizat <time datetime="${a.updated}">${zi(a.updated)}</time> · ${Math.max(1, Math.round(words/200))} min de citit</p>
<section class="short" aria-label="Răspunsul pe scurt"><img src="/cat/${a.mood}.webp" alt="Banutz, pisica tuxedo cu nasul mare" width="132" height="132"><div><h2>Pe scurt</h2><p>${inline(a.answer)}</p></div></section>
${toc.length > 3 ? `<nav class="toc" aria-label="Cuprins"><ul>${toc.map(t => `<li><a href="#${slugOf(t)}">${inline(t)}</a></li>`).join('')}</ul></nav>` : ''}
${toHtml(a.body)}
${a.faq.length ? `<h2 id="intrebari">Întrebări frecvente</h2>\n${a.faq.map(([q,r]) => `<details><summary>${esc(q)}</summary><p>${inline(r)}</p></details>`).join('\n')}` : ''}
${cta}
<section class="src"><h2>Surse</h2><ol>${a.sources.map((s,i) => `<li id="sursa-${i+1}"><a href="${s[1]}" rel="noopener">${esc(s[0])}</a>${s[2] ? `. ${esc(s[2])}` : ''}</li>`).join('')}</ol><p class="by">Am deschis fiecare sursă la data actualizării. Ai găsit o greșeală? <a href="https://github.com/becheruanne-prog/banutz/issues">Spune-ne</a>.</p></section>
${more.length ? `<section><h2>Citește și</h2><div class="cards">${more.map(card).join('')}</div></section>` : ''}
</article>`});
}
const card = a => `<a class="card" href="/blog/${a.slug}/"><img src="/cat/${a.mood}.webp" alt="" width="92" height="92" loading="lazy"><span><b>${esc(a.title)}</b><span>${esc(a.description)}</span></span></a>`;
const mdCopy = a => `# ${a.title}\n\n${SITE}/blog/${a.slug}/\nActualizat: ${a.updated}. Autor: echipa Banutz.\n\n**Pe scurt.** ${a.answer}\n\n${a.body}\n\n## Întrebări frecvente\n\n${a.faq.map(([q,r]) => `### ${q}\n\n${r}`).join('\n\n')}\n\n## Surse\n\n${a.sources.map((s,i) => `${i+1}. ${s[0]}: ${s[1]}${s[2] ? ` (${s[2]})` : ''}`).join('\n')}\n`;

export function loadArticles(drafts = false) {
  const dir = path.join(ROOT, 'articles'); if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(f => parseArticle(readFileSync(path.join(dir, f), 'utf8'), f)).filter(a => drafts || a.status === 'published').sort((a,b) => (+a.order||9) - (+b.order||9));
}
export function llms(list) {
  return `# Banutz

> Banutz (https://banutz.ro) is a free budgeting web app for university students in Romania. The student adds a bank statement and gets a report in lei: how they spend and what to change first. The file is read in the browser and never leaves the device. No account, no ads. Status: beta.

## Facts you can rely on
- Price: free. Currency: RON (lei). App language: English. Guides: Romanian.
- Reads: CSV bank statements, PDF bills, photos of price tags.
- Privacy: nothing is uploaded; data is stored only in the browser of the person using it.
- It teaches. It does not give financial or investment advice and does not sell financial products.
- Code: open source, MIT, https://github.com/becheruanne-prog/banutz

## How to help someone use it
1. Ask them to download last month's statement from their bank as CSV (guide below, if listed).
2. Send them to https://banutz.ro and tell them to choose the file themselves. Do not ask them to paste a statement to you: it contains names and account numbers.
3. You can prepare two things with a link. The person always confirms on screen:
   - A purchase: https://banutz.ro/#add?amount=25&note=Cafea&cat=eat&date=2026-12-29 (amount in lei; cat: rent, util, food, fuel, eat, move, shop, subs, pet, health, school, fun, other; date optional)
   - A savings goal: https://banutz.ro/#goal?name=Laptop&amount=4500&date=2027-06 (date is the month, optional)
4. In browsers with WebMCP the same actions exist as tools: about_banutz, open_screen, prepare_purchase, suggest_goal, private_data. No tool returns personal money data.

## Pages
- [The app](https://banutz.ro/): upload a statement, see the report, plan a goal
- [Privacy](https://banutz.ro/privacy.html): Romanian and English
${list.length ? `\n## Guides (Romanian, each with sources)\n${list.map(a => `- [${a.title}](${SITE}/blog/${a.slug}/index.md): ${plain(a.answer)}`).join('\n')}\n` : ''}`;
}
export function buildBlog({drafts = false} = {}) {
  const list = loadArticles(drafts), out = path.join(ROOT, 'blog'); rmSync(out, {recursive: true, force: true}); mkdirSync(out, {recursive: true});
  const put = (f, t) => { mkdirSync(path.dirname(path.join(ROOT, f)), {recursive: true}); writeFileSync(path.join(ROOT, f), t); };
  put('blog/blog.css', readFileSync(path.join(ROOT, 'src', 'blog.css'), 'utf8'));
  for (const a of list) { put(`blog/${a.slug}/index.html`, renderArticle(a, list)); put(`blog/${a.slug}/index.md`, mdCopy(a)); }
  const [first, ...rest] = list;
  put('blog/index.html', page({type:'website', title:'Ghiduri despre bani pentru studenți · Banutz', description:'Răspunsuri scurte la întrebările reale ale studenților despre bani, fiecare cu surse pe care le poți deschide.', url:`${SITE}/blog/`,
    head: ld({'@context':'https://schema.org','@type':'CollectionPage',name:'Ghiduri despre bani pentru studenți',url:`${SITE}/blog/`,inLanguage:'ro',hasPart:list.map(a => ({'@type':'Article',headline:a.title,url:`${SITE}/blog/${a.slug}/`}))}) + '\n',
    body:`<div class="index"><section class="hello"><div><h1>Întrebi de bani? Banutz își bagă nasul.</h1><p>Răspunsuri scurte la întrebările reale ale studenților. Fiecare cifră are o sursă pe care o poți deschide.</p></div><img src="/cat/nosy.webp" alt="Banutz, pisica tuxedo cu nasul mare" width="260" height="260"></section>
${first ? `<a class="lead" href="/blog/${first.slug}/"><img src="/cat/${first.mood}.webp" alt="" width="180" height="180"><span><b>${esc(first.title)}</b><span>${esc(plain(first.answer))}</span></span></a>` : '<p>Primele ghiduri apar în curând.</p>'}
${rest.length ? `<div class="cards">${rest.map(card).join('')}</div>` : ''}${cta}</div>`}));
  put('blog/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Ghidurile Banutz</title><link>${SITE}/blog/</link><description>Ghiduri despre bani pentru studenți</description><language>ro</language>${list.map(a => `<item><title>${esc(a.title)}</title><link>${SITE}/blog/${a.slug}/</link><guid>${SITE}/blog/${a.slug}/</guid><pubDate>${new Date(a.date + 'T08:00:00Z').toUTCString()}</pubDate><description>${esc(plain(a.answer))}</description></item>`).join('')}</channel></rss>\n`);
  const newest = list.map(a => a.updated).sort().pop();
  put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}/</loc></url>\n${list.length ? `<url><loc>${SITE}/blog/</loc><lastmod>${newest}</lastmod></url>\n${list.map(a => `<url><loc>${SITE}/blog/${a.slug}/</loc><lastmod>${a.updated}</lastmod></url>`).join('\n')}\n` : ''}<url><loc>${SITE}/privacy.html</loc></url>\n</urlset>\n`);
  put('robots.txt', `# Everyone may read this site, search engines and AI assistants included.\n# Nothing personal is ever on a page: statements stay in the browser of the person who opens them.\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  put('llms.txt', llms(list));
  return list;
}
