(function () {
  "use strict";
  var LANGS = ["kk", "ru", "en"], LABELS = { kk: "Қаз", ru: "Рус", en: "Eng" };
  var PAGES = ["home", "education", "projects", "gallery", "contact"];
  var FILES = { home: "index.html", education: "education.html", projects: "projects.html", gallery: "gallery.html", contact: "contact.html" };
  var page = document.body.dataset.page, lang = "kk", roleTimer = null, tabIdx = 0, io = null, lastPre = "";
  var filterState = {}, lbList = [], lbPos = 0, phraseIdx = 0, touchX = 0;
  var RULES = {
    "f-name": [function (v) { return v.length >= 2; }, "e-name", "eName"],
    "f-email": [function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, "e-email", "eEmail"],
    "f-msg": [function (v) { return v.length >= 10; }, "e-msg", "eMsg"]
  };

  function $(id) { return document.getElementById(id); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function T() { return window.I18N[lang]; }

  /* theme */
  function setTheme(t) {
    document.documentElement.dataset.theme = t; put("theme", t);
    var b = $("theme");
    if (b) { b.textContent = t === "dark" ? "☀" : "☾"; b.setAttribute("aria-pressed", String(t === "dark")); }
  }

  /* shell */
  function buildShell() {
    var skip = el("a", "skip"); skip.href = "#main"; skip.id = "skip";
    document.body.insertBefore(skip, document.body.firstChild);
    $("side").innerHTML = '<div class="bar"><a class="brand" href="index.html" id="brand"></a><nav id="menu"></nav>' +
      '<div class="tools"><div class="lang" id="lang" role="group"></div><button type="button" class="icon" id="theme"></button></div></div>';
    PAGES.forEach(function (p) {
      var a = el("a"); a.href = FILES[p]; a.dataset.p = p;
      if (p === page) { a.setAttribute("aria-current", "page"); }
      $("menu").appendChild(a);
    });
    LANGS.forEach(function (l) {
      var b = el("button", "", LABELS[l]); b.type = "button"; b.dataset.lang = l; b.lang = l;
      b.addEventListener("click", function () { setLang(l); });
      $("lang").appendChild(b);
    });
    $("theme").addEventListener("click", function () { setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); });
    setTheme(document.documentElement.dataset.theme || "light");
    var bar = el("div", "progress"); bar.id = "progress"; bar.setAttribute("aria-hidden", "true"); $("side").appendChild(bar);
    var up = el("button", "totop", "↑"); up.type = "button"; up.id = "totop"; up.hidden = true;
    up.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
    document.body.appendChild(up);
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    $("progress").style.width = (max > 0 ? Math.min(100, h.scrollTop / max * 100) : 0) + "%";
    $("totop").hidden = h.scrollTop < 600;
  }

  /* scroll reveal */
  function reveal() {
    var items = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (e) { e.classList.add("in"); }); return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
      }, { threshold: 0.1 });
    }
    items.forEach(function (e) { io.observe(e); });
  }

  /* renderers */
  function thumb(idx) {
    var p = window.SITE.photos[idx], img = document.createElement("img");
    img.className = "thumb"; img.src = window.SITE.imgPath + p.f; img.alt = T().galAlts[idx];
    img.style.objectPosition = p.pos || "50% 50%";
    img.addEventListener("error", function () { img.remove(); });
    return img;
  }
  function renderList(box, items) {
    box.textContent = "";
    items.forEach(function (s) { box.appendChild(el("li", "", s)); });
  }
  function renderParas(box, items) {
    box.textContent = "";
    items.forEach(function (s) { box.appendChild(el("p", "", s)); });
  }
  function renderCards(box, items) {
    box.textContent = "";
    items.forEach(function (it) {
      var more = !!it.m;
      var c = el(more ? "details" : "article", "card reveal");
      if (it.c) { c.dataset.cat = it.c; }
      var head = el(more ? "summary" : "div", "card-head");
      if (it.i) { var ic = el("span", /^[A-Z]{2}$/.test(it.i) ? "ic code" : "ic", it.i); ic.setAttribute("aria-hidden", "true"); head.appendChild(ic); }
      var tx = el("div"); tx.appendChild(el("h3", "", it.t)); tx.appendChild(el("p", "", it.d));
      if (typeof it.p === "number") { tx.appendChild(thumb(it.p)); }
      head.appendChild(tx); c.appendChild(head);
      if (more) {
        var ul = el("ul", "more"); renderList(ul, it.m); c.appendChild(ul);
        var url = it.r && window.SITE.repos && window.SITE.repos[it.r];
        if (/^https:\/\//.test(url || "")) {
          var a = el("a", "btn ghost", T().repoLink); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; c.appendChild(a);
        }
      }
      box.appendChild(c);
    });
  }
  function renderTl(box, items) {
    box.textContent = "";
    items.forEach(function (it) {
      var li = el("li", "reveal"); li.appendChild(el("span", "stage", it.y));
      li.appendChild(el("h3", "", it.t)); li.appendChild(el("p", "", it.d));
      if (typeof it.p === "number") { li.appendChild(thumb(it.p)); }
      box.appendChild(li);
    });
  }
  function renderTabs() {
    var tabs = $("skill-tabs"); if (!tabs) { return; }
    var t = T(), n = t.skillTabs.length, idx = Math.min(tabIdx, n - 1);
    tabs.textContent = ""; tabs.setAttribute("aria-label", t.skillsH);
    t.skillTabs.forEach(function (s, i) {
      var b = el("button", "pill", s.k); b.type = "button"; b.id = "tab-" + i;
      b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(i === idx));
      b.setAttribute("aria-controls", "skill-panel"); b.tabIndex = i === idx ? 0 : -1;
      b.addEventListener("click", function () { tabIdx = i; renderTabs(); });
      b.addEventListener("keydown", function (e) {
        var j = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i + n - 1) % n : -1;
        if (j > -1) { e.preventDefault(); tabIdx = j; renderTabs(); $("tab-" + j).focus(); }
      });
      tabs.appendChild(b);
    });
    var panel = $("skill-panel"); panel.setAttribute("aria-labelledby", "tab-" + idx);
    var g = el("div", "grid"); renderCards(g, t.skillTabs[idx].items);
    panel.textContent = ""; panel.appendChild(g); reveal();
  }
  function applyFilter(box) {
    var c = filterState[box.id] || "all";
    $(box.dataset.target).querySelectorAll("[data-cat]").forEach(function (e) { e.hidden = !(c === "all" || e.dataset.cat === c); });
  }
  function renderFilters(box) {
    var cats = box.dataset.cats.split(","), labels = T()[box.dataset.labels];
    box.textContent = ""; box.setAttribute("aria-label", T().filterLabel);
    cats.forEach(function (c, i) {
      var b = el("button", "pill", labels[i]); b.type = "button";
      b.setAttribute("aria-pressed", String((filterState[box.id] || "all") === c));
      b.addEventListener("click", function () { filterState[box.id] = c; renderFilters(box); });
      box.appendChild(b);
    });
    applyFilter(box);
  }
  function startRoles() {
    var r = $("role"); if (!r) { return; }
    var roles = T().roles, i = 0; clearInterval(roleTimer); r.textContent = roles[0];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
    roleTimer = setInterval(function () {
      i = (i + 1) % roles.length; r.classList.remove("in"); void r.offsetWidth;
      r.textContent = roles[i]; r.classList.add("in");
    }, 3000);
  }

  function renderPhrases() {
    var box = $("phrase"); if (!box) { return; }
    var p = window.SITE.phrases[phraseIdx];
    box.textContent = "";
    function col(name, word, lng, sub) {
      var c = el("div", "ph-col"); c.appendChild(el("span", "ph-lang", name));
      var w = el("p", "ph-word", word); w.lang = lng; c.appendChild(w);
      if (sub) { c.appendChild(el("p", "ph-rom", sub)); }
      box.appendChild(c);
    }
    col("한국어", p.ko, "ko", p.rom); col("Türkçe", p.tr, "tr", "");
    box.appendChild(el("p", "ph-mean", T().phraseMeans[phraseIdx]));
    $("phrase-next").textContent = T().phraseNext;
  }

  /* images and gallery */
  function updateNote() {
    var n = $("gal-note"); if (!n) { return; }
    n.textContent = T().galMissing; n.hidden = !document.querySelector(".tile.missing");
  }
  function watch(img, box) {
    function miss() { box.classList.add("missing"); if (box.type === "button") { box.disabled = true; } updateNote(); }
    img.addEventListener("error", miss);
    if (img.complete && img.naturalWidth === 0) { miss(); }
  }
  function renderGallery() {
    var g = $("grid"); if (!g) { return; }
    g.textContent = "";
    window.SITE.photos.forEach(function (p, i) {
      var cap = T().galCaps[i], b = el("button", "tile reveal"); b.type = "button"; b.dataset.cat = p.a;
      var img = document.createElement("img"); img.src = window.SITE.imgPath + p.f; img.alt = T().galAlts[i]; img.style.objectPosition = p.pos || "50% 50%";
      watch(img, b); b.appendChild(img); b.appendChild(el("span", "cap", cap));
      b.addEventListener("click", function () {
        if (b.classList.contains("missing")) { return; }
        lbList = Array.prototype.filter.call(g.querySelectorAll(".tile"), function (x) { return !x.hidden && !x.classList.contains("missing"); });
        showLb(lbList.indexOf(b)); $("lb").showModal();
      });
      g.appendChild(b);
    });
    updateNote();
  }
  function buildLb() {
    var d = el("dialog"); d.id = "lb";
    d.innerHTML = '<figure><img id="lb-img" alt=""><figcaption id="lb-cap"></figcaption></figure>' +
      '<div class="lb-bar"><button type="button" class="btn ghost" id="lb-prev"></button><button type="button" class="btn" id="lb-close"></button><button type="button" class="btn ghost" id="lb-next"></button></div>';
    document.body.appendChild(d);
    $("lb-close").addEventListener("click", function () { d.close(); });
    $("lb-prev").addEventListener("click", function () { showLb(lbPos - 1); });
    $("lb-next").addEventListener("click", function () { showLb(lbPos + 1); });
    d.addEventListener("click", function (e) { if (e.target === d) { d.close(); } });
    d.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    d.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) { showLb(lbPos + (dx < 0 ? 1 : -1)); }
    }, { passive: true });
    d.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { showLb(lbPos - 1); } else if (e.key === "ArrowRight") { showLb(lbPos + 1); }
    });
  }
  function showLb(i) {
    var n = lbList.length; lbPos = (i + n) % n;
    var img = lbList[lbPos].querySelector("img");
    $("lb-img").src = img.src; $("lb-img").alt = img.alt; $("lb-cap").textContent = lbList[lbPos].querySelector(".cap").textContent;
  }

  /* contact */
  function checkField(id) {
    var r = RULES[id], ok = r[0]($(id).value.trim());
    $(r[1]).textContent = ok ? "" : T()[r[2]]; $(id).setAttribute("aria-invalid", String(!ok));
    return ok;
  }
  function updateCount() {
    var c = $("count"); if (c) { c.textContent = T().counter + " " + $("f-msg").value.trim().length + " / 10+"; }
  }
  function copyText(text, btn, label) {
    if (!navigator.clipboard) { return; }
    navigator.clipboard.writeText(text).then(function () {
      btn.textContent = T().copied; setTimeout(function () { btn.textContent = T()[label]; }, 1800);
    }, function () { /* clipboard denied: text stays visible for manual copy */ });
  }
  function showResult(pre) {
    var email = window.SITE.email;
    $("res-pre").textContent = pre; $("res-note").textContent = email ? T().resMail : T().resNoMail;
    $("res-copy").textContent = T().copy; $("result").hidden = false;
  }
  function initForm() {
    var f = $("form"); if (!f) { return; }
    Object.keys(RULES).forEach(function (id) {
      $(id).addEventListener("blur", function () { checkField(id); });
      $(id).addEventListener("input", function () { if ($(id).getAttribute("aria-invalid") === "true") { checkField(id); } updateCount(); });
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = Object.keys(RULES).map(checkField).every(Boolean);
      if (!ok) { $("result").hidden = true; return; }
      var n = $("f-name").value.trim(), m = $("f-email").value.trim(), g = $("f-msg").value.trim();
      lastPre = g + "\n\n" + n + " <" + m + ">"; showResult(lastPre);
      if (window.SITE.email) {
        location.href = "mailto:" + window.SITE.email + "?subject=" + encodeURIComponent("Website message from " + n) + "&body=" + encodeURIComponent(lastPre);
      }
    });
    $("res-copy").addEventListener("click", function () { copyText(lastPre, $("res-copy"), "copy"); });
    $("copy").addEventListener("click", function () { copyText(window.SITE.email, $("copy"), "copy"); });
  }

  /* language */
  function setLang(l) {
    lang = l; put("lang", l);
    var t = T();
    document.documentElement.lang = l; document.title = t.titles[page];
    document.querySelector('meta[name="description"]').content = t.desc[page];
    $("brand").textContent = t.name; $("skip").textContent = t.skip; $("foot").textContent = t.name + " | " + t.sub;
    $("menu").setAttribute("aria-label", t.menuLabel); $("lang").setAttribute("aria-label", t.langLabel); $("theme").setAttribute("aria-label", t.theme);
    document.querySelectorAll("#menu a").forEach(function (a) { a.textContent = t.nav[a.dataset.p]; });
    document.querySelectorAll("#lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === l)); });
    document.querySelectorAll("[data-i18n]").forEach(function (e) { e.textContent = t[e.dataset.i18n]; });
    document.querySelectorAll("[data-i18n-list]").forEach(function (e) { renderList(e, t[e.dataset.i18nList]); });
    document.querySelectorAll("[data-i18n-paras]").forEach(function (e) { renderParas(e, t[e.dataset.i18nParas]); });
    document.querySelectorAll("[data-i18n-cards]").forEach(function (e) { renderCards(e, t[e.dataset.i18nCards]); });
    document.querySelectorAll("[data-i18n-tl]").forEach(function (e) { renderTl(e, t[e.dataset.i18nTl]); });
    var ph = $("ph"); if (ph) { ph.alt = t.altProfile; }
    var cp = $("c-ph"); if (cp) { cp.alt = t.altProfile; }
    document.querySelectorAll("[data-link]").forEach(function (a) {
      var u = window.SITE[a.dataset.link], ok = /^https:\/\//.test(u || "");
      a.hidden = !ok;
      if (ok) { a.href = u; a.closest("[data-links]").hidden = false; }
    });
    if ($("mailrow") && window.SITE.email) { $("mail").textContent = window.SITE.email; $("copy").textContent = t.copy; $("mailrow").hidden = false; }
    if ($("lb")) { $("lb-close").textContent = t.lbClose; $("lb-prev").textContent = t.lbPrev; $("lb-next").textContent = t.lbNext; }
    $("totop").setAttribute("aria-label", t.toTop); $("totop").title = t.toTop;
    renderGallery(); renderTabs(); renderPhrases(); startRoles();
    document.querySelectorAll(".filters").forEach(renderFilters);
    if ($("form")) {
      Object.keys(RULES).forEach(function (id) { $(RULES[id][1]).textContent = ""; $(id).removeAttribute("aria-invalid"); });
      $("result").hidden = true; updateCount();
    }
    reveal();
  }
  function initialLang() {
    var q = new URLSearchParams(location.search).get("lang"), s = get("lang");
    return LANGS.indexOf(q) > -1 ? q : (LANGS.indexOf(s) > -1 ? s : "kk");
  }

  buildShell(); initForm();
  if ($("phrase-next")) { $("phrase-next").addEventListener("click", function () { phraseIdx = (phraseIdx + 1) % window.SITE.phrases.length; renderPhrases(); }); }
  if (page === "gallery") { buildLb(); }
  var cph = $("c-ph"); if (cph) { cph.addEventListener("error", function () { cph.remove(); }); }
  var hero = $("hero-photo"); if (hero) { watch($("ph"), hero); }
  setLang(initialLang());
})();
