const PAGE_SIZE = 12;

const state = {
  subject: 'all',
  search: '',
  sort: 'default',
  page: 1,
  view: 'home',
  scientistId: null,
  theoryId: null,
};

function getSubjectName(id) {
  return SUBJECTS.find((s) => s.id === id)?.name ?? id;
}

function getSubjectIcon(id) {
  return SUBJECTS.find((s) => s.id === id)?.icon ?? '◈';
}

function sortTheories(theories) {
  if (state.sort === 'default') return theories;
  const sorted = [...theories];
  sorted.sort((a, b) => (state.sort === 'year-asc' ? a.year - b.year : b.year - a.year));
  return sorted;
}

function filterTheories() {
  const q = state.search.trim().toLowerCase();
  const filtered = THEORIES.filter((t) => {
    const scientist = SCIENTISTS[t.scientistId];
    const matchSubject = state.subject === 'all' || t.subject === state.subject;
    if (!matchSubject) return false;
    if (!q) return true;
    const haystack = [
      t.name,
      t.nameEn,
      t.summary,
      scientist?.name,
      scientist?.nameEn,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
  return sortTheories(filtered);
}

function paginateTheories(theories) {
  const totalPages = Math.max(1, Math.ceil(theories.length / PAGE_SIZE));
  state.page = Math.min(Math.max(1, state.page), totalPages);
  const start = (state.page - 1) * PAGE_SIZE;
  return {
    items: theories.slice(start, start + PAGE_SIZE),
    totalPages,
    page: state.page,
    total: theories.length,
  };
}

function navigate(view, params = {}) {
  state.view = view;
  state.scientistId = params.scientistId ?? null;
  state.theoryId = params.theoryId ?? null;

  const hash =
    view === 'scientist'
      ? `#scientist/${params.scientistId}`
      : view === 'theory'
        ? `#theory/${params.theoryId}`
        : state.subject !== 'all'
          ? `#subject/${state.subject}`
          : '';

  if (location.hash !== hash) history.pushState(null, '', hash || location.pathname);
  render();
}

function parseHash() {
  const hash = location.hash.slice(1);
  if (hash.startsWith('scientist/')) {
    state.view = 'scientist';
    state.scientistId = hash.split('/')[1];
  } else if (hash.startsWith('theory/')) {
    state.view = 'theory';
    state.theoryId = hash.split('/')[1];
  } else if (hash.startsWith('subject/')) {
    state.view = 'home';
    state.subject = hash.split('/')[1];
  } else {
    state.view = 'home';
  }
}

function renderNav() {
  const nav = document.getElementById('nav');
  nav.innerHTML = SUBJECTS.map(
    (s) =>
      `<button class="nav-btn ${state.subject === s.id && state.view === 'home' ? 'active' : ''}" data-subject="${s.id}">${s.icon} ${s.name}</button>`
  ).join('');

  nav.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.subject = btn.dataset.subject;
      state.search = '';
      state.page = 1;
      document.getElementById('search-input').value = '';
      navigate('home');
    });
  });
}

function renderTheoryCard(theory) {
  const scientist = SCIENTISTS[theory.scientistId];
  return `
    <article class="theory-card" data-theory="${theory.id}">
      <span class="card-subject">${getSubjectIcon(theory.subject)} ${getSubjectName(theory.subject)}</span>
      <h3 class="card-title">
        ${theory.name}
        <div class="card-title-en">${theory.nameEn}</div>
      </h3>
      <div class="card-meta">
        <a class="card-scientist" data-scientist="${theory.scientistId}" href="#scientist/${theory.scientistId}">${scientist.name}</a>
        <span class="card-year">${theory.year}</span>
      </div>
      <p class="card-summary">${theory.summary}</p>
    </article>
  `;
}

function renderPagination(paged) {
  if (paged.totalPages <= 1) return '';
  const pages = [];
  for (let i = 1; i <= paged.totalPages; i += 1) {
    pages.push(`<button class="page-btn ${i === paged.page ? 'active' : ''}" data-page="${i}">${i}</button>`);
  }
  return `
    <nav class="pagination" aria-label="分页">
      <button class="page-btn page-nav" data-page="${paged.page - 1}" ${paged.page <= 1 ? 'disabled' : ''}>← 上一页</button>
      <div class="page-numbers">${pages.join('')}</div>
      <button class="page-btn page-nav" data-page="${paged.page + 1}" ${paged.page >= paged.totalPages ? 'disabled' : ''}>下一页 →</button>
    </nav>
    <p class="pagination-info">第 ${paged.page} / ${paged.totalPages} 页，共 ${paged.total} 条</p>
  `;
}

function renderHome() {
  const allTheories = filterTheories();
  const paged = paginateTheories(allTheories);
  const subjectLabel = state.subject === 'all' ? '全部学科' : getSubjectName(state.subject);

  return `
    <section class="hero">
      <h1>探索理论的源头</h1>
      <p>谁、何时、提出了什么理论，解决了什么问题？</p>
    </section>
    <div class="section-header">
      <h2 class="section-title">${state.search ? '搜索结果' : subjectLabel}</h2>
      <div class="section-actions">
        <div class="sort-control" role="group" aria-label="排序方式">
          <button class="sort-btn ${state.sort === 'default' ? 'active' : ''}" data-sort="default">默认</button>
          <button class="sort-btn ${state.sort === 'year-asc' ? 'active' : ''}" data-sort="year-asc">时间 ↑</button>
          <button class="sort-btn ${state.sort === 'year-desc' ? 'active' : ''}" data-sort="year-desc">时间 ↓</button>
        </div>
        <span class="section-count">${paged.total} 条理论</span>
      </div>
    </div>
    ${
      paged.total
        ? `<div class="cards-grid">${paged.items.map(renderTheoryCard).join('')}</div>
           ${renderPagination(paged)}`
        : `<div class="empty-state">
            <div class="empty-state-icon">∅</div>
            <p>未找到匹配的理论或学者</p>
          </div>`
    }
  `;
}

function renderScientistPage() {
  const scientist = SCIENTISTS[state.scientistId];
  if (!scientist) {
    return `<div class="empty-state"><p>未找到该学者</p></div>`;
  }

  const related = sortTheories(THEORIES.filter((t) => t.scientistId === scientist.id));

  return `
    <div class="detail-page">
      <button class="back-btn" id="back-btn">← 返回浏览</button>
      <div class="scientist-header">
        <div class="scientist-info">
          <h1>${scientist.name}</h1>
          <div class="name-en">${scientist.nameEn}</div>
          <div class="scientist-meta">${scientist.birth} — ${scientist.death ?? '今'} · ${scientist.nationality}</div>
          <p class="scientist-bio">${scientist.bio}</p>
        </div>
      </div>
      <section class="detail-section">
        <h2>主要贡献</h2>
        <ul class="contributions-list">
          ${scientist.contributions.map((c) => `<li>${c}</li>`).join('')}
        </ul>
      </section>
      <section class="detail-section">
        <h2>相关理论 (${related.length})</h2>
        <div class="related-theories">
          ${related.map(renderTheoryCard).join('')}
        </div>
      </section>
    </div>
  `;
}

function renderTheoryModal() {
  const theory = THEORIES.find((t) => t.id === state.theoryId);
  if (!theory) return '';

  const scientist = SCIENTISTS[theory.scientistId];

  return `
    <div class="modal-overlay" id="modal-overlay">
      <div class="modal" role="dialog">
        <button class="modal-close" id="modal-close" aria-label="关闭">×</button>
        <span class="modal-subject">${getSubjectIcon(theory.subject)} ${getSubjectName(theory.subject)}</span>
        <h2>${theory.name}</h2>
        <div class="title-en">${theory.nameEn}</div>
        <div class="modal-meta">
          <span>提出者：<a href="#scientist/${scientist.id}" data-scientist="${scientist.id}">${scientist.name}</a></span>
          <span>${theory.year} 年</span>
        </div>
        <div class="modal-section">
          <h3>理论概述</h3>
          <p>${theory.summary}</p>
        </div>
        <div class="modal-section">
          <h3>解决的问题</h3>
          <p>${theory.problem}</p>
        </div>
      </div>
    </div>
  `;
}

function bindCardEvents(container) {
  container.querySelectorAll('.theory-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.card-scientist')) return;
      navigate('theory', { theoryId: card.dataset.theory });
    });
  });

  container.querySelectorAll('.card-scientist, [data-scientist]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      navigate('scientist', { scientistId: link.dataset.scientist });
    });
  });
}

function render() {
  renderNav();

  const main = document.getElementById('main');
  const modalRoot = document.getElementById('modal-root');

  if (state.view === 'scientist') {
    main.innerHTML = renderScientistPage();
    modalRoot.innerHTML = '';
    document.getElementById('back-btn')?.addEventListener('click', () => navigate('home'));
    bindCardEvents(main);
  } else {
    main.innerHTML = renderHome();
    bindCardEvents(main);
    main.querySelectorAll('.sort-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.sort = btn.dataset.sort;
        state.page = 1;
        render();
      });
    });
    main.querySelectorAll('.page-btn:not([disabled])').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.page = Number(btn.dataset.page);
        render();
        main.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    modalRoot.innerHTML = state.view === 'theory' ? renderTheoryModal() : '';

    if (state.view === 'theory') {
      document.getElementById('modal-close')?.addEventListener('click', () => navigate('home'));
      document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
        if (e.target.id === 'modal-overlay') navigate('home');
      });
      modalRoot.querySelector('[data-scientist]')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('scientist', { scientistId: e.target.dataset.scientist });
      });
    }
  }
}

function init() {
  parseHash();

  document.getElementById('search-input').addEventListener('input', (e) => {
    state.search = e.target.value;
    state.page = 1;
    if (state.view !== 'home') navigate('home');
    else render();
  });

  document.querySelector('.logo').addEventListener('click', () => {
    state.subject = 'all';
    state.search = '';
    state.sort = 'default';
    state.page = 1;
    document.getElementById('search-input').value = '';
    navigate('home');
  });

  window.addEventListener('popstate', () => {
    parseHash();
    render();
  });

  window.addEventListener('hashchange', () => {
    parseHash();
    render();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.view === 'theory') navigate('home');
  });

  render();
}

document.addEventListener('DOMContentLoaded', init);
