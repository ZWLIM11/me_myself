import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const sandbox={window:{}};vm.createContext(sandbox);
for(const name of ['content.js','collections-content.js'])vm.runInContext(await readFile(path.join(root,name),'utf8'),sandbox);
const data=sandbox.window.PORTFOLIO,base='https://me-myself.limziwei2004.workers.dev';
const e=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=value=>{if(!value)return '';try{const u=new URL(value,base+'/');return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
const asset=value=>{const valid=url(value);return valid.startsWith(base+'/')?valid.slice(base.length):valid;};
for(const project of data.projects){
  if(!/^[a-z0-9-]+$/.test(project.id))throw new Error('Project id must be a safe URL segment');
  const study=data.caseStudies[project.id]||{},canonical=`${base}/projects/${project.id}/`;
  const fields=[['problem','The problem'],['role','My contribution'],['approach','The approach'],['results','What to try and what to watch for'],['lessons','What I learned']].filter(([key])=>study[key]);
  const images=(study.screenshots||[]).filter(image=>url(image.src));
  let html=`<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0d1412"><title>${e(project.title)} — Lim Ziwei</title><meta name="description" content="${e(project.subtitle)}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="article"><meta property="og:title" content="${e(project.title)} — Lim Ziwei"><meta property="og:description" content="${e(project.subtitle)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${e(url(project.image))}"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css?v=20261015-sections"><link rel="stylesheet" href="/project-page.css?v=20261015-sections"><link rel="stylesheet" href="/luxury.css?v=20261027-polish"></head>
<body><a class="skip-link" href="#project-main">Skip to project</a><header class="case-header"><a class="logo" href="/#home" aria-label="WILL OS home">WILL.</a><a class="text-link" href="/#projects">← All projects</a></header>
<main id="project-main" class="project-document"><p class="eyebrow">${e(project.label)} / PROJECT CASE STUDY</p><h1>${e(project.fullTitle)}</h1><p class="project-subtitle">${e(project.subtitle)}</p><div class="tags">${project.tags.map(tag=>`<span>${e(tag)}</span>`).join('')}</div><div class="case-actions">${project.id==='cy-uniform'?'<a class="button primary" href="/projects/cy-uniform/demo/">Try staff demo ↗</a>':''}${url(study.demoUrl)?`<a class="button primary" href="${e(url(study.demoUrl))}" target="_blank" rel="noopener noreferrer">${project.id==="cy-uniform"?"Visit pilot shop":"Open live app"} ↗</a>`:''}${url(project.url)?`<a class="text-link" href="${e(url(project.url))}" target="_blank" rel="noopener noreferrer">View repository ↗</a>`:''}<button class="text-link" id="share-project">Copy project link ↗</button><span id="share-status" role="status"></span></div><p id="share-fallback" hidden><a href="${canonical}">${canonical}</a></p><img class="case-cover" src="${e(asset(project.image))}" alt="${e(project.alt)}"><div class="case-overview"><section><p class="eyebrow">THE IDEA</p><h2>Project overview.</h2><p>${e(project.overview)}</p></section><aside><h2>Key features</h2><ul>${project.features.map(feature=>`<li>${e(feature)}</li>`).join('')}</ul></aside></div>
${project.inspiration?`<section class="case-written"><article><h2>Why I built it</h2><p>${e(project.inspiration)}</p><h2>Your turn.</h2><p>${e(project.challenge)}</p>${url(study.demoUrl)?`<a class="button primary" href="${e(url(study.demoUrl))}" target="_blank" rel="noopener noreferrer">Try the challenge ↗</a>`:''}</article></section>`:''}
${fields.length?`<section class="case-written">${fields.map(([key,label])=>`<article><h2>${label}</h2><p>${e(study[key])}</p></article>`).join('')}</section>`:''}
${url(study.videoUrl)?`<section class="case-media"><h2>Project walkthrough.</h2><video controls playsinline preload="none" ${url(study.videoPoster)?`poster="${e(asset(study.videoPoster))}"`:''}><source src="${e(asset(study.videoUrl))}"><a href="${e(asset(study.videoUrl))}">Open video</a></video></section>`:''}
${images.length?`<section class="case-media"><h2>Behind the build.</h2>${images.map(image=>`<figure><img src="${e(asset(image.src))}" alt="${e(image.alt)}" loading="lazy"><figcaption>${e(image.caption)}</figcaption></figure>`).join('')}</section>`:''}

<nav class="case-more" aria-label="Other projects"><p class="eyebrow">KEEP EXPLORING</p>${data.projects.filter(p=>p.id!==project.id).map(p=>`<a href="/projects/${p.id}/">${e(p.title)} <span>↗</span></a>`).join('')}</nav></main><footer class="case-footer"><a href="/#contact">Let’s connect ↗</a><span>Lim Ziwei · Portfolio</span><button id="motion-toggle" type="button" aria-label="Reduce motion" aria-pressed="false">Motion: on</button></footer><script src="/motion.js?v=20261015-sections"></script><script src="/project-page.js?v=20261015-sections"></script><script src="/luxury.js?v=20261027-luxury"></script><link rel="stylesheet" href="/navigation.css?v=20261027-nav-soft"><script src="/navigation.js?v=20261029-review"></script></body></html>`;
  const next=data.projects[(data.projects.indexOf(project)+1)%data.projects.length];
  const jump=`<nav class="case-jump" aria-label="On this project page"><a href="#overview">Overview</a>${fields.length?'<a href="#process">Process & results</a>':''}${url(study.videoUrl)||images.length?'<a href="#media">Media</a>':''}<a href="#next-project">Next project ↗</a></nav>`;
  html=html.replace('</head>','<link rel="stylesheet" href="/finishing.css?v=20261019-refine"><link rel="stylesheet" href="/refine-usability.css?v=20261019-refine"></head>')
    .replace('</body>','<script src="/media-feedback.js?v=20261019-refine"></script></body>')
    .replace('<div class="case-overview">',jump+'<div class="case-overview" id="overview">')
    .replace('<section class="case-written">','<section class="case-written" id="process">')
    .replace('<section class="case-media">','<section class="case-media" id="media">')
    .replace('<nav class="case-more"',`<a class="case-next" id="next-project" href="/projects/${next.id}/"><img src="${e(asset(next.image))}" alt="" loading="lazy" width="300" height="220"><span><small>NEXT PROJECT</small><strong>${e(next.title)} ↗</strong></span></a><nav class="case-more"`);
  html=html.replace('</head>','<script src="/theme.js?v=will1"></script><link rel="stylesheet" href="/refinement.css?v=20261028-daylight"><link rel="stylesheet" href="/atelier.css?v=11"><link rel="stylesheet" href="/review-polish.css?v=1"><script defer src="/review-polish.js?v=1"></script></head>');
  html=html.replace('</head>','<link rel="stylesheet" href="/will/v1.css"><link rel="stylesheet" href="/ecosystem.css"><script type="module" src="/ecosystem.js"></script></head>');
  const destination=path.join(root,'projects',project.id);await mkdir(destination,{recursive:true});await writeFile(path.join(destination,'index.html'),html);
}
console.log(`Generated ${data.projects.length} standalone project pages.`);
