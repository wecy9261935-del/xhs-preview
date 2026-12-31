(() => {
  // Tag filter chips on library/grid pages
  document.querySelectorAll("[data-filter-group]").forEach(group => {
    const bar = group.querySelector("[data-filter-bar]");
    const cards = [...group.querySelectorAll("[data-work-card]")].map(card => ({
      card,
      tags: [...card.querySelectorAll("[data-tag]")].map(el => el.textContent.trim()).filter(Boolean)
    }));
    const tags = [...new Set(cards.flatMap(item => item.tags))];
    if (!bar || !tags.length) return;
    const allBtn = bar.querySelector('[data-filter=""]');
    for (const tag of tags) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-btn";
      btn.dataset.filter = tag;
      btn.textContent = tag;
      bar.append(btn);
    }
    const buttons = [...bar.querySelectorAll("[data-filter]")];
    const activate = target => {
      const tag = target.dataset.filter || "";
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b === target)));
      cards.forEach(item => { item.card.hidden = !!tag && !item.tags.includes(tag); });
    };
    buttons.forEach(b => b.addEventListener("click", () => activate(b)));
    if (allBtn) activate(allBtn);
    bar.hidden = false;
  });

  // Ranking board tabs
  document.querySelectorAll("[data-boards]").forEach(group => {
    const tabs = [...group.querySelectorAll("[data-tab]")];
    const panels = [...group.querySelectorAll("[data-board]")];
    if (tabs.length < 2) return;
    const bar = group.querySelector(".board-tabs");
    if (bar) bar.hidden = false;
    const activate = tab => {
      const id = tab.dataset.tab;
      tabs.forEach(t => t.setAttribute("aria-pressed", String(t === tab)));
      panels.forEach(p => { p.hidden = p.dataset.board !== id; });
    };
    tabs.forEach(t => t.addEventListener("click", () => activate(t)));
    activate(tabs[0]);
  });

  // Episode list expand
  const epWrap = document.getElementById("episodes");
  if (epWrap) {
    const items = [...epWrap.querySelectorAll("details")].slice(10);
    const btn = document.querySelector('[aria-controls="episodes"]');
    if (items.length && btn) {
      items.forEach(el => { el.hidden = true; });
      btn.hidden = false;
      btn.addEventListener("click", () => {
        items.forEach(el => { el.hidden = false; });
        btn.hidden = true;
        btn.setAttribute("aria-expanded", "true");
      });
    }
  }

  // Policy TOC auto-builder
  const policy = document.querySelector("[data-toc]");
  if (policy && policy.querySelector(":scope > h2")) {
    const nav = document.createElement("nav");
    const body = document.createElement("div");
    const heading = document.createElement("h2");
    heading.textContent = policy.dataset.toc;
    nav.append(heading);
    let content = body;
    for (const node of [...policy.children]) {
      if (node.tagName === "H2") {
        const sec = document.createElement("section");
        const num = document.createElement("span");
        const i = nav.children.length;
        num.textContent = String(i).padStart(2, "0");
        sec.id = "section-" + i;
        const a = document.createElement("a");
        a.href = "#" + sec.id;
        a.append(num.cloneNode(true), " " + node.textContent);
        nav.append(a);
        content = document.createElement("div");
        sec.append(num, content);
        body.append(sec);
      }
      content.append(node);
    }
    policy.className = "policy-layout";
    policy.replaceChildren(nav, body);
  }

  // Cover fallback on image error
  document.querySelectorAll(".cover-frame img").forEach(img => {
    const fallback = () => {
      img.hidden = true;
      const ph = img.nextElementSibling;
      if (ph) ph.hidden = false;
    };
    img.addEventListener("error", fallback);
    if (img.complete && !img.naturalWidth) fallback();
  });
})();
