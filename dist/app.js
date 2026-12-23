(() => {
  'use strict';
  const config = window.PORTFOLIO;
  const pages = ['home','about','projects','photography','beyond','playground','living-room','board-games','books','steam','contact'];
  const reduceMotion = (window.portfolioMotion || matchMedia('(prefers-reduced-motion: reduce)'));
  const nav = document.querySelector('.header nav');
  const menu = document.querySelector('.menu-toggle');
  const grid = document.querySelector('#project-grid');
  const projectDialog = document.querySelector('#project-dialog');
  const infoDialog = document.querySelector('#info-dialog');
  let current = 'home';
  const pagePositions={};
  let projectVisit={filter:'all',y:0};
  try{const saved=JSON.parse(sessionStorage.getItem('portfolio-project-visit'));if(saved&&['all',...config.projects.map(p=>p.category)].includes(saved.filter)&&Number.isFinite(saved.y))projectVisit={filter:saved.filter,y:Math.max(0,saved.y)};}catch{}
  function saveProjectVisit(){if(current!=='projects')return;projectVisit.y=scrollY;try{sessionStorage.setItem('portfolio-project-visit',JSON.stringify(projectVisit));}catch{}}
  addEventListener('pagehide',saveProjectVisit);
  const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = value => { if (!value) return ''; try { const url = new URL(value, location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : ''; } catch { return ''; } };

  function closeMenu() {
    if (!nav.classList.contains('open')) return;
    const restoreFocus=nav.contains(document.activeElement);
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    if (restoreFocus) menu.focus({preventScroll:true});
  }
  // A short entrance only. The destination is ready on the first frame.
  const entrances = new WeakMap();
  function reveal(element, offset=0) {
    entrances.get(element)?.cancel();
    if (reduceMotion.matches || !element.animate) return;
    const start={opacity:.76}, end={opacity:1};
    if (offset) {
      start.transform='translateY('+offset+'px)';
      end.transform='translateY(0)';
    }
    const animation = element.animate([start,end],{
      duration:150, easing:'cubic-bezier(.22,1,.36,1)'
    });
    entrances.set(element, animation);
    animation.finished.catch(()=>{}).finally(()=>{
      if (entrances.get(element)===animation) entrances.delete(element);
    });
    return animation;
  }
  // Commit the destination synchronously. A later click always wins, even mid-fade.
  let fade;
  history.scrollRestoration='manual';
  function showPage(id, initial = false) {
    if (!pages.includes(id)) id='home';
    closeMenu();
    if (!initial && current===id) return;
    fade?.cancel();
    fade=undefined;
    if (!initial) {
      saveProjectVisit();
      pagePositions[current]=scrollY;
    }
    const page=document.getElementById(id);
    for (const node of document.querySelectorAll('.page')) {
      node.hidden=node!==page;
      node.classList.toggle('active',node===page);
    }
    nav.querySelectorAll('a').forEach(link=>{
      const selected=link.hash==='#'+id;
      link.classList.toggle('active',selected);
      if(selected) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    document.getElementById('page-number').textContent=String(pages.indexOf(id)+1).padStart(2,'0');
    document.title=({home:'Me, Myself & I.',about:'About',projects:'Projects',photography:'Photography',beyond:'Beyond the Screen',playground:'Playground','living-room':'Living Room','board-games':'Board Games',books:'Reading Room',steam:'Gaming Room',contact:'Contact'})[id]+' — Lim Ziwei';
    current=id;
    window.scrollTo({top:pagePositions[id]??(id==='projects'?projectVisit.y:0),behavior:'instant'});
    if(!initial) document.querySelector('#main').focus({preventScroll:true});
    document.dispatchEvent(new CustomEvent('portfolio:pagechange'));
    if(initial)return;
    const finish=()=>document.dispatchEvent(new CustomEvent('portfolio:transitionend'));
    const active=reveal(page);
    if (!active) {finish();return;}
    fade=active;
    active.finished.then(()=>{
      if(fade===active){fade=undefined;finish();}
    },()=>{if(fade===active){fade=undefined;finish();}});
  }
  reduceMotion.addEventListener('change',()=>{if(reduceMotion.matches)fade?.cancel();});
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const id = link.hash.slice(1);
    if (!pages.includes(id)) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    showPage(id);
  });
  window.addEventListener('hashchange', () => showPage(location.hash.slice(1)));
  menu.addEventListener('click', () => {
    if (nav.classList.contains('open')) return closeMenu();
    nav.classList.add('open');
    menu.setAttribute('aria-expanded','true');
    menu.setAttribute('aria-label','Close navigation');
    nav.scrollTop=0;
    nav.querySelector('a')?.focus({preventScroll:true});
    reveal(nav,-5);
  });
  document.addEventListener('focusin',event=>{
    if(!nav.contains(event.target) && event.target!==menu) closeMenu();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && nav.classList.contains('open')) {closeMenu();menu.focus();} });
  document.addEventListener('click', event => { if (!event.target.closest('.header nav, .menu-toggle')) closeMenu(); });

  document.addEventListener('click',event=>{
    if (event.target.closest('#photo-filters [data-photo-filter]'))
      reveal(document.querySelector('#photo-gallery'));
  });

  function renderProjects(filter = 'all') {
    projectVisit.filter=filter;
    grid.innerHTML = config.projects.filter(p => filter === 'all' || p.category === filter).map(p => {
      return `<article class="project-item"><button class="project-card" data-project="${escape(p.id)}" aria-label="View ${escape(p.title)}"><div class="project-image"><span class="project-number">0${config.projects.indexOf(p) + 1} /</span><img src="${escape(p.image)}" alt="${escape(p.alt)}" loading="lazy" decoding="async" width="1200" height="800"><span class="project-code" aria-hidden="true">&lt;explore /&gt;</span></div><span class="project-preview"><strong>What you can try</strong>${escape(({interview:"Explore the interview assessment workflow.",ripple:"Move players and discover new passing lanes.","makan-mana":"Find nearby food and plan your next stop.","cy-uniform":"Compare a team order and preview branding."})[p.id] || p.subtitle)}</span><span class="project-category">${escape(p.label)}</span><h2>${escape(p.title)}</h2><p>${escape(p.subtitle)}</p><span class="card-arrow" aria-hidden="true">↗</span></button></article>`;
    }).join('');

  }
  document.querySelectorAll('.filter[data-filter]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.filter[data-filter]').forEach(b => { const active = b === button; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
    renderProjects(button.dataset.filter);
    reveal(grid);
  }));
  function openProject(id) {
    const p = config.projects.find(p => p.id === id); if (!p) return;
    document.querySelector('#project-detail').innerHTML = `<div class="detail-content"><p class="eyebrow">${escape(p.label)} / PROJECT CASE STUDY</p><h2 id="project-dialog-title">${escape(p.title)}</h2><p class="detail-summary">${escape(p.subtitle)}</p><div class="tags">${p.tags.map(t => `<span>${escape(t)}</span>`).join('')}</div><div class="detail-hero"><img src="${escape(p.image)}" alt="${escape(p.alt)}" decoding="async" width="1200" height="800"></div><div class="detail-columns"><div><h3>Project overview</h3><p>${escape(p.overview)}</p></div><div><h3>Key features</h3><ul>${p.features.map(f => `<li>${escape(f)}</li>`).join('')}</ul></div></div>${p.url && safeUrl(p.url) ? `<a class="text-link" href="${escape(safeUrl(p.url))}" target="_blank" rel="noopener noreferrer">View repository ↗</a>` : `<p class="detail-note">${escape(p.note)}</p>`}</div>`;
    if (window.renderProjectExtras) document.querySelector('#project-detail').insertAdjacentHTML('beforeend', window.renderProjectExtras(p));
    const demo=safeUrl(config.caseStudies?.[p.id]?.demoUrl);
    document.querySelector('#project-detail .tags').insertAdjacentHTML('afterend',`<div class="project-page-actions"><a class="text-link" href="/projects/${encodeURIComponent(p.id)}/">Full project page ↗</a>${p.id==='cy-uniform'?'<a class="button primary" href="/projects/cy-uniform/demo/">Try staff demo <span aria-hidden="true">→</span></a>':''}${demo?`<a class="button${p.id==="cy-uniform"?"":" primary"}" href="${escape(demo)}" target="_blank" rel="noopener noreferrer">${p.id==="cy-uniform"?"Visit pilot shop":"Open live app"} ↗</a>`:''}</div>`);
    projectDialog.showModal();
    projectDialog.scrollTop=0;
    projectDialog.scrollTop = 0;
  }
  window.openPortfolioProject=openProject;
  document.addEventListener('click',event=>{const button=event.target.closest('[data-project]');if(button)openProject(button.dataset.project);});
  function showInfo(type) {
    if (type === 'email' && config.email) { window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(config.email), '_blank', 'noopener,noreferrer'); return; }
    if (type === 'jobstreet') { window.open(safeUrl(config.jobstreet) || 'https://my.jobstreet.com/profiles/lim-ziwei-qmt24rpynk', '_blank', 'noopener,noreferrer'); return; }
    if (type === 'resume' && config.resumeUrl && safeUrl(config.resumeUrl)) { window.open(safeUrl(config.resumeUrl), '_blank', 'noopener,noreferrer'); return; }
    const content = type === 'resume' ? `<p class="eyebrow">AT A GLANCE</p><h2 id="info-title">Lim Ziwei</h2><p>Data Science student · Malaysia</p><div class="resume-lines"><p><strong>Education</strong><br>TAR UMT — Bachelor of Data Science (current)</p><p><strong>Interests</strong><br>Data analysis, machine learning, and intelligent systems</p><p><strong>Languages</strong><br>English, Mandarin, Malay</p></div><p>Contact me for my full résumé, or browse my projects below.</p><a href="#projects" class="button primary" data-close>Explore projects ↗</a>` : `<p class="eyebrow">LET’S CONNECT</p><h2 id="info-title">${type === 'email' ? 'Email' : 'JobStreet'} details coming soon.</h2><p>This portfolio is taking shape. For now, you can find my work on GitHub.</p><a class="button primary" href="${escape(safeUrl(config.github))}" target="_blank" rel="noopener noreferrer">Find me on GitHub ↗</a>`;
    document.querySelector('#info-content').innerHTML = content;
    infoDialog.showModal();
    infoDialog.scrollTop=0;
  }
  document.querySelectorAll('[data-dialog]').forEach(button => button.addEventListener('click', () => showInfo(button.dataset.dialog)));
  document.querySelectorAll('dialog').forEach(dialog => {
    const close = () => dialog === projectDialog && window.closePortfolioProject ? window.closePortfolioProject() : dialog.close();
    dialog.querySelector('.close-dialog').addEventListener('click', close);
    dialog.addEventListener('cancel', event => { if(dialog === projectDialog && window.closePortfolioProject){event.preventDefault();close();} });
    dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close(); } if (event.target.closest('[data-close]')) close(); });
  });
  document.querySelectorAll('a[href="https://github.com/ZWLIM11"]').forEach(link => { if (safeUrl(config.github)) link.href = safeUrl(config.github); });
  const clock = () => { document.querySelector('#local-time').textContent = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kuala_Lumpur',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()) + ' MYT'; };
  clock(); setInterval(clock, 60000); document.querySelector('#year').textContent = new Date().getFullYear();
  renderProjects(projectVisit.filter);
  document.querySelectorAll('.filter[data-filter]').forEach(b=>{const active=b.dataset.filter===projectVisit.filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  showPage(location.hash.slice(1) || 'home', true);
})();
