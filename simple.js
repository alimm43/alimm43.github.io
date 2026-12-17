const {
  VIDEOS,
  AD_CARDS: AD_RESULTS,
  SITE_CARDS: SITES,
  AI_CARDS: AI_TOOLS,
  CAREER,
  SKILLS_SUMMARY,
  SVG_LOGOS,
  DOCK_SKILLS: TOOL_LOGOS,
  FULL_SKILLS,
} = window.PORTFOLIO_DATA;

const encodePath = (p) => encodeURI(p);
const wideGrid = document.getElementById('wide-grid');
const reelGrid = document.getElementById('reel-grid');
const filterBtns = Array.from(document.querySelectorAll('#video-filters .tab-pill'));

let activeTheme = 'all';
let playlist = [];
let dialogIndex = 0;

function createVideoCard(v, idx) {
  const card = document.createElement('article');
  card.className = 'vid-card';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = v.orientation === 'widescreen' ? 'vid-thumb vid-thumb-wide' : 'vid-thumb vid-thumb-reel';
  btn.setAttribute('aria-label', `Play ${v.title}`);
  btn.addEventListener('click', () => openModal(idx));

  const img = document.createElement('img');
  img.src = encodePath(v.poster);
  img.alt = `${v.title} (${v.brand})`;
  img.width = v.width;
  img.height = v.height;
  img.loading = 'lazy';

  const play = document.createElement('span');
  play.className = 'vid-play';
  play.setAttribute('aria-hidden', 'true');
  play.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg><span>Play</span>';

  const dur = document.createElement('span');
  dur.className = 'vid-dur';
  dur.textContent = v.duration;

  btn.append(img, play, dur);

  const info = document.createElement('div');
  info.className = 'vid-info';
  info.innerHTML = `<strong>${v.title}</strong><span>${v.brand}</span>`;

  card.append(btn, info);
  return card;
}

function setTheme(theme, syncUrl = true) {
  const valid = filterBtns.some((b) => b.dataset.filter === theme) ? theme : 'all';
  activeTheme = valid;

  filterBtns.forEach((b) => {
    const on = b.dataset.filter === valid;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });

  playlist = VIDEOS.map((v, idx) => ({ ...v, idx })).filter((v) => valid === 'all' || v.theme === valid);
  const wides = playlist.filter((v) => v.orientation === 'widescreen');
  const reels = playlist.filter((v) => v.orientation === 'vertical');

  wideGrid.replaceChildren(...wides.map((v) => createVideoCard(v, v.idx)));
  reelGrid.replaceChildren(...reels.map((v) => createVideoCard(v, v.idx)));
  wideGrid.classList.toggle('is-hidden', wides.length === 0);
  reelGrid.classList.toggle('is-hidden', reels.length === 0);

  if (syncUrl && window.history?.replaceState) {
    const url = new URL(window.location.href);
    if (valid === 'all') url.searchParams.delete('theme');
    else url.searchParams.set('theme', valid);
    window.history.replaceState(null, '', url.toString());
  }
}

filterBtns.forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.filter, true)));

// Render Ad Results
document.getElementById('results-grid').replaceChildren(
  ...AD_RESULTS.map((r) => {
    const card = document.createElement('article');
    card.className = 'result-card';
    card.innerHTML = `
      <div class="result-top">
        <div>
          <h3>${r.title}</h3>
          <p class="result-brand">${r.brand}</p>
        </div>
        <span class="${r.live ? 'badge-live' : 'badge-muted'}">${r.live ? 'Live' : 'Account'}</span>
      </div>
      <div class="result-big">${r.metric}</div>
      <div class="result-list">${r.details.map((d) => `<span>${d}</span>`).join('')}</div>
    `;
    return card;
  })
);

// Render Crisp SVG Logo Dock
const logoDock = document.getElementById('logo-dock');
const dockDetail = document.getElementById('dock-detail');
logoDock.replaceChildren(
  ...TOOL_LOGOS.map((tool) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dock-btn';
    b.style.background = tool.bg;
    b.setAttribute('aria-label', tool.name);
    b.innerHTML = tool.svg;
    b.addEventListener('pointerenter', () => { dockDetail.textContent = tool.name; });
    b.addEventListener('focus', () => { dockDetail.textContent = tool.name; });
    b.addEventListener('click', () => { dockDetail.textContent = tool.name; });
    return b;
  })
);

// Render Work Experience & Education (Always visible for recruiters)
const careerGrid = document.getElementById('career-grid');
const jobCol = document.createElement('div');
jobCol.className = 'career-list';
CAREER.forEach((j) => {
  const c = document.createElement('article');
  c.className = 'career-card';
  c.innerHTML = `
    <div class="career-card-top">
      <h3>${j.role}</h3>
      <span class="career-time">${j.time}</span>
    </div>
    <div class="career-company">${j.company}</div>
    <p>${j.desc}</p>
  `;
  jobCol.append(c);
});
const eduCol = document.createElement('div');
eduCol.className = 'career-list';
SKILLS_SUMMARY.forEach((s) => {
  const c = document.createElement('article');
  c.className = 'career-card';
  c.innerHTML = `<h3>${s.title}</h3>${s.items.map((x) => `<p>• ${x}</p>`).join('')}`;
  eduCol.append(c);
});
careerGrid.replaceChildren(jobCol, eduCol);

// Render Websites & Custom AI Tools side-by-side
function buildListPanel(heading, items) {
  const panel = document.createElement('article');
  panel.className = 'list-panel';
  panel.innerHTML = `<h3>${heading}</h3>`;
  const wrap = document.createElement('div');
  wrap.className = 'panel-items';
  items.forEach((item) => {
    const row = document.createElement(item.url ? 'a' : 'div');
    row.className = item.url ? 'panel-row panel-row-link' : 'panel-row';
    if (item.url) {
      row.href = item.url;
      row.target = '_blank';
      row.rel = 'noopener noreferrer';
    }
    row.innerHTML = `
      <div class="panel-row-head">
        <strong>${item.title}</strong>
        ${item.url ? '<span class="panel-visit-pill">Visit ↗</span>' : item.badge ? `<span class="panel-status-pill">${item.badge}</span>` : ''}
      </div>
      <p>${item.desc}</p>
    `;
    wrap.append(row);
  });
  panel.append(wrap);
  return panel;
}

document.getElementById('sites-ai-grid').replaceChildren(
  buildListPanel('Live Websites & E-Commerce Managed', SITES),
  buildListPanel('Custom AI Tools & Automations Built', AI_TOOLS)
);

// Interactive Skills Directory
const sSkillsGrid = document.getElementById('simple-skills-grid');
const sSpotlight = document.getElementById('simple-skill-spotlight');
const sSkillFilterBtns = Array.from(document.querySelectorAll('#simple-skills-filters .tab-pill'));
let sCat = 'all';
let sActiveId = FULL_SKILLS[0]?.id || '';
let sActiveChip = '';

function updateSimpleSpotlight() {
  if (!sSpotlight) return;
  const item = FULL_SKILLS.find((x) => x.id === sActiveId) || FULL_SKILLS[0];
  if (!item) return;
  const chipTxt = sActiveChip ? `Focused capability: <strong>${sActiveChip}</strong> — ` : '';
  sSpotlight.innerHTML = `
    <div class="s-spot-main">
      <span class="s-skill-icon" style="background:${item.bg}" aria-hidden="true">${SVG_LOGOS[item.logoKey] || ''}</span>
      <div>
        <div class="s-spot-kicker">${item.catLabel} · ${item.metric}</div>
        <strong>${item.title}</strong>
        <p>${chipTxt}${item.proof}</p>
      </div>
    </div>
  `;
}

function renderSimpleSkills(cat = 'all') {
  if (!sSkillsGrid) return;
  sCat = cat;
  sSkillFilterBtns.forEach((b) => {
    const on = b.dataset.skillCat === cat;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  const list = cat === 'all' ? FULL_SKILLS : FULL_SKILLS.filter((s) => s.cat === cat);
  if (!list.some((s) => s.id === sActiveId)) {
    sActiveId = list[0]?.id || '';
    sActiveChip = '';
  }

  sSkillsGrid.replaceChildren(
    ...list.map((s) => {
      const selected = s.id === sActiveId;
      const card = document.createElement('article');
      card.className = selected ? 's-skill-card is-selected' : 's-skill-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-pressed', String(selected));
      card.innerHTML = `
        <div class="s-skill-head">
          <div class="s-skill-title">
            <span class="s-skill-icon" style="background:${s.bg}" aria-hidden="true">${SVG_LOGOS[s.logoKey] || ''}</span>
            <div>
              <span class="s-skill-cat">${s.catLabel}</span>
              <h3>${s.title}</h3>
            </div>
          </div>
          <span class="s-skill-metric">${s.metric}</span>
        </div>
        <p class="s-skill-desc">${s.summary}</p>
        <div class="s-skill-chips">
          ${s.tools.map((t) => `<button type="button" class="s-chip${selected && sActiveChip === t ? ' is-active' : ''}" data-tool="${t}">${t}</button>`).join('')}
        </div>
        <p class="s-skill-proof">${s.proof}</p>
      `;
      card.addEventListener('click', (e) => {
        const chip = e.target.closest('.s-chip');
        sActiveId = s.id;
        sActiveChip = chip ? chip.dataset.tool : '';
        renderSimpleSkills(sCat);
      });
      card.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
          e.preventDefault();
          sActiveId = s.id;
          sActiveChip = '';
          renderSimpleSkills(sCat);
        }
      });
      return card;
    })
  );
  updateSimpleSpotlight();
}

sSkillFilterBtns.forEach((b) => b.addEventListener('click', () => renderSimpleSkills(b.dataset.skillCat)));
renderSimpleSkills('all');

// Video Modal Player
const dialog = document.getElementById('video-dialog');
const dVideo = document.getElementById('dialog-video');
const dTitle = document.getElementById('dialog-title');
const dBrand = document.getElementById('dialog-brand');
const dClose = document.getElementById('dialog-close');

function loadModal(idx) {
  const v = VIDEOS[idx];
  if (!v) return;
  dialogIndex = idx;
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
  const list = playlist.length ? playlist : VIDEOS.map((v, idx) => ({ ...v, idx }));
  const pos = list.findIndex((x) => x.idx === dialogIndex);
  const next = pos === -1 ? 0 : (pos + delta + list.length) % list.length;
  loadModal(list[next].idx);
  dVideo.play().catch(() => {});
}

dClose.addEventListener('click', () => dialog.close());
document.getElementById('dialog-prev').addEventListener('click', () => stepModal(-1));
document.getElementById('dialog-next').addEventListener('click', () => stepModal(1));
dialog.addEventListener('close', () => {
  dVideo.pause();
  dVideo.removeAttribute('src');
  dVideo.load();
});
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

// Copy Share Link
const copyBtn = document.getElementById('copy-theme-link');
copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    copyBtn.textContent = activeTheme === 'all' ? 'Link Copied!' : `Copied (${activeTheme})`;
    setTimeout(() => { copyBtn.textContent = 'Copy Share Link'; }, 2200);
  } catch {}
});

// URL param support (?theme=product|festive|launches|display, ?focus=ads|experience|systems|videos)
const params = new URLSearchParams(window.location.search);
const initTheme = params.get('theme') || 'all';
setTheme(initTheme, false);

const focusMap = {
  ads: '#results',
  experience: '#experience',
  career: '#experience',
  sites: '#systems',
  automation: '#systems',
  systems: '#systems',
  skills: '#skills',
  videos: '#videos',
};
const focusKey = params.get('focus') || params.get('tab');
if (focusKey && focusMap[focusKey]) {
  document.querySelector(focusMap[focusKey])?.scrollIntoView({ behavior: 'auto' });
} else if (initTheme !== 'all') {
  document.getElementById('videos')?.scrollIntoView({ behavior: 'auto' });
}
