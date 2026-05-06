// app.js
(() => {
  const ITEMS = (window.ITEMS || []).slice();

  const categorySelect = document.getElementById("category");
  const sortSelect = document.getElementById("sort");
  const qInput = document.getElementById("q");
  const listEl = document.getElementById("list");
  const metaEl = document.getElementById("meta");

  function normalize(s) { return (s || "").toLowerCase(); }
  function formatYear(y) {
    if (y === null || y === undefined || Number.isNaN(y)) return "Date: unknown";
    if (y < 0) return `${Math.abs(y)} BCE`;
    return `${y} CE`;
  }

  function buildCategories() {
    categorySelect.innerHTML = `<option value="all">All categories</option>`;
    const cats = Array.from(new Set(ITEMS.map(x => x.category))).sort((a,b)=>a.localeCompare(b));
    for (const c of cats) {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      categorySelect.appendChild(opt);
    }
  }

  function render() {
    const q = normalize(qInput.value);
    const cat = categorySelect.value;
    const sortMode = sortSelect.value;

    let filtered = ITEMS.filter(it => {
      const hay = normalize(
        (it.title || "") + " " +
        (it.category || "") + " " +
        (it.blurb || "") + " " +
        (it.dateLabel || "") + " " +
        String(it.dateStart ?? "")
      );
      const okQ = !q || hay.includes(q);
      const okC = (cat === "all") || (it.category === cat);
      return okQ && okC;
    });

    if (sortMode === "title") {
      filtered.sort((a,b)=>a.title.localeCompare(b.title));
    } else if (sortMode === "category") {
      filtered.sort((a,b)=> (a.category.localeCompare(b.category) || a.title.localeCompare(b.title)));
    } else if (sortMode === "date") {
      filtered.sort((a,b)=> ((a.dateStart ?? 9e15) - (b.dateStart ?? 9e15)) || a.title.localeCompare(b.title));
    } else if (sortMode === "date_desc") {
      filtered.sort((a,b)=> ((b.dateStart ?? -9e15) - (a.dateStart ?? -9e15)) || a.title.localeCompare(b.title));
    }

    // meta pills
    const countsByCat = filtered.reduce((acc,it)=>{ acc[it.category]=(acc[it.category]||0)+1; return acc; }, {});
    metaEl.innerHTML = "";

    const total = document.createElement("span");
    total.className = "pill";
    total.textContent = `Showing: ${filtered.length} item(s)`;
    metaEl.appendChild(total);

    if (filtered.length) {
      const minY = filtered.reduce((m,it)=> Math.min(m, it.dateStart ?? m), 9e15);
      const maxY = filtered.reduce((m,it)=> Math.max(m, it.dateStart ?? m), -9e15);
      const range = document.createElement("span");
      range.className = "pill";
      range.textContent = `Range: ${formatYear(minY)} → ${formatYear(maxY)}`;
      metaEl.appendChild(range);
    }

    Object.keys(countsByCat).sort((a,b)=>a.localeCompare(b)).forEach(k => {
      const pill = document.createElement("span");
      pill.className = "pill";
      pill.textContent = `${k}: ${countsByCat[k]}`;
      metaEl.appendChild(pill);
    });

    // list
    listEl.innerHTML = "";
    for (const it of filtered) {
      const d = document.createElement("details");
      const s = document.createElement("summary");

      const left = document.createElement("span");
      left.className = "title";
      left.textContent = it.title || "(untitled)";

      const right = document.createElement("span");
      right.className = "tag";
      const dl = it.dateLabel ? it.dateLabel : formatYear(it.dateStart);
      right.textContent = `${it.category || "Uncategorized"} • ${dl}`;

      s.appendChild(left);
      s.appendChild(right);

      const p = document.createElement("p");
      p.className = "desc";
      p.textContent = it.blurb || "";

      d.appendChild(s);
      d.appendChild(p);
      listEl.appendChild(d);
    }
  }

  // init
  buildCategories();
  qInput.addEventListener("input", render);
  categorySelect.addEventListener("change", render);
  sortSelect.addEventListener("change", render);

  // default sort already set in HTML
  render();
})();
