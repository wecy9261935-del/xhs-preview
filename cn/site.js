
(() => {
  const site = document.body.dataset.site;
  const page = document.body.dataset.page;
  const base = "/xhs-preview/" + site + "/";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function bindCarousel() {
    const rail = document.querySelector(".rail");
    if (!rail) return;
    for (const btn of document.querySelectorAll("[data-step]")) {
      btn.addEventListener("click", () => {
        const w = rail.clientWidth; if (!w) return;
        const n = rail.children.length, cur = Math.round(rail.scrollLeft / w);
        rail.scrollTo({ left: w * ((cur + Number(btn.dataset.step) + n) % n), behavior: "smooth" });
      });
    }
  }

  function bindMore() {
    const more = document.getElementById("epmore");
    if (!more) return;
    more.addEventListener("click", () => {
      const open = more.getAttribute("aria-expanded") !== "true";
      for (const el of document.querySelectorAll("#episodes [data-extra]")) el.hidden = !open;
      more.setAttribute("aria-expanded", String(open));
      more.textContent = open ? "收起分集" : ("展开其余 " + document.querySelectorAll("#episodes [data-extra]").length + " 集");
    });
  }

  async function bindLibrary() {
    if (page !== "library") return;
    const data = await fetch(base + "data.json").then(r => r.json());
    const byId = Object.fromEntries(data.dramas.map(d => [d.id, d]));
    const state = { cat: "", q: new URLSearchParams(location.search).get("q") || "" };
    const input = document.getElementById("q");
    if (input && state.q) input.value = state.q;
    function card(d) {
      if (site === "cn") {
        const tags = d.tags.slice(0, 3).map(t => "<span data-tag>" + esc(t) + "</span>").join("");
        return '<a class="work-card" data-work-card href="' + base + "drama/" + esc(d.id) + '/">' +
          '<div class="cover-frame"><img src="' + base + esc(d.cover) + '" alt="' + esc(d.title) + '" loading="lazy" width="300" height="400">' +
          '<span class="cover-badge">' + d.episodes + " 集</span></div><strong>" + esc(d.title) + '</strong><div class="work-card-tags">' + tags + "</div></a>";
      }
      const tags = d.tags.slice(0, 5).map(t => "<span data-tag>" + esc(t) + "</span>").join("");
      return '<a class="card" href="' + base + "drama/" + esc(d.id) + '/">' +
        '<img src="' + base + esc(d.cover) + '" alt="' + esc(d.title) + '" loading="lazy" width="300" height="400">' +
        "<strong>" + esc(d.title) + '</strong><small><span data-tag class="cat">' + esc(d.category) + "</span>" + tags + "</small></a>";
    }
    function render() {
      const q = state.q.trim().toLowerCase();
      const list = data.dramas.filter(d => (!state.cat || d.category === state.cat) && (!q || [d.title, d.category, ...d.tags].join(" ").toLowerCase().includes(q)));
      const count = document.getElementById("count");
      if (count) count.textContent = "共 " + list.length + " 部";
      const grid = document.getElementById("libgrid");
      if (!grid) return;
      const empty = site === "cn" ? '<div class="empty-box">没有找到符合条件的短剧</div>' : '<div class="empty">没有找到符合条件的短剧</div>';
      const wrap = site === "cn" ? "work-grid" : "grid";
      grid.innerHTML = list.length ? '<div class="' + wrap + '">' + list.map(card).join("") + "</div>" : empty;
      for (const b of document.querySelectorAll("#cats button")) b.setAttribute("aria-pressed", String((b.dataset.cat || "") === state.cat));
    }
    if (input) input.addEventListener("input", e => { state.q = e.target.value; render(); });
    const cats = document.getElementById("cats");
    if (cats) cats.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      state.cat = b.dataset.cat || ""; render();
    });
    render();
  }

  bindCarousel();
  bindMore();
  bindLibrary();
})();
