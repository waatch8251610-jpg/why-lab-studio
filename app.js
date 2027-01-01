/* ==========================================================================
   왜 그럴까 연구소 · 쇼츠 스튜디오 — app.js
   Static single-page studio hub. All content comes from data.json.
   ========================================================================== */
(() => {
  'use strict';

  const TABS = ['overview', 'episodes', 'playbook', 'meeting', 'muse'];
  const FILTERS = [
    { key: 'all', label: '전체' },
    { key: 'published', label: '게시 완료' },
    { key: 'upcoming', label: '패키지 완성·대기' },
    { key: 'reserve', label: '예비 후보' },
  ];

  const state = {
    data: null,
    filter: 'all',
    images: new Map(),
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s = '') =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NUM_CIRCLE = ['①', '②', '③', '④', '⑤', '⑥'];

  /* ------------------------------------------------------------------ tabs */

  function bindTabs() {
    const tabs = $$('.tab');
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activateTab(tab.dataset.tab, { scroll: true }));
      tab.addEventListener('keydown', (e) => {
        let idx = null;
        if (e.key === 'ArrowRight') idx = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') idx = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') idx = 0;
        else if (e.key === 'End') idx = tabs.length - 1;
        if (idx !== null) {
          e.preventDefault();
          tabs[idx].focus();
          activateTab(tabs[idx].dataset.tab, { scroll: false });
        }
      });
    });
  }

  function activateTab(name, opts = {}) {
    if (!TABS.includes(name)) name = 'overview';
    $$('.tab').forEach((t) => {
      const on = t.dataset.tab === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    $$('.panel').forEach((p) => {
      const on = p.dataset.panel === name;
      p.classList.toggle('is-active', on);
      p.hidden = !on;
    });
    if (history.replaceState) history.replaceState(null, '', '#' + name);
    else location.hash = name;

    if (opts.scroll) {
      const bar = $('.tabs-bar');
      const barBottom = bar ? bar.getBoundingClientRect().bottom : 70;
      const panel = $('#panel-' + name);
      if (panel) {
        const y = panel.getBoundingClientRect().top + window.scrollY - (barBottom + 16);
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      }
    }
  }

  function applyHash() {
    const h = location.hash.replace(/^#/, '');
    if (TABS.includes(h)) activateTab(h, { scroll: false });
  }

  /* ---------------------------------------------------------------- meta */

  function renderMeta() {
    const m = state.data.meta;
    document.title = m.title;
    $('#tagline').textContent = m.tagline;
    $('#channel-link').href = m.channelUrl;
    $('#channel-handle').textContent = m.handle;
    const tiktokLink = $('#tiktok-link');
    if (tiktokLink && m.tiktokUrl) tiktokLink.href = m.tiktokUrl;
    $('#updated').textContent = m.updated;
    $('#data-note').textContent = m.dataNote;
  }

  /* ------------------------------------------------------------- overview */

  function renderOverview() {
    const d = state.data;

    $('#kpi-grid').innerHTML = d.kpis
      .map(
        (k) => `
      <article class="kpi accent-${esc(k.accent)}">
        <div class="kpi-label"><span class="kpi-dot" aria-hidden="true"></span>${esc(k.label)}</div>
        <div class="kpi-value">${esc(k.value)}${k.unit ? `<span class="kpi-unit">${esc(k.unit)}</span>` : ''}</div>
        <p class="kpi-note">${esc(k.note)}</p>
      </article>`
      )
      .join('');

    $('#milestones').innerHTML = d.milestones
      .map(
        (m) => `
      <li class="tone-${esc(m.tone)}">
        <div class="timeline-top">
          <span class="date-chip">${esc(m.date)}</span>
          <span class="status-dot">${esc(m.status)}</span>
        </div>
        <div class="timeline-title">${esc(m.title)}</div>
        <p class="timeline-desc">${esc(m.desc)}</p>
      </li>`
      )
      .join('');

    $('#quicklinks').innerHTML = d.quickLinks
      .map(
        (q) => `
      <li><a href="${esc(q.url)}" target="_blank" rel="noopener">
        <span><span class="ql-name">${esc(q.name)}</span><span class="ql-desc"> · ${esc(q.desc)}</span></span>
        <span class="ql-arrow" aria-hidden="true">↗</span>
      </a></li>`
      )
      .join('');

    $('#perf-grid').innerHTML = d.performance
      .map((p) => {
        const cls = p.retentionNum >= 65 ? 'ret-high' : p.retentionNum >= 45 ? 'ret-mid' : 'ret-low';
        const width = Math.max(0, Math.min(100, p.retentionNum));
        const [avgMain, avgSub] = String(p.avgView).split('/').map((s) => s.trim());
        return `
        <article class="perf-card${p.highlight ? ' highlight' : ''}">
          <div class="perf-head">
            <span class="num-badge">${esc(p.number)}</span>
            <span class="perf-meta">${esc(p.date)} · ${esc(p.length)}</span>
          </div>
          <div>
            <h4 class="perf-title">${esc(p.title)}</h4>
            <p class="perf-topic">${esc(p.topic)}</p>
          </div>
          <div class="perf-big-row">
            <div class="perf-big-box">
              <div class="perf-big-label">계속 시청률</div>
              <div class="perf-big ${cls}">${esc(p.retention)}</div>
              <div class="bar" role="img" aria-label="계속 시청률 ${esc(p.retention)}"><span style="width:${width}%"></span></div>
            </div>
            <div class="perf-big-box">
              <div class="perf-big-label">평균 시청</div>
              <div class="perf-big">${esc(avgMain || '')}</div>
              <div class="perf-big-sub">${esc(avgSub || '')}</div>
            </div>
          </div>
          <dl class="perf-rows">
            <div class="perf-row"><dt>조회</dt><dd>${esc(p.views)} <span class="muted">(${esc(p.viewsExact)})</span></dd></div>
            <div class="perf-row"><dt>좋아요 · 댓글</dt><dd>${esc(p.likes)} · ${esc(p.comments)}</dd></div>
            <div class="perf-row"><dt>게시 · 길이</dt><dd>${esc(p.date)} · ${esc(p.length)}</dd></div>
          </dl>
          <div class="perf-foot">
            ${
              p.url
                ? `<a class="text-link" href="${esc(p.url)}" target="_blank" rel="noopener">▶ 영상 보기</a>`
                : '<span class="muted" style="font-size:11.5px">YouTube Studio 기준</span>'
            }
            <button class="text-link" type="button" data-goto="episodes" data-ep="${esc(p.id)}">에피소드 카드 →</button>
          </div>
        </article>`;
      })
      .join('');

    $('#perf-table-note').textContent =
      "표본은 공개 영상 3편·게시 48시간 이내입니다. '대박 확정'이나 '알고리즘 차단'으로 단정하지 않고, 12/27 초 단위 유지율 곡선을 다음 판단 근거로 씁니다. 계속 시청률 70~79%·평균 80~90%·좋아요 3~5% 양호 구간은 비공식 커뮤니티 참고 범위입니다.";
  }

  /* ------------------------------------------------------------ episodes */

  function epStatsChips(st) {
    if (!st) return '';
    return `<div class="ep-stats-chips">
      <span class="stat-chip">조회 <b>${esc(st.views)}</b></span>
      <span class="stat-chip">계속 시청률 <b>${esc(st.retention)}</b></span>
      <span class="stat-chip">평균 시청 <b>${esc(st.avgView)}</b></span>
      <span class="stat-chip">좋아요 <b>${esc(st.likes)}</b></span>
      <span class="stat-chip">댓글 <b>${esc(st.comments)}</b></span>
    </div>`;
  }

  function galleryHtml(ep) {
    const shots = ep.images
      .map(
        (im) => `
      <button class="shot" type="button" data-shot="${esc(im.key)}" aria-label="${esc(im.title)} 크게 보기">
        <picture>
          <source srcset="${esc(im.webp)}" type="image/webp">
          <img src="${esc(im.jpg)}" alt="${esc(im.alt)}" width="756" height="1344" loading="lazy" decoding="async">
        </picture>
        <span class="shot-zoom" aria-hidden="true">⤢</span>
        <span class="shot-cap">
          <span class="shot-label">${esc(im.label)}</span>
          <span class="shot-title">${esc(im.title)}</span>
        </span>
      </button>`
      )
      .join('');

    const download = ep.images
      .map(
        (im, i) => `
      <span class="dl-item">
        <span class="dl-title">${NUM_CIRCLE[i] || i + 1 + '.'} ${esc(im.title)}</span>
        <a class="dl-chip" href="${esc(im.jpg)}" download="${esc(im.key)}.jpg">↓ JPG</a>
        <a class="dl-chip" href="${esc(im.webp)}" download="${esc(im.key)}.webp">↓ WebP</a>
      </span>`
      )
      .join('');

    return `
    <div class="gallery-wrap">
      <div class="gallery-head">
        <h4>9:16 실사 베이스 이미지 4장</h4>
        <span>탭하면 크게 보기 · 756×1344 · WebP / JPG</span>
      </div>
      <div class="gallery">${shots}</div>
      <div class="dl-row">${download}</div>
    </div>`;
  }

  function hyperframesHtml(hf) {
    return `
    <div class="hf-box">
      <div class="gallery-head">
        <h4>${esc(hf.title || 'HyperFrames 도식 컷')}</h4>
        <span>1080×1920 · 30fps · 5.0초 · 무음 · MP4</span>
      </div>
      <div class="hf-body">
        <a class="hf-poster" href="${esc(hf.mp4)}" target="_blank" rel="noopener" aria-label="${esc(hf.title || '도식 MP4')} 열기">
          <picture>
            <source srcset="${esc(hf.poster)}" type="image/webp">
            <img src="${esc(hf.posterJpg || hf.poster)}" alt="${esc(hf.title || 'HyperFrames 도식')} 대표 프레임" width="1080" height="1920" loading="lazy" decoding="async">
          </picture>
        </a>
        <div class="hf-info">
          <p>${esc(hf.note || '')}</p>
          <div class="actions">
            <a class="btn btn-primary" href="${esc(hf.mp4)}" target="_blank" rel="noopener">▶ 도식 MP4 열기</a>
            <a class="btn" href="${esc(hf.mp4)}" download>↓ MP4 다운로드</a>
            ${hf.usage ? `<a class="btn" href="${esc(hf.usage)}" target="_blank" rel="noopener">↗ 사용 안내</a>` : ''}
          </div>
        </div>
      </div>
    </div>`;
  }

  function epCard(ep) {
    const done = ep.status === '게시 완료';
    const statusClass = done ? 'done' : 'upcoming';
    const alt =
      ep.altTitles && ep.altTitles.length
        ? `<p class="ep-alt"><b>대안 제목</b> · ${ep.altTitles.map(esc).join(' · ')}</p>`
        : '';

    const facts =
      ep.facts && ep.facts.length
        ? `<div class="ep-section-label">확정 수치 · 사실</div>
           <ul class="facts${ep.facts.length <= 2 ? ' single' : ''}">${ep.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`
        : '';

    const cuts = ep.cuts ? `<div class="cuts-box"><b>45초 컷 구성</b> · ${esc(ep.cuts)}</div>` : '';
    const caution = ep.caution ? `<div class="caution"><b>주의</b> · ${esc(ep.caution)}</div>` : '';
    const comment = ep.comment ? `<div class="comment-box"><b>고정 댓글</b> · ${esc(ep.comment)}</div>` : '';

    const infos = [];
    if (ep.vote) infos.push(['검증', ep.vote]);
    if (ep.budget) infos.push(['Kling 예산', ep.budget]);
    if (ep.benchmark) infos.push(['벤치마크', ep.benchmark]);
    if (ep.sources) infos.push(['출처', ep.sources]);
    if (ep.plan) infos.push(['일정', ep.plan]);
    const infoGrid = infos.length
      ? `<div class="ep-info-grid">${infos
          .map(([k, v]) => `<div class="info-item"><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`)
          .join('')}</div>`
      : '';

    const diagnosis = ep.diagnosis ? `<p class="ep-diagnosis"><b>진단</b> · ${esc(ep.diagnosis)}</p>` : '';

    const actions = [];
    if (ep.musePrompt) {
      actions.push(`<button class="btn btn-primary" type="button" data-copy="prompt:${esc(ep.id)}">📋 뮤즈 프롬프트 복사</button>`);
      actions.push(`<a class="btn" href="${esc(ep.promptTxt)}" target="_blank" rel="noopener">↗ TXT 열기</a>`);
      actions.push(`<a class="btn" href="${esc(ep.promptTxt)}" download>↓ TXT 다운로드</a>`);
      actions.push(`<a class="btn" href="${esc(ep.promptMd)}" target="_blank" rel="noopener">↗ MD 패키지</a>`);
    }
    if (ep.url) actions.push(`<a class="btn" href="${esc(ep.url)}" target="_blank" rel="noopener">▶ 유튜브 영상</a>`);
    const actionsHtml = actions.length ? `<div class="actions">${actions.join('')}</div>` : '';

    const promptDetails = ep.musePrompt
      ? `
      <details class="prompt-details">
        <summary>뮤즈 프롬프트 전문 보기 <span class="muted" style="font-weight:600;font-size:11px">${ep.musePrompt.length.toLocaleString()}자</span></summary>
        <div class="prompt-toolbar">
          <button class="btn btn-sm btn-primary" type="button" data-copy="prompt:${esc(ep.id)}">📋 전체 복사</button>
          <a class="btn btn-sm" href="${esc(ep.promptTxt)}" download>↓ TXT 다운로드</a>
          <a class="btn btn-sm" href="${esc(ep.promptMd)}" target="_blank" rel="noopener">↗ MD 패키지</a>
        </div>
        <pre class="prompt-pre" tabindex="0">${esc(ep.musePrompt)}</pre>
      </details>`
      : '';

    const gallery = ep.images && ep.images.length ? galleryHtml(ep) : '';
    const hf = ep.hyperframes ? hyperframesHtml(ep.hyperframes) : '';
    const lenLabel = /설계/.test(ep.length) ? ep.length : `길이 ${ep.length}`;

    return `
    <article class="ep-card${done ? '' : ' is-upcoming'}" id="ep-${esc(ep.id)}" data-status="${esc(ep.status)}">
      <div class="ep-top">
        <span class="num-badge">${esc(ep.number)}</span>
        <span class="status-pill ${statusClass}">${esc(ep.status)}</span>
        <span class="spacer"></span>
        <span class="ep-meta">${esc(ep.date)} · ${esc(lenLabel)}</span>
      </div>
      <h3 class="ep-title">${esc(ep.title)}</h3>
      ${alt}
      ${epStatsChips(ep.stats)}
      <p class="ep-summary">${esc(ep.summary)}</p>
      ${ep.hook ? `<blockquote class="hook"><span class="hook-label">0~3초 훅</span>${esc(ep.hook)}</blockquote>` : ''}
      ${facts}
      ${cuts}
      ${caution}
      ${comment}
      ${infoGrid}
      ${diagnosis}
      ${gallery}
      ${hf}
      ${actionsHtml}
      ${promptDetails}
    </article>`;
  }

  function resCard(r) {
    const catCls = r.category === '대형 토목' ? 'civil' : 'verified';
    return `
    <article class="res-card" data-cat="${esc(r.category)}">
      <div class="res-top">
        <span class="status-pill reserve">예비 후보</span>
        <span class="res-cat ${catCls}">${esc(r.category)}</span>
      </div>
      <h4 class="res-title">${esc(r.title)}</h4>
      <p class="res-line"><b>훅</b> · ${esc(r.hook)}</p>
      <p class="res-line"><b>원리</b> · ${esc(r.principle)}</p>
      <p class="res-line"><b>실사 강점</b> · ${esc(r.strength)}</p>
      <p class="res-source">출처 · ${esc(r.source)}</p>
    </article>`;
  }

  function filterCounts() {
    const eps = state.data.episodes;
    const res = state.data.reserves;
    return {
      all: eps.length + res.length,
      published: eps.filter((e) => e.status === '게시 완료').length,
      upcoming: eps.filter((e) => e.status === '확정 대기' || e.status === '패키지 완성').length,
      reserve: res.length,
    };
  }

  function renderFilters() {
    const counts = filterCounts();
    $('#filters').innerHTML = FILTERS.map(
      (f) => `
      <button class="filter-btn${state.filter === f.key ? ' is-active' : ''}" type="button" data-filter="${f.key}" aria-pressed="${state.filter === f.key}">
        ${esc(f.label)} <span class="count">${counts[f.key]}</span>
      </button>`
    ).join('');
  }

  function applyFilter(key) {
    if (!FILTERS.some((f) => f.key === key)) key = 'all';
    state.filter = key;
    $$('#filters .filter-btn').forEach((b) => {
      const on = b.dataset.filter === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    $$('#ep-list .ep-card').forEach((card) => {
      const st = card.dataset.status;
      let show = false;
      if (key === 'all') show = true;
      else if (key === 'published') show = st === '게시 완료';
      else if (key === 'upcoming') show = st === '확정 대기' || st === '패키지 완성';
      card.hidden = !show;
    });

    const showEp = key !== 'reserve';
    $('#ep-group-head').classList.toggle('is-hidden', !showEp);
    $('#ep-list').hidden = !showEp;
    $('#res-group-head').classList.toggle('is-hidden', !(key === 'all' || key === 'reserve'));
    $('#res-grid').hidden = !(key === 'all' || key === 'reserve');

    const notes = {
      all: '게시 완료 3편 + 패키지 완성 3편(4·5·6부 = 도로의 비밀 1·2·3부)',
      published: '게시 완료 3편 — 1부 TBM · 2부 보령 해저터널 · 3부 거가대교 침매터널',
      upcoming: '패키지 완성 3편 — 도로의 비밀 1부(4부) · 2부(5부, 1/1 공개 권장) · 3부(6부, 1/3 공개 권장 · 시리즈 완결)',
      reserve: '',
    };
    $('#ep-group-note').textContent = notes[key] || '';
  }

  function renderEpisodes() {
    const d = state.data;
    d.episodes.forEach((ep) => (ep.images || []).forEach((im) => state.images.set(im.key, im)));
    (d.muse?.images || []).forEach((im) => state.images.set(im.key, im));

    $('#ep-list').innerHTML = d.episodes.map(epCard).join('');
    $('#res-grid').innerHTML = d.reserves.map(resCard).join('');
    renderFilters();
    applyFilter(state.filter);
  }

  /* ------------------------------------------------------------- playbook */

  function renderPlaybook() {
    const p = state.data.playbook;

    $('#rules-grid').innerHTML = p.rules
      .map(
        (r) => `
      <article class="rule">
        <span class="rule-tag">${esc(r.tag)}</span>
        <h4 class="rule-title">${esc(r.title)}</h4>
        <p class="rule-detail">${esc(r.detail)}</p>
      </article>`
      )
      .join('');

    $('#kpi-tbody').innerHTML = p.kpi
      .map(
        (k) =>
          `<tr><td>${esc(k.metric)}</td><td>${esc(k.now)}</td><td>${esc(k.first)}</td><td>${esc(k.final)}</td></tr>`
      )
      .join('');

    $('#formula-list').innerHTML = p.titleFormulas
      .map(
        (f) =>
          `<li><div class="formula-name">${esc(f.formula)}</div><p class="formula-desc">${esc(f.desc)}</p></li>`
      )
      .join('');
    $('#ref-boards-note').textContent = p.referenceBoards;

    $('#kling-modes').innerHTML = p.klingModes
      .map(
        (m) =>
          `<tr><td>${esc(m.mode)}</td><td class="credits">${esc(m.credits)}</td><td>${esc(m.use)}</td></tr>`
      )
      .join('');

    $('#kling-budget').innerHTML = p.klingBudget
      .map(
        (b) => `
      <li>
        <div class="budget-item"><b>${esc(b.item)}</b><span>${esc(b.calc)}</span></div>
        <span class="budget-cr">${esc(b.credits)}</span>
      </li>`
      )
      .join('');
    $('#kling-account').textContent = p.klingAccount;

    $('#ab-title').textContent = p.abTest.title;
    $('#ab-steps').innerHTML = p.abTest.steps.map((s) => `<li>${esc(s)}</li>`).join('');
  }

  /* -------------------------------------------------------------- meeting */

  function renderMeeting() {
    const m = state.data.meeting;
    $('#roster').innerHTML = m.roster.map((n) => `<li>${esc(n)}</li>`).join('');
    $('#roster-note').textContent = m.rosterNote;

    $('#round-list').innerHTML = m.rounds
      .map(
        (r) => `
      <article class="round-card">
        <div class="round-head">
          <span class="q-badge">${esc(r.id)}</span>
          <h3 class="round-title">${esc(r.title)}</h3>
          <span class="round-date">${esc(r.date)}</span>
        </div>
        <p class="round-result">${esc(r.result)}</p>
        <div class="round-cols">
          <div class="round-col agree">
            <h4>합의 · 채택</h4>
            <ul>${r.consensus.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
          </div>
          <div class="round-col caught">
            <h4>걸러낸 오답 · 환각</h4>
            <ul>${r.caught.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  /* ----------------------------------------------------------------- muse */

  function museImagesHtml() {
    return state.data.muse.images
      .map(
        (im) => `
      <div class="muse-img-card">
        <button class="shot" type="button" data-shot="${esc(im.key)}" aria-label="${esc(im.title)} 크게 보기">
          <picture>
            <source srcset="${esc(im.webp)}" type="image/webp">
            <img src="${esc(im.jpg)}" alt="${esc(im.alt)}" width="756" height="1344" loading="lazy" decoding="async">
          </picture>
          <span class="shot-cap">
            <span class="shot-label">${esc(im.label)}</span>
            <span class="shot-title">${esc(im.title)}</span>
          </span>
        </button>
        <div class="muse-img-links">
          <a href="${esc(im.webp)}" download="${esc(im.key)}.webp">↓ WebP</a>
          <a href="${esc(im.jpg)}" download="${esc(im.key)}.jpg">↓ JPG</a>
        </div>
      </div>`
      )
      .join('');
  }

  function renderMuse() {
    const m = state.data.muse;
    const base = state.data.meta.baseUrl;
    $('#muse-intro').textContent = m.intro;
    $('#muse-steps').innerHTML = m.steps.map((s) => `<li>${esc(s)}</li>`).join('');

    $('#muse-files').innerHTML = m.files
      .map((f) => {
        const url = base + f.path;
        return `
        <li class="file-row">
          <div class="file-info">
            <div class="file-label">${esc(f.label)}</div>
            <div class="file-note">${esc(f.note)}</div>
            <code class="file-path">${esc(url)}</code>
          </div>
          <div class="file-btns">
            <a class="btn btn-sm" href="${esc(url)}" target="_blank" rel="noopener">↗ 열기</a>
            <button class="btn btn-sm" type="button" data-copy-url="${esc(url)}">📋 주소 복사</button>
          </div>
        </li>`;
      })
      .join('');

    $('#muse-images').innerHTML = museImagesHtml();
    $('#muse-snippet').textContent = m.snippet;
  }

  /* ------------------------------------------------------------- clipboard */

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      /* fall through to legacy path */
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.left = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2200);
  }

  function flashButton(btn, ok, okText, failText) {
    const orig = btn.dataset.origHtml || btn.innerHTML;
    btn.dataset.origHtml = orig;
    btn.classList.toggle('is-copied', ok);
    btn.textContent = ok ? okText : failText;
    clearTimeout(btn._flashTimer);
    btn._flashTimer = setTimeout(() => {
      btn.innerHTML = orig;
      btn.classList.remove('is-copied');
    }, 1800);
  }

  /* -------------------------------------------------------------- lightbox */

  let lastFocus = null;

  function openLightbox(key, trigger) {
    const im = state.images.get(key);
    if (!im) return;
    lastFocus = trigger || document.activeElement;
    $('#lightbox-webp').srcset = im.webp;
    $('#lightbox-img').src = im.jpg;
    $('#lightbox-img').alt = im.alt || im.title;
    $('#lightbox-title').textContent = im.title;
    $('#lightbox-label').textContent = `${im.label} · ${im.alt || ''}`;
    const jpg = $('#lightbox-jpg');
    const webp = $('#lightbox-webp-link');
    jpg.href = im.jpg;
    jpg.download = im.key + '.jpg';
    webp.href = im.webp;
    webp.download = im.key + '.webp';
    $('#lightbox').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#lightbox-close').focus();
  }

  function closeLightbox() {
    const lb = $('#lightbox');
    if (lb.hidden) return;
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    lastFocus = null;
  }

  /* ----------------------------------------------------------------- events */

  function bindGlobalEvents() {
    document.addEventListener('click', async (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      const copyPromptBtn = target.closest('[data-copy]');
      if (copyPromptBtn && state.data) {
        const key = copyPromptBtn.dataset.copy || '';
        const [, epId] = key.split(':');
        const ep = state.data.episodes.find((x) => x.id === epId);
        if (!ep || !ep.musePrompt) return;
        const ok = await copyText(ep.musePrompt);
        flashButton(copyPromptBtn, ok, '복사됨 ✓', '복사 실패');
        toast(ok ? `${ep.number} 뮤즈 프롬프트를 복사했습니다` : '복사에 실패했습니다 — 프롬프트를 열어 직접 선택하세요');
        return;
      }

      const copyUrlBtn = target.closest('[data-copy-url]');
      if (copyUrlBtn) {
        const ok = await copyText(copyUrlBtn.dataset.copyUrl || '');
        flashButton(copyUrlBtn, ok, '복사됨 ✓', '복사 실패');
        toast(ok ? '주소를 복사했습니다' : '주소 복사에 실패했습니다');
        return;
      }

      const shotBtn = target.closest('[data-shot]');
      if (shotBtn) {
        openLightbox(shotBtn.dataset.shot, shotBtn);
        return;
      }

      const filterBtn = target.closest('[data-filter]');
      if (filterBtn) {
        applyFilter(filterBtn.dataset.filter);
        return;
      }

      const gotoBtn = target.closest('[data-goto]');
      if (gotoBtn) {
        const tab = gotoBtn.dataset.goto;
        if (tab === 'episodes') applyFilter('all');
        activateTab(tab, { scroll: true });
        const epId = gotoBtn.dataset.ep;
        if (epId) {
          setTimeout(() => {
            const card = document.getElementById('ep-' + epId);
            if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 140);
        }
        return;
      }

      if (target.id === 'lightbox') closeLightbox();
    });

    $('#lightbox-close').addEventListener('click', closeLightbox);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('#lightbox').hidden) closeLightbox();
    });
  }

  /* ------------------------------------------------------------------- init */

  async function init() {
    bindTabs();
    bindGlobalEvents();
    window.addEventListener('hashchange', applyHash);

    try {
      const res = await fetch('data.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      state.data = await res.json();
    } catch (err) {
      console.error('data.json load failed:', err);
      const el = $('#load-error');
      if (el) el.hidden = false;
      return;
    }

    renderMeta();
    renderOverview();
    renderEpisodes();
    renderPlaybook();
    renderMeeting();
    renderMuse();
    applyHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
