(async () => {
  const main = document.getElementById("main");
  const data = await fetch("data.json").then(r => r.json());
  const byId = Object.fromEntries(data.dramas.map(d => [d.id, d]));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function card(d) {
    const tags = d.tags.slice(0, 5).map(t => `<span data-tag>${esc(t)}</span>`).join("");
    return `<a class="card" href="#/drama/${esc(d.id)}">
      <img src="${esc(d.cover)}" alt="${esc(d.title)}" loading="lazy" width="300" height="400">
      <strong>${esc(d.title)}</strong>
      <small><span data-tag class="cat">${esc(d.category)}</span>${tags}</small>
    </a>`;
  }
  const grid = ids => `<div class="grid">${ids.map(id => byId[id]).filter(Boolean).map(card).join("")}</div>`;

  function board(r, withThumb) {
    return `<section class="board-panel">
      <h2>${esc(r.title)}</h2>
      ${r.intro ? `<p>${esc(r.intro)}</p>` : ""}
      <ol class="board-list">
        ${r.dramas.map(id => { const d = byId[id]; return `<li>${withThumb ? `<img class="rank-thumb" src="${esc(d.cover)}" alt="" loading="lazy">` : ""}<a href="#/drama/${esc(d.id)}">${esc(d.title)}</a><span class="rank-meta">${esc(d.category)} · ${d.episodes} 集</span></li>`; }).join("")}
      </ol>
    </section>`;
  }

  function home() {
    const h = data.home;
    const slides = h.posters.map(id => byId[id]).map(d => `<a href="#/drama/${esc(d.id)}" class="slide">
        <img src="${esc(d.cover)}" alt="${esc(d.title)}">
        <div class="slide-body">
          <strong>${esc(d.title)}</strong>
          <p>${esc(d.synopsis)}</p>
          <span class="slide-meta">${d.episodes} 集 · ${esc(d.category)} ${d.tags.slice(1, 4).map(t => "· " + esc(t)).join(" ")}</span>
        </div>
      </a>`).join("");
    const rank = data.rankings.find(r => r.id === h.board);
    document.title = "小黄书精选短剧与口碑片单";
    return `
<section class="hero">
  <h1>小黄书精选短剧与口碑片单</h1>
  <p class="lead-copy">精选高口碑短剧、题材专题、热门榜单与追剧资讯，一站发现下一部好剧。</p>
  <div class="hero-actions">
    <a class="pill" href="#/library">浏览剧库</a>
    <a class="pill-ghost" href="#/rankings">查看排行榜</a>
    <a class="pill-ghost" href="#/topics">浏览专题</a>
  </div>
</section>
<section data-carousel aria-label="精选海报轮播">
  <div class="rail" tabindex="0">${slides}</div>
  <div class="controls">
    <button type="button" aria-label="上一张" data-step="-1">←</button>
    <button type="button" aria-label="下一张" data-step="1">→</button>
  </div>
</section>
<h2><a href="#/library">编辑推荐 ↗</a></h2>
${grid(h.featured)}
${board(rank, false)}
<h2><a href="#/topics">专题 ↗</a></h2>
<div class="collections">
  ${data.topics.map(t => `<section>
    <div class="topic-head"><div><h3><a href="#/topic/${esc(t.id)}">${esc(t.title)} ↗</a></h3><p>${esc(t.intro)}</p></div></div>
    ${grid(t.dramas.slice(0, 5))}
  </section>`).join("")}
</div>
<h2><a href="#/library">最新上架 ↗</a></h2>
${grid(h.latest)}`;
  }

  let libState = { cat: "", q: "" };
  function library() {
    document.title = "剧库 - 小黄书";
    const chips = [`<button type="button" data-cat="" aria-pressed="${libState.cat === ""}">全部 ${data.dramas.length}</button>`]
      .concat(data.categories.map(c => `<button type="button" data-cat="${esc(c.name)}" aria-pressed="${libState.cat === c.name}">${esc(c.name)} ${c.count}</button>`)).join("");
    return `<h1>剧库</h1>
<p>按上架顺序浏览全部 ${data.dramas.length} 部短剧，可按分类筛选或搜索剧名、标签。</p>
<div class="search-box"><input id="q" type="search" placeholder="搜索剧名、分类或标签" value="${esc(libState.q)}" aria-label="搜索剧库"></div>
<div class="chips" id="cats">${chips}</div>
<p class="result-count" id="count"></p>
<div id="libgrid"></div>`;
  }
  function renderLib() {
    const q = libState.q.trim().toLowerCase();
    const list = data.dramas.filter(d => (!libState.cat || d.category === libState.cat) &&
      (!q || [d.title, d.category, ...d.tags].join(" ").toLowerCase().includes(q)));
    document.getElementById("count").textContent = `共 ${list.length} 部`;
    document.getElementById("libgrid").innerHTML = list.length ? grid(list.map(d => d.id)) : `<div class="empty">没有找到符合条件的短剧</div>`;
    for (const b of document.querySelectorAll("#cats button")) b.setAttribute("aria-pressed", String(b.dataset.cat === libState.cat));
  }

  function topics() {
    document.title = "专题 - 小黄书";
    return `<h1>精选短剧专题</h1>
<p>同一种心情，不同的故事。按主题浏览片单。</p>
<div class="collections">
  ${data.topics.map(t => `<section>
    <div class="topic-head"><div><h3><a href="#/topic/${esc(t.id)}">${esc(t.title)} ↗</a></h3><p>${esc(t.intro)}</p></div><a class="pill-ghost" href="#/topic/${esc(t.id)}">查看全部 ${t.dramas.length} 部</a></div>
    ${grid(t.dramas.slice(0, 5))}
  </section>`).join("")}
</div>`;
  }

  function topic(id) {
    const t = data.topics.find(x => x.id === id);
    if (!t) return notFound();
    document.title = `${t.title} - 小黄书`;
    return `<a class="back-link" href="#/topics">← 全部专题</a>
<h1>${esc(t.title)}</h1>
<p>${esc(t.intro)}（共 ${t.dramas.length} 部）</p>
${grid(t.dramas)}`;
  }

  let rankTab = null;
  function rankings() {
    document.title = "排行榜 - 小黄书";
    if (!rankTab) rankTab = data.rankings[0].id;
    return `<h1>热门短剧排行榜</h1>
<p>切换榜单，看看哪些短剧值得关注。</p>
<div class="rank-tabs">${data.rankings.map(r => `<button type="button" data-rank="${esc(r.id)}" aria-pressed="${rankTab === r.id}">${esc(r.title)}</button>`).join("")}</div>
<div id="rankpanels">${data.rankings.map(r => `<div data-rankpanel="${esc(r.id)}"${rankTab === r.id ? "" : " hidden"}>${board(r, true)}</div>`).join("")}</div>`;
  }

  function drama(id) {
    const d = byId[id];
    if (!d) return notFound();
    document.title = `${d.title} - 小黄书`;
    const related = data.dramas.filter(x => x.id !== d.id && x.category === d.category).slice(0, 5);
    const more = related.length >= 5 ? related : related.concat(data.dramas.filter(x => x.id !== d.id && !related.includes(x)).slice(0, 5 - related.length));
    return `<a class="back-link" href="#/library">← 返回剧库</a>
<section class="detail">
  <img src="${esc(d.cover)}" alt="${esc(d.title)}" width="300" height="400">
  <div>
    <h1>${esc(d.title)}</h1>
    <div class="meta-row">
      <span class="badge">${esc(d.category)}</span>
      <span class="badge">${d.episodes} 集</span>
      ${d.finished ? `<span class="badge">已完结</span>` : ""}
      ${d.year ? `<span class="badge badge-muted">${esc(d.year)}</span>` : ""}
      ${d.tags.map(t => `<span class="badge badge-muted">${esc(t)}</span>`).join("")}
    </div>
    <h2>剧情简介</h2>
    <p>${esc(d.synopsis)}</p>
  </div>
</section>
<h2>分集看点（共 ${d.episodeList.length} 集）</h2>
<div id="episodes">
  ${d.episodeList.map(ep => `<details><summary>第 ${ep.n} 集　${esc(ep.title)}</summary><p>${esc(ep.synopsis || "内容正在准备中")}</p></details>`).join("")}
</div>
<h2><a href="#/library">更多作品 ↗</a></h2>
${grid(more.map(x => x.id))}`;
  }

  function notFound() {
    document.title = "页面不存在 - 小黄书";
    return `<h1>页面不存在</h1><p><a href="#/">返回首页</a></p>`;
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
    if (!parts.length) {
      const rail = main.querySelector(".rail");
      for (const btn of main.querySelectorAll("[data-step]")) btn.addEventListener("click", () => {
        const w = rail.clientWidth; if (!w) return;
        const n = rail.children.length, cur = Math.round(rail.scrollLeft / w);
        rail.scrollTo({ left: w * ((cur + Number(btn.dataset.step) + n) % n), behavior: "smooth" });
      });
    }
    if (key === "rankings") {
      document.querySelector(".rank-tabs").addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        rankTab = b.dataset.rank;
        for (const x of document.querySelectorAll(".rank-tabs button")) x.setAttribute("aria-pressed", String(x.dataset.rank === rankTab));
        for (const p of document.querySelectorAll("[data-rankpanel]")) p.hidden = p.dataset.rankpanel !== rankTab;
      });
    }
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
