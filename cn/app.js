(async () => {
  const main = document.getElementById("main");
  const site = document.getElementById("site");
  const data = await fetch("data.json").then(r => r.json());
  const byId = Object.fromEntries(data.dramas.map(d => [d.id, d]));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function card(d) {
    const tags = d.tags.slice(0, 3).map(t => `<span data-tag>${esc(t)}</span>`).join("");
    return `<a class="work-card" data-work-card href="#/drama/${esc(d.id)}">
  <div class="cover-frame">
    <img src="${esc(d.cover)}" alt="${esc(d.title)}" loading="lazy" width="300" height="400">
    <span class="cover-badge">${d.episodes} 集</span>
  </div>
  <strong>${esc(d.title)}</strong>
  <div class="work-card-tags">${tags}</div>
</a>`;
  }
  const grid = ids => `<div class="work-grid">${ids.map(id => byId[id]).filter(Boolean).map(card).join("")}</div>`;

  function rankList(r, thumb) {
    return `<ol class="rank-list">${r.dramas.map((id, i) => { const d = byId[id]; return `<li class="rank-item">
      <span class="rank-num">${i < 9 ? "0" : ""}${i + 1}</span>
      ${thumb ? `<img class="rank-thumb" src="${esc(d.cover)}" alt="" loading="lazy">` : ""}
      <div class="rank-info"><a href="#/drama/${esc(d.id)}">${esc(d.title)}</a></div>
      <span class="rank-meta">${esc(d.category)} · ${d.episodes} 集</span>
    </li>`; }).join("")}</ol>`;
  }

  function topicBlock(t, limit) {
    const ids = limit ? t.dramas.slice(0, limit) : t.dramas;
    return `<article class="topic-block">
    <div class="topic-block-head">
      <div>
        <h3><a href="#/topic/${esc(t.id)}">${esc(t.title)}</a></h3>
        <p>${esc(t.intro)}</p>
      </div>
      <a class="pill" href="#/topic/${esc(t.id)}">进入专题 →</a>
    </div>
    <div class="topic-block-body">${grid(ids)}</div>
  </article>`;
  }

  function heading(title, href, linkText) {
    return `<div class="section-heading"><h2>${esc(title)}</h2>${href ? `<a class="pill" href="${href}">${esc(linkText)} →</a>` : ""}</div>`;
  }

  function home() {
    const h = data.home;
    document.title = "精彩短剧，一站追个够 - 小黄书";
    const posters = h.posters.map(id => byId[id]).map(d => `<a class="hero-poster-card" href="#/drama/${esc(d.id)}">
        <div class="cover-frame">
          <img src="${esc(d.cover)}" alt="${esc(d.title)}" loading="eager" width="300" height="400">
          <span class="cover-badge">${d.episodes} 集</span>
        </div>
        <strong>${esc(d.title)}</strong>
      </a>`).join("");
    const board = data.rankings.find(r => r.id === h.board);
    return `
<section class="hero">
  <div class="container">
    <div class="hero-copy">
      <span class="hero-eyebrow">小黄书</span>
      <h1>精彩短剧，一站追个够</h1>
      <p>汇聚热门都市、古装、甜宠与高能反转精选短剧，提供每日口碑榜单、题材专题、完整剧情看点。</p>
      <div class="hero-cta">
        <a class="pill pill-primary" href="#/library">浏览全部剧库 →</a>
        <a class="pill" href="#/rankings">查看排行榜</a>
      </div>
    </div>
    <div class="hero-posters">${posters}</div>
  </div>
</section>

<section class="weekly-section">
  <div class="container">
    ${heading("本周最热榜单", "#/rankings", "查看全部")}
    <p style="color:var(--muted);margin:-6px 0 16px">${esc(board.title)} · ${esc(board.intro)}</p>
    ${rankList(board, false)}
  </div>
</section>

<section class="home-section">
  <div class="container">
    ${heading("精选好剧", "#/library", "查看全部")}
    ${grid(h.picks)}
  </div>
</section>

<section class="home-topics">
  <div class="container">
    ${heading("选编短剧专题", "#/topics", "全部专题")}
    ${data.topics.map(t => topicBlock(t, 5)).join("")}
  </div>
</section>

<section class="home-section">
  <div class="container">
    ${heading("最新上架", "#/library", "浏览剧库")}
    ${grid(h.latest)}
  </div>
</section>`;
  }

  let libState = { cat: "", q: "" };
  function library() {
    document.title = "剧库 - 小黄书";
    const chips = [`<button type="button" class="chip-btn" data-cat="" aria-pressed="${libState.cat === ""}">全部 ${data.dramas.length}</button>`]
      .concat(data.categories.map(c => `<button type="button" class="chip-btn" data-cat="${esc(c.name)}" aria-pressed="${libState.cat === c.name}">${esc(c.name)} ${c.count}</button>`)).join("");
    return `<div class="container page-shell">
  <div class="page-head">
    <h1>剧库</h1>
    <p>按上架顺序浏览本站收录的全部 ${data.dramas.length} 部短剧，支持按题材分类筛选和搜索。</p>
  </div>
  <div class="search-box"><input id="q" type="search" placeholder="搜索剧名、分类或标签" value="${esc(libState.q)}" aria-label="搜索剧库"></div>
  <div class="filter-bar" id="cats">${chips}</div>
  <p class="result-count" id="count"></p>
  <div id="libgrid"></div>
</div>`;
  }
  function renderLib() {
    const q = libState.q.trim().toLowerCase();
    const list = data.dramas.filter(d => (!libState.cat || d.category === libState.cat) &&
      (!q || [d.title, d.category, ...d.tags].join(" ").toLowerCase().includes(q)));
    document.getElementById("count").textContent = `共 ${list.length} 部`;
    document.getElementById("libgrid").innerHTML = list.length ? grid(list.map(d => d.id)) : `<div class="empty-box">没有找到符合条件的短剧</div>`;
    for (const b of document.querySelectorAll("#cats button")) b.setAttribute("aria-pressed", String(b.dataset.cat === libState.cat));
  }

  function topics() {
    document.title = "专题 - 小黄书";
    return `<div class="container page-shell">
  <div class="page-head">
    <h1>选编短剧专题</h1>
    <p>同一种心情，不同的故事。按题材与氛围浏览主题片单。</p>
  </div>
  ${data.topics.map(t => topicBlock(t, 10)).join("")}
</div>`;
  }

  function topic(id) {
    const t = data.topics.find(x => x.id === id);
    if (!t) return notFound();
    document.title = `${t.title} - 小黄书`;
    return `<div class="container page-shell">
  <a class="back-link" href="#/topics">← 全部专题</a>
  <div class="page-head">
    <h1>${esc(t.title)}</h1>
    <p>${esc(t.intro)}（共 ${t.dramas.length} 部）</p>
  </div>
  ${grid(t.dramas)}
</div>`;
  }

  function rankings() {
    document.title = "排行榜 - 小黄书";
    return `<div class="container page-shell">
  <div class="page-head">
    <h1>本周最热短剧榜</h1>
    <p>切换不同维度的热播榜单，掌握近期高热度与高口碑短剧。</p>
  </div>
  ${data.rankings.map(r => `<section class="board-block">
    <h2>${esc(r.title)}</h2>
    <p class="board-desc">${esc(r.intro)}</p>
    ${rankList(r, true)}
  </section>`).join("")}
</div>`;
  }

  function drama(id) {
    const d = byId[id];
    if (!d) return notFound();
    document.title = `${d.title} - 小黄书`;
    const related = data.dramas.filter(x => x.id !== d.id && x.category === d.category).slice(0, 5);
    const more = related.length >= 5 ? related : related.concat(data.dramas.filter(x => x.id !== d.id && !related.includes(x)).slice(0, 5 - related.length));
    const eps = d.episodeList;
    return `<div class="container page-shell">
  <a class="back-link" href="#/library">← 返回剧库</a>
  <section class="detail-hero">
    <div class="cover-frame">
      <img src="${esc(d.cover)}" alt="${esc(d.title)}" width="300" height="400">
      <span class="cover-badge">${d.episodes} 集</span>
    </div>
    <div class="detail-summary">
      <h1 style="color:var(--red);font:800 clamp(26px,3.2vw,40px)/1.25 var(--display);">${esc(d.title)}</h1>
      <div class="detail-meta">
        <span class="badge">${esc(d.category)}</span>
        <span class="badge">${d.episodes} 集</span>
        ${d.finished ? `<span class="badge">已完结</span>` : ""}
        ${d.tags.map(t => `<span class="badge badge-muted">${esc(t)}</span>`).join("")}
      </div>
      <h2>剧情简介</h2>
      <p>${esc(d.synopsis)}</p>
    </div>
  </section>

  <section style="margin-bottom:44px;">
    <h2 style="color:var(--red);font-size:24px;margin-bottom:14px;">分集看点（共 ${eps.length} 集）</h2>
    <div id="episodes" class="episode-list">
      ${eps.map((ep, i) => `<details${i >= 12 ? " data-extra hidden" : ""}><summary>第 ${ep.n} 集　${esc(ep.title)}</summary><p>${esc(ep.synopsis || "内容正在准备中")}</p></details>`).join("")}
    </div>
    ${eps.length > 12 ? `<button type="button" class="pill more-btn" id="epmore" aria-expanded="false">展开其余 ${eps.length - 12} 集</button>` : ""}
  </section>

  <section>
    ${heading("更多推荐", "#/library", "浏览全部剧库")}
    ${grid(more.map(x => x.id))}
  </section>
</div>`;
  }

  function notFound() {
    document.title = "页面不存在 - 小黄书";
    return `<div class="container page-shell"><div class="page-head"><h1>页面不存在</h1><p><a href="#/">返回首页</a></p></div></div>`;
  }

  function route() {
    const hash = location.hash.replace(/^#/, "") || "/";
    const parts = hash.split("/").filter(Boolean);
    const key = parts[0] || "home";
    let html;
    if (!parts.length) html = home();
    else if (key === "library") html = library();
    else if (key === "topics") html = topics();
    else if (key === "topic") html = topic(parts[1]);
    else if (key === "rankings") html = rankings();
    else if (key === "drama") html = drama(parts[1]);
    else html = notFound();
    main.innerHTML = html;
    site.classList.toggle("is-home", !parts.length);
    const navKey = key === "topic" ? "topics" : key === "drama" ? "library" : key;
    for (const a of document.querySelectorAll("#nav a")) {
      if (a.dataset.nav === navKey) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    }
    if (key === "library") {
      renderLib();
      document.getElementById("q").addEventListener("input", e => { libState.q = e.target.value; renderLib(); });
      document.getElementById("cats").addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        libState.cat = b.dataset.cat; renderLib();
      });
    }
    const more = document.getElementById("epmore");
    if (more) more.addEventListener("click", () => {
      const open = more.getAttribute("aria-expanded") !== "true";
      for (const el of document.querySelectorAll("#episodes [data-extra]")) el.hidden = !open;
      more.setAttribute("aria-expanded", String(open));
      more.textContent = open ? "收起分集" : `展开其余 ${document.querySelectorAll("#episodes [data-extra]").length} 集`;
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
