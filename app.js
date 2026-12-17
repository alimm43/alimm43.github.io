const { VIDEOS, AD_CARDS, SITE_CARDS, AI_CARDS, EXPERIENCE, SVG_LOGOS, DOCK_SKILLS, FULL_SKILLS } = window.PORTFOLIO_DATA;

const encodePath = (p) => encodeURI(p);
const scroller = document.getElementById('scroller');
const topbar = document.getElementById('topbar');
const views = {
  about: document.getElementById('view-about'),
  works: document.getElementById('view-works'),
  skills: document.getElementById('view-skills'),
  contacts: document.getElementById('view-contacts'),
};
const navItems = Array.from(document.querySelectorAll('.nav-item[data-route]'));

let currentRoute = 'about';
let currentPlaylist = [...VIDEOS];
let dialogIdx = 0;

// Staggered rolling-letter spans
document.querySelectorAll('.roll[data-roll]').forEach((el) => {
  const txt = el.dataset.roll;
  el.textContent = '';
  [...txt].forEach((ch, i) => {
    const wrap = document.createElement('span');
    wrap.className = 'roll-ch';
    wrap.style.setProperty('--d', `${i * 20}ms`);
    const s1 = document.createElement('span');
    s1.textContent = ch === ' ' ? '\u00A0' : ch;
    const s2 = document.createElement('span');
    s2.textContent = ch === ' ' ? '\u00A0' : ch;
    wrap.append(s1, s2);
    el.append(wrap);
  });
});

function openResume() {
  window.open('Alim_Saiyed_Resume.pdf', '_blank', 'noopener,noreferrer');
}

function goRoute(route, syncHash = true) {
  const target = views[route] ? route : 'about';
  currentRoute = target;
  Object.entries(views).forEach(([k, v]) => v.classList.toggle('is-hidden', k !== target));
  navItems.forEach((n) => n.classList.toggle('is-active', n.dataset.route === target));
  document.getElementById('mobile-menu').hidden = true;
  document.getElementById('nav-burger').setAttribute('aria-expanded', 'false');
  scroller.scrollTop = 0;
  topbar.classList.remove('is-glass');
  views.about.classList.remove('is-scrolled');
  if (syncHash) history.replaceState(null, '', `#${target}`);
  if (target === 'about') requestAnimationFrame(updateAboutFlow);
}

document.querySelectorAll('[data-route]').forEach((el) => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    goRoute(el.dataset.route);
  });
});

// Mobile menu
const burger = document.getElementById('nav-burger');
const mobileMenu = document.getElementById('mobile-menu');
burger.addEventListener('click', () => {
  const open = mobileMenu.hidden;
  mobileMenu.hidden = !open;
  burger.setAttribute('aria-expanded', String(open));
});

// About Experience + Crisp SVG Splitting Dock + PDF Resume
const expFlow = document.getElementById('exp-flow');
expFlow.replaceChildren(
  ...EXPERIENCE.map(([role, org]) => {
    const div = document.createElement('div');
    div.className = 'exp-item';
    div.innerHTML = `<div class="exp-role">${role}</div><div class="exp-org">${org}</div>`;
    return div;
  })
);

const skillsDock = document.getElementById('skills-dock');
const dockCaption = document.getElementById('dock-caption');
DOCK_SKILLS.forEach((sk, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = i === 4 ? 'dock-item is-split-anchor' : 'dock-item';
  b.style.background = sk.bg;
  b.innerHTML = sk.svg;
  b.setAttribute('aria-label', sk.name);
  b.addEventListener('pointerenter', () => { dockCaption.textContent = sk.name; });
  b.addEventListener('focus', () => { dockCaption.textContent = sk.name; });
  b.addEventListener('click', () => { dockCaption.textContent = sk.name; });
  skillsDock.append(b);
});

const aboutSitesRow = document.getElementById('about-sites-row');
if (aboutSitesRow) {
  aboutSitesRow.replaceChildren(
    ...SITE_CARDS.filter((s) => s.url).map((s) => {
      const a = document.createElement('a');
      a.className = 'about-site-pill glass-surface';
      a.href = s.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.innerHTML = `${s.title} <span>↗</span>`;
      return a;
    })
  );
}

document.getElementById('scroll-to-exp').addEventListener('click', () => {
  document.getElementById('about-experience').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

const finderResume = document.getElementById('finder-resume');
finderResume.addEventListener('click', () => {
  if (finderResume.classList.contains('is-selected')) openResume();
  else finderResume.classList.add('is-selected');
});
finderResume.addEventListener('dblclick', openResume);

// Scroll Choreography on About (Elliptical parting + Splitting SVG Dock)
function updateAboutFlow() {
  if (currentRoute !== 'about') return;
  const sticky = document.getElementById('about-emblem');
  const headR = sticky.getBoundingClientRect();
  const headCy = headR.top + headR.height / 2;

  if (window.innerWidth > 860) {
    expFlow.querySelectorAll('.exp-item').forEach((item, idx) => {
      const r = item.getBoundingClientRect();
      const cy = r.top + r.height / 2;
      const dy = Math.abs(cy - headCy);
      const t = Math.max(0, 1 - dy / 150);
      const push = Math.round(t * t * 44) * (idx % 2 === 0 ? -1 : 1);
      item.style.setProperty('--push', `${push}px`);
    });

    const dockR = skillsDock.getBoundingClientRect();
    const dockCy = dockR.top + dockR.height / 2;
    const dyDock = Math.abs(dockCy - headCy);
    const tDock = Math.max(0, 1 - dyDock / 135);
    const split = Math.round(tDock * 144);
    skillsDock.style.setProperty('--split', `${split}px`);
    skillsDock.style.setProperty('--dock-shift', '0px');
  }
}

scroller.addEventListener('scroll', () => {
  topbar.classList.toggle('is-glass', scroller.scrollTop > 18);
  views.about.classList.toggle('is-scrolled', scroller.scrollTop > 140);
  if (currentRoute === 'about') requestAnimationFrame(updateAboutFlow);
});

// Interactive Emblem: Eye tracking + Tilt + Click burst
(function wireEmblem(el) {
  const tilt = el.querySelector('.emblem-tilt');
  const irises = el.querySelectorAll('.iris');
  const canvas = el.querySelector('.emblem-burst');
  const ctx = canvas.getContext('2d');
  canvas.width = 214;
  canvas.height = 214;
  let bits = [];

  window.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 240));
    const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 240));
    tilt.style.transform = `translate(${dx * 7}px, ${dy * 5}px) rotate(${dx * 2.5}deg)`;
    irises.forEach((ir) => { ir.style.transform = `translate(${dx * 3}px, ${dy * 3}px)`; });
  });

  function spawnBurst() {
    const colors = ['#1e293b', '#3b82f6', '#ffffff', '#60a5fa'];
    for (let i = 0; i < 20; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 3.2;
      bits.push({ x: 107, y: 107, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.6, s: 3 + Math.random() * 3.5, a: 1, c: colors[i % colors.length] });
    }
    if (bits.length <= 20) tickBurst();
  }

  function tickBurst() {
    ctx.clearRect(0, 0, 214, 214);
    bits = bits.filter((b) => b.a > 0.03);
    for (const b of bits) {
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.08;
      b.a *= 0.93;
      ctx.globalAlpha = b.a;
      ctx.fillStyle = b.c;
      ctx.fillRect(b.x, b.y, b.s, b.s);
    }
    ctx.globalAlpha = 1;
    if (bits.length) requestAnimationFrame(tickBurst);
  }

  el.addEventListener('click', spawnBurst);
  el.addEventListener('pointerenter', spawnBurst);
})(document.getElementById('about-emblem'));

// Ambient Sky Pixel-Dust
(function initSkyPixels() {
  const card = document.getElementById('window-card');
  const canvas = document.getElementById('bg-pixels');
  const ctx = canvas.getContext('2d');
  let dots = [];

  function resize() { canvas.width = card.clientWidth; canvas.height = card.clientHeight; }
  resize();
  window.addEventListener('resize', resize);

  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    const gx = Math.round((e.clientX - r.left) / 8) * 8;
    const gy = Math.round((e.clientY - r.top) / 8) * 8;
    for (let i = 0; i < 3; i++) {
      dots.push({ x: gx + (Math.floor(Math.random() * 5) - 2) * 8, y: gy + (Math.floor(Math.random() * 5) - 2) * 8, a: 0.22 });
    }
  });

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots = dots.filter((d) => d.a > 0.01);
    for (const d of dots) {
      d.a *= 0.95;
      ctx.fillStyle = `rgba(16, 54, 99, ${d.a.toFixed(3)})`;
      ctx.fillRect(d.x, d.y, 3, 3);
    }
    requestAnimationFrame(loop);
  }
  loop();
})();

// Works Rendering & Filtering
const worksGrid = document.getElementById('works-grid');
const workFilterBtns = Array.from(document.querySelectorAll('#works-filters .w-pill'));

function renderWorks(filter, syncUrl = true) {
  const valid = workFilterBtns.some((b) => b.dataset.filter === filter) ? filter : 'all';
  workFilterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.filter === valid));
  const cards = [];

  if (['all', 'product', 'festive', 'launches', 'display'].includes(valid)) {
    const vids = VIDEOS.map((v, idx) => ({ ...v, idx })).filter((v) => valid === 'all' || v.theme === valid);
    currentPlaylist = vids;
    vids.forEach((v) => {
      const c = document.createElement('article');
      c.className = 'work-card';
      c.innerHTML = `
        <button type="button" class="work-media" aria-label="Play ${v.title}">
          <img src="${encodePath(v.poster)}" alt="${v.title} (${v.brand})" loading="lazy">
          <span class="work-dur">${v.duration}</span>
          <span class="work-arrow" aria-hidden="true">▶</span>
        </button>
        <div class="work-caption"><strong>${v.title}</strong><span>${v.brand}</span></div>
      `;
      c.querySelector('.work-media').addEventListener('click', () => openModal(v.idx));
      cards.push(c);
    });
  }

  if (valid === 'all' || valid === 'ads') {
    AD_CARDS.forEach((a) => {
      const c = document.createElement('article');
      c.className = 'work-info-card glass-surface';
      c.innerHTML = `<div><span class="work-info-tag">${a.tag}</span><h3>${a.title}</h3><p>${a.desc}</p></div><div class="work-info-metric">${a.metric}</div>`;
      cards.push(c);
    });
  }

  if (valid === 'all' || valid === 'sites') {
    SITE_CARDS.forEach((s) => {
      const c = document.createElement(s.url ? 'a' : 'article');
      c.className = s.url ? 'work-info-card work-info-link glass-surface' : 'work-info-card glass-surface';
      if (s.url) {
        c.href = s.url;
        c.target = '_blank';
        c.rel = 'noopener noreferrer';
      }
      c.innerHTML = `<div><span class="work-info-tag">${s.tag}</span><h3>${s.title}</h3><p>${s.desc}</p></div>${s.url ? '<span class="work-site-cta">Visit live site ↗</span>' : ''}`;
      cards.push(c);
    });
  }

  if (valid === 'all' || valid === 'ai') {
    AI_CARDS.forEach((ai) => {
      const c = document.createElement('article');
      c.className = 'work-info-card glass-surface';
      c.innerHTML = `<div><span class="work-info-tag">${ai.tag}</span><h3>${ai.title}</h3><p>${ai.desc}</p></div>${ai.badge ? `<span class="work-status-pill">${ai.badge}</span>` : ''}`;
      cards.push(c);
    });
  }

  worksGrid.replaceChildren(...cards);

  if (syncUrl && window.history?.replaceState) {
    const url = new URL(window.location.href);
    if (valid === 'all') url.searchParams.delete('theme');
    else url.searchParams.set('theme', valid);
    window.history.replaceState(null, '', url.toString());
  }
}

workFilterBtns.forEach((b) => b.addEventListener('click', () => renderWorks(b.dataset.filter, true)));

// Interactive Skills Explorer
const skillsGrid = document.getElementById('skills-grid');
const skillSpotlight = document.getElementById('skill-spotlight');
const skillFilterBtns = Array.from(document.querySelectorAll('#skills-filters .w-pill'));
let activeSkillCat = 'all';
let activeSkillId = FULL_SKILLS[0]?.id || '';
let activeToolChip = '';

function updateSkillSpotlight() {
  if (!skillSpotlight) return;
  const s = FULL_SKILLS.find((x) => x.id === activeSkillId) || FULL_SKILLS[0];
  if (!s) return;
  const focusNote = activeToolChip ? `Focused capability: <strong>${activeToolChip}</strong> — ` : '';
  skillSpotlight.innerHTML = `
    <div class="spotlight-left">
      <span class="skill-icon-box" style="background:${s.bg}" aria-hidden="true">${SVG_LOGOS[s.logoKey] || ''}</span>
      <div>
        <div class="spotlight-kicker">${s.catLabel} · <span>${s.metric}</span></div>
        <strong>${s.title}</strong>
        <p>${focusNote}${s.proof}</p>
      </div>
    </div>
    <button type="button" class="spotlight-cta" data-jump-work="${s.workFilter}">See in Works →</button>
  `;
  skillSpotlight.querySelector('[data-jump-work]')?.addEventListener('click', (e) => {
    const wf = e.currentTarget.dataset.jumpWork;
    goRoute('works');
    renderWorks(wf, true);
  });
}

function renderSkills(cat = 'all') {
  if (!skillsGrid) return;
  activeSkillCat = cat;
  skillFilterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.skillCat === cat));
  const list = cat === 'all' ? FULL_SKILLS : FULL_SKILLS.filter((s) => s.cat === cat);
  if (!list.some((s) => s.id === activeSkillId)) {
    activeSkillId = list[0]?.id || '';
    activeToolChip = '';
  }

  skillsGrid.replaceChildren(
    ...list.map((s) => {
      const selected = s.id === activeSkillId;
      const card = document.createElement('article');
      card.className = selected ? 'skill-card glass-surface is-selected' : 'skill-card glass-surface';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', String(selected));

      const chips = s.tools
        .map((t) => `<button type="button" class="skill-chip${selected && activeToolChip === t ? ' is-active' : ''}" data-tool="${t}">${t}</button>`)
        .join('');

      card.innerHTML = `
        <div class="skill-card-head">
          <div class="skill-card-title">
            <span class="skill-icon-box" style="background:${s.bg}" aria-hidden="true">${SVG_LOGOS[s.logoKey] || ''}</span>
            <div>
              <span class="work-info-tag">${s.catLabel}</span>
              <h3>${s.title}</h3>
            </div>
          </div>
          <span class="skill-metric-pill">${s.metric}</span>
        </div>
        <p class="skill-summary">${s.summary}</p>
        <div class="skill-chips">${chips}</div>
        <div class="skill-proof-inline">${s.proof}</div>
      `;

      card.addEventListener('click', (e) => {
        const chip = e.target.closest('.skill-chip');
        activeSkillId = s.id;
        activeToolChip = chip ? chip.dataset.tool : '';
        renderSkills(activeSkillCat);
      });
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
          e.preventDefault();
          activeSkillId = s.id;
          activeToolChip = '';
          renderSkills(activeSkillCat);
        }
      });
      return card;
    })
  );
  updateSkillSpotlight();
}

skillFilterBtns.forEach((b) => b.addEventListener('click', () => renderSkills(b.dataset.skillCat)));
renderSkills('all');

// Video Modal
const dialog = document.getElementById('video-dialog');
const dVideo = document.getElementById('dialog-video');
const dTitle = document.getElementById('dialog-title');
const dBrand = document.getElementById('dialog-brand');
const dClose = document.getElementById('dialog-close');

function loadModal(idx) {
  const v = VIDEOS[idx];
  if (!v) return;
  dialogIdx = idx;
  dialog.classList.toggle('is-portrait', v.orientation === 'vertical');
  dTitle.textContent = v.title;
  dBrand.textContent = `${v.brand} · ${v.duration}`;
  dVideo.pause();
  dVideo.poster = encodePath(v.poster);
  dVideo.src = encodePath(`assets/videos/${v.file}`);
  dVideo.load();
}

function openModal(idx) {
  loadModal(idx);
  dialog.showModal();
  dClose.focus();
  dVideo.play().catch(() => {});
}

function stepModal(delta) {
  const list = currentPlaylist.length ? currentPlaylist : VIDEOS.map((v, idx) => ({ ...v, idx }));
  const pos = list.findIndex((x) => x.idx === dialogIdx);
  const next = pos === -1 ? 0 : (pos + delta + list.length) % list.length;
  loadModal(list[next].idx);
  dVideo.play().catch(() => {});
}

dClose.addEventListener('click', () => dialog.close());
document.getElementById('dialog-prev').addEventListener('click', () => stepModal(-1));
document.getElementById('dialog-next').addEventListener('click', () => stepModal(1));
dialog.addEventListener('close', () => { dVideo.pause(); dVideo.removeAttribute('src'); dVideo.load(); });
dialog.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { e.preventDefault(); stepModal(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); stepModal(1); }
});

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let downOut = false;
  dialog.addEventListener('pointerdown', (e) => { downOut = outside(e); });
  dialog.addEventListener('pointerup', (e) => { if (downOut && outside(e)) dialog.close(); });
}

const copyShareBtn = document.getElementById('copy-share-link');
copyShareBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    copyShareBtn.textContent = 'Copied!';
    setTimeout(() => { copyShareBtn.textContent = 'Copy Share Link'; }, 2000);
  } catch {}
});

const chatCopy = document.getElementById('chat-copy-email');
chatCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('alimsaiyed43@gmail.com');
    chatCopy.textContent = 'Copied alimsaiyed43@gmail.com!';
    setTimeout(() => { chatCopy.textContent = 'Copy email address'; }, 2200);
  } catch {}
});

// Init route & ?theme=
const params = new URLSearchParams(window.location.search);
const initTheme = params.get('theme');
const hashRoute = window.location.hash.replace('#', '');
renderWorks(initTheme || 'all', false);

if (initTheme) goRoute('works', false);
else if (views[hashRoute]) goRoute(hashRoute, false);
else goRoute('about', false);
