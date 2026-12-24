/* Renders the site from data.js. You normally don't need to edit this file. */
(function () {
  const app = document.getElementById("app");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^(https?:|mailto:|[\w./-]+$)/i.test(u || "") ? u : "");
  const byId = (id) => PEOPLE.find((p) => p.id === id);
  const group = (g) => PEOPLE.filter((p) => p.group === g);

  const GROUPS = [
    ["faculty", "Faculty"],
    ["postdoc", "Postdoctoral Fellows"],
    ["phd", "PhD Scholars"],
    ["msc", "MSc & Project Students"],
  ];
  const TYPE_LABEL = { journal: "Journal", conference: "Conference", preprint: "Preprint", book: "Book / Chapter" };

  /* ---------- small building blocks ---------- */
  function initials(name) {
    const parts = name.replace(/\b(Prof|Dr|Mr|Ms|Mrs)\.?\s/g, "").trim().split(/\s+/);
    return ((parts[0] || "")[0] || "") + (parts.length > 1 ? parts[parts.length - 1][0] : "");
  }
  function avatar(p, big) {
    const cls = "avatar" + (big ? " big" : "");
    return p.photo && safeUrl(p.photo)
      ? `<img class="${cls}" src="${esc(p.photo)}" alt="">`
      : `<span class="${cls}" aria-hidden="true">${esc(initials(p.name).toUpperCase())}</span>`;
  }
  function personCard(p) {
    const alum = p.group === "alumni";
    const role = alum ? [p.degree, p.year].filter(Boolean).join(" · ") : p.title || "";
    const sub = alum ? p.now || p.research : p.research;
    return `<a class="card person" href="#people-${esc(p.id)}">${avatar(p)}
      <span><h3>${esc(p.name)}</h3>
      ${role ? `<div class="role">${esc(role)}</div>` : ""}
      ${sub ? `<div class="sub">${esc(sub)}</div>` : ""}</span></a>`;
  }
  function pubItem(p) {
    const link = safeUrl(p.url) || (p.doi ? "https://doi.org/" + encodeURIComponent(p.doi).replace(/%2F/g, "/") : "");
    const title = link ? `<a href="${esc(link)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : esc(p.title);
    return `<div class="item"><h3>${title}</h3>
      <div class="meta">${esc(p.authors)}</div>
      <div class="meta"><span class="tag">${esc(TYPE_LABEL[p.type] || p.type)}</span><i>${esc(p.venue)}</i> (${esc(p.year)})${p.doi ? ` · DOI: ${esc(p.doi)}` : ""}</div></div>`;
  }
  function thesisItem(t) {
    const title = safeUrl(t.url) ? `<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.title)}</a>` : esc(t.title);
    const author = t.person && byId(t.person) ? `<a href="#people-${esc(t.person)}">${esc(t.author)}</a>` : esc(t.author);
    return `<div class="item"><h3>${title}</h3>
      <div class="meta"><span class="tag">${esc(t.degree)}</span>${author}${t.year ? " · " + esc(t.year) : ""}${t.supervisor ? ` · Supervisor: ${esc(t.supervisor)}` : ""}</div>
      ${t.abstract ? `<details><summary>Abstract</summary><p>${esc(t.abstract)}</p></details>` : ""}</div>`;
  }
  function projectCard(p) {
    const members = (p.people || []).map(byId).filter(Boolean)
      .map((m) => `<a href="#people-${esc(m.id)}">${esc(m.name)}</a>`).join(", ");
    const staff = (p.staff || []).map(([id, role, when]) => { const m = byId(id); return m ? `<a href="#people-${esc(m.id)}">${esc(m.name)}</a> (${esc([role, when].filter(Boolean).join(", "))})` : ""; }).filter(Boolean).join("<br>");
    const ppubs = PUBLICATIONS.filter((x) => x.doi && (p.papers || []).includes(x.doi));
    const plinks = (p.links || []).filter((l) => safeUrl(l[1]));
    return `<div class="card project">
      <span class="tag ${p.status === "ongoing" ? "on" : ""}">${esc(p.status)}</span>
      <h3>${esc(p.title)}</h3>
      ${p.desc ? `<p>${esc(p.desc)}</p>` : ""}
      ${(p.more || []).length || ppubs.length || plinks.length ? `<details><summary>More about this project</summary>
        ${(p.more || []).map((x) => `<p>${esc(x)}</p>`).join("")}
        ${ppubs.length ? `<p class="rel"><strong>Related papers</strong></p><ul>${ppubs.map((x) => `<li><a href="https://doi.org/${esc(x.doi)}" target="_blank" rel="noopener">${esc(x.title)}</a> (${esc(x.year)})</li>`).join("")}</ul>` : ""}
        ${plinks.length ? `<div class="links">${plinks.map(([t, u]) => `<a class="pill" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</div>` : ""}
      </details>` : ""}
      <dl>
        ${p.pi ? `<dt>PI</dt><dd>${esc(p.pi)}</dd>` : ""}
        ${p.copi ? `<dt>Co-PI</dt><dd>${esc(p.copi)}</dd>` : ""}
        ${p.agency ? `<dt>Funded by</dt><dd>${esc(p.agency)}</dd>` : ""}
        ${p.period ? `<dt>Period</dt><dd>${esc(p.period)}</dd>` : ""}
        ${p.amount ? `<dt>Grant</dt><dd>${esc(p.amount)}</dd>` : ""}
        ${staff ? `<dt>Staff</dt><dd>${staff}</dd>` : members ? `<dt>Team</dt><dd>${members}</dd>` : ""}
      </dl></div>`;
  }
  const head = (title, sub) => `<div class="wrap page-head"><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ""}</div>`;
  const sortedPubs = () => [...PUBLICATIONS].sort((a, b) => b.year - a.year);

  /* ---------- pages ---------- */
  function home() {
    const current = PEOPLE.filter((p) => p.group !== "alumni").length;
    app.innerHTML = `
      <div class="hero"><canvas id="stars" aria-hidden="true"></canvas>
        <div class="wrap hero-row">
          <div class="hero-text">
            <div class="eyebrow">${esc(LAB.department)} · ${esc(LAB.university)}</div>
            <h1>${esc(LAB.name)}</h1>
            ${LAB.motto ? `<div class="motto">${esc(LAB.motto)}</div>` : ""}
            <p>${esc(LAB.tagline)}</p>
            <div class="btns"><a class="btn" href="#publications">Our research</a><a class="btn ghost" href="#people">Meet the team</a></div>
          </div>
          ${LAB.logo && safeUrl(LAB.logo) ? `<img class="hero-logo" src="${esc(LAB.logo)}" alt="${esc(LAB.short || LAB.name)} logo">` : ""}
        </div>
      </div>
      <div class="wrap">
        <div class="stats">
          <a href="#people"><b>${current}</b><span>Current members</span></a>
          <a href="#people"><b>${group("alumni").length}</b><span>Alumni</span></a>
          <a href="#publications"><b>${PUBLICATIONS.length}</b><span>Publications</span></a>
          ${PROJECTS.length ? `<a href="#projects"><b>${PROJECTS.length}</b><span>Projects</span></a>` : `<a href="#theses"><b>${THESES.length}</b><span>Theses</span></a>`}
        </div>
        <section><h2 class="sec">About the lab</h2>
          ${LAB.about.map((p, i) => `<p class="${i ? "" : "lead"}" style="max-width:68ch">${esc(p)}</p>`).join("")}
        </section>
        <section><h2 class="sec">Research areas</h2>
          <div class="grid">${RESEARCH_AREAS.map((a) => `<div class="card area"><div class="icon" aria-hidden="true">${esc(a.icon)}</div><h3>${esc(a.title)}</h3><p>${esc(a.desc)}</p></div>`).join("")}</div>
        </section>
        <section class="${NEWS.length ? "two" : ""}">
          <div><h2 class="sec">Recent publications</h2>
            ${sortedPubs().filter((p) => !p.external).slice(0, NEWS.length ? 3 : 5).map(pubItem).join("")}
            <a class="more" href="#publications">All publications →</a></div>
          ${NEWS.length ? `<div><h2 class="sec">News</h2>
            <ul class="news">${NEWS.map((n) => `<li><time>${esc(n.date)}</time>${esc(n.text)}</li>`).join("")}</ul></div>` : ""}
        </section>
        ${typeof INSTITUTIONS !== "undefined" && INSTITUTIONS.length ? `<section><h2 class="sec">Collaborating institutions</h2>
          <div class="insts">${INSTITUTIONS.map(([n, u]) => safeUrl(u) ? `<a class="inst" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>` : `<span class="inst">${esc(n)}</span>`).join("")}</div>
          <a class="more" href="#people">Meet our collaborators →</a></section>` : ""}
      </div>`;
    drawStars();
  }

  function people() {
    const alumni = group("alumni").sort((a, b) => (b.year || 0) - (a.year || 0));
    const collab = typeof COLLABORATORS !== "undefined" ? COLLABORATORS : [];
    const collabCard = (c) => {
      const u = safeUrl(c.url);
      const inner = `${avatar(c)}<span><h3>${esc(c.name)}</h3>
        ${c.affiliation ? `<div class="role">${esc(c.affiliation)}</div>` : ""}
        ${c.area ? `<div class="sub">${esc(c.area)}</div>` : ""}
        ${c.note ? `<div class="sub note">${esc(c.note)}</div>` : ""}</span>`;
      return u ? `<a class="card person" href="${esc(u)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="card person">${inner}</div>`;
    };
    app.innerHTML = head("People", "Current members, alumni and collaborators of the lab. Select anyone to see their papers, thesis and projects.") +
      `<div class="wrap">
        ${GROUPS.map(([g, label]) => {
          const list = group(g);
          return list.length ? `<section><h2 class="sec">${label} <small>${list.length}</small></h2>
            <div class="grid ${g === "faculty" ? "faculty-grid" : ""}">${list.map(personCard).join("")}</div></section>` : "";
        }).join("")}
        ${alumni.length ? `<section><h2 class="sec">Alumni <small>${alumni.length}</small></h2><div class="grid">${alumni.map(personCard).join("")}</div></section>` : ""}
        ${collab.length ? `<section><h2 class="sec">Collaborators <small>${collab.length}</small></h2><div class="grid">${collab.map(collabCard).join("")}</div></section>` : ""}
      </div>`;
  }

  function profile(id) {
    const p = byId(id);
    if (!p) return people();
    const pubs = sortedPubs().filter((x) => (x.people || []).includes(id));
    const theses = THESES.filter((t) => t.person === id);
    const projs = PROJECTS.filter((x) => (x.people || []).includes(id));
    const alum = p.group === "alumni";
    const role = alum ? ["Alumni", [p.degree, p.year].filter(Boolean).join(" ")].filter(Boolean).join(" · ") : p.title;
    const L = p.links || {};
    const links = [
      p.email && [`mailto:${p.email}`, p.email],
      L.scholar && [L.scholar, "Google Scholar"],
      L.orcid && [L.orcid, "ORCID"],
      L.linkedin && [L.linkedin, "LinkedIn"],
      L.github && [L.github, "GitHub"],
      L.website && [L.website, "Website"],
      L.university && [L.university, "University profile"],
    ].filter((l) => l && safeUrl(l[0]));
    app.innerHTML = `<div class="wrap">
      <a class="back" href="#people">← All people</a>
      <div class="profile">${avatar(p, true)}
        <div><h1>${esc(p.name)}</h1>
          <div class="role">${esc(role)}</div>
          ${alum && p.now ? `<p><strong>Now:</strong> ${esc(p.now)}</p>` : ""}
          ${p.research ? `<p><strong>Research:</strong> ${esc(p.research)}</p>` : ""}
          ${p.supervisor ? `<p><strong>Supervisor:</strong> ${esc(p.supervisor)}</p>` : ""}
          ${p.since ? `<p><strong>In the lab since:</strong> ${esc(p.since)}</p>` : ""}
          ${p.bio ? `<p style="max-width:64ch">${esc(p.bio)}</p>` : ""}
          <div class="links">${links.map(([u, t]) => `<a class="pill" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</div>
        </div>
      </div>
      ${theses.length ? `<section><h2 class="sec">Thesis</h2>${theses.map(thesisItem).join("")}</section>` : ""}
      ${pubs.length ? `<section><h2 class="sec">Publications <small>${pubs.length}</small></h2>${pubs.map(pubItem).join("")}</section>` : ""}
      ${projs.length ? `<section><h2 class="sec">Projects</h2><div class="grid projects-grid">${projs.map(projectCard).join("")}</div></section>` : ""}
    </div>`;
  }

  function publications() {
    const years = [...new Set(PUBLICATIONS.map((p) => p.year))].sort((a, b) => b - a);
    const types = Object.keys(TYPE_LABEL).filter((t) => PUBLICATIONS.some((p) => p.type === t));
    const state = { q: "", year: "", type: "", scope: "" };
    const hasExt = PUBLICATIONS.some((p) => p.external);
    app.innerHTML = head("Publications", "Journal articles, conference papers, preprints and book chapters by lab members and alumni.") +
      `<div class="wrap">
        <div class="tools">
          <input id="q" type="search" placeholder="Search title, author or journal…" aria-label="Search publications">
          <select id="yr" aria-label="Year"><option value="">All years</option>${years.map((y) => `<option>${y}</option>`).join("")}</select>
          ${hasExt ? `<select id="scope" aria-label="Which papers"><option value="">Lab and alumni papers</option><option value="lab">Papers from the lab</option><option value="ext">Alumni work elsewhere</option></select>` : ""}
        </div>
        <div class="tools" style="margin-top:0">
          <button class="chip" data-type="" aria-pressed="true">All</button>
          ${types.map((t) => `<button class="chip" data-type="${t}" aria-pressed="false">${TYPE_LABEL[t]}</button>`).join("")}
        </div>
        <p class="count" id="count"></p><div id="list"></div></div>`;
    const draw = () => {
      const q = state.q.toLowerCase();
      const list = sortedPubs().filter((p) =>
        (!state.year || String(p.year) === state.year) &&
        (!state.scope || (state.scope === "ext") === !!p.external) && (!state.type || p.type === state.type) &&
        (!q || `${p.title} ${p.authors} ${p.venue}`.toLowerCase().includes(q)));
      document.getElementById("count").textContent = `${list.length} of ${PUBLICATIONS.length} publications`;
      let html = "", y = null;
      for (const p of list) {
        if (p.year !== y) { y = p.year; html += `<h2 class="year-h">${esc(y)}</h2>`; }
        html += pubItem(p);
      }
      document.getElementById("list").innerHTML = html || `<p class="empty">No publications match your search.</p>`;
    };
    document.getElementById("q").oninput = (e) => { state.q = e.target.value; draw(); };
    document.getElementById("yr").onchange = (e) => { state.year = e.target.value; draw(); };
    if (hasExt) document.getElementById("scope").onchange = (e) => { state.scope = e.target.value; draw(); };
    app.querySelectorAll(".chip").forEach((c) => (c.onclick = () => {
      state.type = c.dataset.type;
      app.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", x === c));
      draw();
    }));
    draw();
  }

  function theses() {
    const sec = (deg, label) => {
      const list = THESES.filter((t) => t.degree === deg).sort((a, b) => (b.year || 0) - (a.year || 0));
      return list.length ? `<section><h2 class="sec">${label} <small>${list.length}</small></h2>${list.map(thesisItem).join("")}</section>` : "";
    };
    app.innerHTML = head("Theses", "Doctoral theses and MSc dissertations completed in the lab.") +
      `<div class="wrap">${sec("PhD", "PhD theses")}${sec("MSc", "MSc dissertations")}</div>`;
  }

  function projects() {
    const sec = (st, label) => {
      const list = PROJECTS.filter((p) => p.status === st);
      return list.length ? `<section><h2 class="sec">${label} <small>${list.length}</small></h2><div class="grid projects-grid">${list.map(projectCard).join("")}</div></section>` : "";
    };
    app.innerHTML = head("Projects", "Sponsored research projects, ongoing and completed.") +
      `<div class="wrap">${sec("ongoing", "Ongoing")}${sec("completed", "Completed")}${PROJECTS.length ? "" : `<p class="empty">Project details will be added soon.</p>`}</div>`;
  }

  function facilities() {
    const list = typeof INSTRUMENTS !== "undefined" ? INSTRUMENTS : [];
    app.innerHTML = head("Facilities", "Instruments operated by the lab for atmospheric observations. Select one for details.") +
      `<div class="wrap"><section><h2 class="sec">Instruments <small>${list.length}</small></h2>
        <div class="grid instruments-grid">${list.map((i) => `<a class="card instrument" href="#facilities-${esc(i.id)}">
          ${i.photo && safeUrl(i.photo) ? `<img src="${esc(i.photo)}" alt="">` : ""}
          <h3>${esc(i.name)}</h3>
          ${i.measures ? `<div class="role">${esc(i.measures)}</div>` : ""}
          ${i.desc ? `<p>${esc(i.desc)}</p>` : ""}
          <span class="more">Details →</span></a>`).join("")}</div>
        ${list.length ? "" : `<p class="empty">Instrument details will be added soon.</p>`}</section></div>`;
  }

  function instrument(id) {
    const i = (typeof INSTRUMENTS !== "undefined" ? INSTRUMENTS : []).find((x) => x.id === id);
    if (!i) return facilities();
    const pubs = sortedPubs().filter((p) => p.doi && (i.papers || []).includes(p.doi));
    const links = (i.links || []).filter((l) => safeUrl(l[1]));
    app.innerHTML = `<div class="wrap instrument-page">
      <a class="back" href="#facilities">← All instruments</a>
      <h1>${esc(i.name)}</h1>
      <div class="role">${[i.measures, i.maker].filter(Boolean).map(esc).join(" · ")}</div>
      ${i.photo && safeUrl(i.photo) ? `<figure class="instrument-fig"><img class="instrument-photo" src="${esc(i.photo)}" alt="${esc(i.name)}"><figcaption>${esc(i.photoNote || "")} ${i.photoCredit ? (i.photoUrl && safeUrl(i.photoUrl) ? `<a href="${esc(i.photoUrl)}" target="_blank" rel="noopener">Photo: ${esc(i.photoCredit)}</a>` : `Photo: ${esc(i.photoCredit)}`) : ""}</figcaption></figure>` : ""}
      <section><h2 class="sec">How it works</h2>${(i.about || []).map((p) => `<p style="max-width:72ch">${esc(p)}</p>`).join("")}</section>
      ${i.lab ? `<section><h2 class="sec">At our lab</h2><p style="max-width:72ch">${esc(i.lab)}</p></section>` : ""}
      ${(i.specs || []).length ? `<section><h2 class="sec">Specifications</h2><dl class="specs">${i.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>` : ""}
      ${pubs.length ? `<section><h2 class="sec">Related lab papers <small>${pubs.length}</small></h2>${pubs.map(pubItem).join("")}</section>` : ""}
      ${links.length ? `<section><h2 class="sec">More information</h2><div class="links">${links.map(([t, u]) => `<a class="pill" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</div></section>` : ""}
    </div>`;
  }

  function contact() {
    app.innerHTML = head("Contact", "") + `<div class="wrap contact"><section class="grid" style="padding-top:24px">
      <div class="card"><h3>Address</h3><address>${LAB.address.map(esc).join("<br>")}</address>
        ${safeUrl(LAB.mapsUrl) ? `<a class="more" href="${esc(LAB.mapsUrl)}" target="_blank" rel="noopener">Open in Maps →</a>` : ""}</div>
      <div class="card"><h3>Get in touch</h3>
        ${LAB.email ? `<p>Email: <a href="mailto:${esc(LAB.email)}">${esc(LAB.email)}</a></p>` : ""}
        ${LAB.phone ? `<p>Phone: ${esc(LAB.phone)}</p>` : ""}
        ${LAB.email || LAB.phone ? "" : `<p>Please contact the lab through the ${esc(LAB.department)}, or reach a <a href="#people">faculty member</a> directly.</p>`}</div>
      <div class="card"><h3>Join us</h3><p>${esc(LAB.joinUs)}</p></div>
    </section></div>`;
  }

  /* ---------- hero starfield ---------- */
  function drawStars() {
    const c = document.getElementById("stars");
    if (!c) return;
    const dpr = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
    c.width = w * dpr; c.height = h * dpr;
    const g = c.getContext("2d");
    g.scale(dpr, dpr);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < Math.round(w / 4); i++) {
      const y = rnd() * rnd() * h * 0.9, r = rnd() * 1.2 + 0.2;
      g.globalAlpha = (0.35 + rnd() * 0.65) * (1 - y / h);
      g.fillStyle = rnd() > 0.85 ? "#ffe2b0" : "#ffffff";
      g.beginPath(); g.arc(rnd() * w, y, r, 0, 6.3); g.fill();
    }
  }
  window.addEventListener("resize", drawStars);

  /* ---------- router ---------- */
  const ROUTES = { home, people, publications, theses, projects, facilities, contact };
  function route() {
    const h = location.hash.replace(/^#\/?/, "").replace("/", "-"); const cut = h.indexOf("-");
    const page = (cut < 0 ? h : h.slice(0, cut)) || "home", id = cut < 0 ? "" : h.slice(cut + 1);
    const name = ROUTES[page] ? page : "home";
    if (name === "people" && id) profile(decodeURIComponent(id)); else if (name === "facilities" && id) instrument(decodeURIComponent(id)); else ROUTES[name]();
    document.querySelectorAll("#nav a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + name));
    document.getElementById("nav").classList.remove("open");
    document.title = (name === "home" ? "" : name[0].toUpperCase() + name.slice(1) + " · ") + `${LAB.name} · ${LAB.university}`;
    window.scrollTo(0, 0);
  }

  /* ---------- chrome ---------- */
  document.getElementById("brand-name").textContent = LAB.name;
  document.getElementById("brand-sub").textContent = LAB.university;
  document.getElementById("foot-name").textContent = `${LAB.name}, ${LAB.department}, ${LAB.university}`;
  document.getElementById("foot-year").textContent = "© " + new Date().getFullYear();
  if (LAB.showSampleNotice) {
    const n = document.getElementById("notice");
    n.hidden = false;
    n.innerHTML = "This site is showing sample content. Edit <code>data.js</code> to add your real details.";
  }
  const btn = document.getElementById("menu-btn");
  btn.onclick = () => btn.setAttribute("aria-expanded", document.getElementById("nav").classList.toggle("open"));
  window.addEventListener("hashchange", route);
  route();
})();
