(() => {
  const EVENTS = [
    {
      day: "2026-04-14",
      start: "09:00",
      end: "09:45",
      stage: "Main Stage",
      eixo: "Product Strategy",
      tipo: "KEYNOTE",
      titulo: "Opening the Platform Roadmap",
      mediacao: { nome: "MODERATOR_NAME", cargo: "Program Lead" },
      participantes: [
        { nome: "SPEAKER_NAME", cargo: "Head of Product" },
        { nome: "SPEAKER_NAME", cargo: "Engineering Manager" }
      ],
      sinopse: "A sample opening session that frames the event theme, sets the agenda and introduces the technical tracks.",
      libras: true,
      audiodescricao: false
    },
    {
      day: "2026-04-14",
      start: "10:15",
      end: "11:00",
      stage: "Workshop Room",
      eixo: "Systems Design",
      tipo: "WORKSHOP",
      titulo: "Designing for Graceful Failure",
      mediacao: null,
      participantes: [
        { nome: "FACILITATOR_NAME", cargo: "Staff Engineer" }
      ],
      sinopse: "A practical workshop about failure modes, fallback UX and layered resilience in modern web applications.",
      libras: false,
      audiodescricao: false
    },
    {
      day: "2026-04-14",
      start: "11:15",
      end: "12:00",
      stage: "Main Stage",
      eixo: "Accessibility",
      tipo: "PANEL",
      titulo: "Accessible Interfaces at Scale",
      mediacao: { nome: "MODERATOR_NAME", cargo: "Accessibility Specialist" },
      participantes: [
        { nome: "PANELIST_NAME", cargo: "Design Systems Lead" },
        { nome: "PANELIST_NAME", cargo: "Frontend Architect" }
      ],
      sinopse: "A discussion about shipping inclusive experiences without slowing down product teams.",
      libras: true,
      audiodescricao: false
    },
    {
      day: "2026-04-15",
      start: "09:30",
      end: "10:15",
      stage: "Main Stage",
      eixo: "Growth",
      tipo: "CASE STUDY",
      titulo: "Activation Loops That Actually Convert",
      mediacao: null,
      participantes: [
        { nome: "SPEAKER_NAME", cargo: "Growth Product Manager" }
      ],
      sinopse: "A sample case study on experimentation, lifecycle messaging and retention-focused onboarding.",
      libras: false,
      audiodescricao: false
    },
    {
      day: "2026-04-15",
      start: "10:30",
      end: "11:15",
      stage: "Demo Area",
      eixo: "Operations",
      tipo: "LIVE DEMO",
      titulo: "Operational Dashboards for Event Teams",
      mediacao: { nome: "HOST_NAME", cargo: "Operations Designer" },
      participantes: [
        { nome: "OPERATOR_NAME", cargo: "Technical Producer" }
      ],
      sinopse: "A live demo of a lightweight operations board that tracks attendance, room readiness and check-in flow.",
      libras: false,
      audiodescricao: false
    },
    {
      day: "2026-04-15",
      start: "11:30",
      end: "12:15",
      stage: "Workshop Room",
      eixo: "Accessibility",
      tipo: "CLINIC",
      titulo: "Content Review Clinic",
      mediacao: null,
      participantes: [
        { nome: "SPECIALIST_NAME", cargo: "Content Strategist" },
        { nome: "SPECIALIST_NAME", cargo: "Accessibility Reviewer" }
      ],
      sinopse: "Hands-on feedback for teams refining copy, hierarchy and semantic structure before launch.",
      libras: true,
      audiodescricao: false
    }
  ];

  const EVENT_DAYS = ["2026-04-14", "2026-04-15"];
  const ACESS_LABELS = { libras: "Libras" };
  const ACESS_ICONS = {
    libras: `<svg class="acess-item-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 11V5a2 2 0 0 1 4 0v3"/><path d="M11 8V4a2 2 0 0 1 4 0v4"/><path d="M15 8a2 2 0 0 1 4 0v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6v-3a2 2 0 0 1 4 0v1"/><path d="M7 11V7a2 2 0 0 1 4 0"/></svg>`
  };

  const state = {
    day: EVENT_DAYS[0],
    stage: "__all__",
    eixos: new Set(),
    acess: new Set(),
    q: ""
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const dayTabs = $$(".day-tab");
  const stageSelect = $("#stageSelect");
  const eixosWrap = $("#eixosWrap");
  const acessWrap = $("#acessWrap");
  const searchInput = $("#searchInput");
  const searchClear = $("#searchClear");
  const resultCount = $("#resultCount");
  const listWrap = $("#listWrap");
  const activeFiltersTag = $("#activeFiltersTag");
  const nowBtn = $("#nowBtn");

  function safe(value) {
    return String(value == null ? "" : value);
  }

  function escapeHtml(value) {
    return safe(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function uniq(values) {
    return Array.from(new Set(values.filter(Boolean)));
  }

  function formatDay(day) {
    if (day === "2026-04-14") return "14/04";
    if (day === "2026-04-15") return "15/04";
    return day;
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function nowTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function isNow(eventItem) {
    return eventItem.day === todayIso() && nowTime() >= eventItem.start && nowTime() < eventItem.end;
  }

  function matchesQuery(eventItem, query) {
    if (!query) return true;
    const haystack = [
      eventItem.titulo,
      eventItem.sinopse,
      eventItem.stage,
      eventItem.eixo,
      eventItem.tipo,
      eventItem.mediacao?.nome,
      eventItem.mediacao?.cargo,
      ...(eventItem.participantes || []).flatMap((person) => [person.nome, person.cargo])
    ].map(safe).join(" ").toLowerCase();
    return haystack.includes(query.toLowerCase());
  }

  function filterEvents() {
    return EVENTS
      .filter((eventItem) => eventItem.day === state.day)
      .filter((eventItem) => state.stage === "__all__" || eventItem.stage === state.stage)
      .filter((eventItem) => state.eixos.size === 0 || state.eixos.has(eventItem.eixo))
      .filter((eventItem) => state.acess.size === 0 || Array.from(state.acess).every((key) => eventItem[key]))
      .filter((eventItem) => matchesQuery(eventItem, state.q.trim()))
      .sort((a, b) => a.start.localeCompare(b.start) || a.titulo.localeCompare(b.titulo));
  }

  function renderPersonCard(person) {
    return `<li class="person"><div class="person-name">${escapeHtml(person.nome)}</div>${person.cargo ? `<div class="person-cargo">${escapeHtml(person.cargo)}</div>` : ""}</li>`;
  }

  function renderPanels(eventItem) {
    const panels = [];

    if (eventItem.sinopse) {
      panels.push(`
        <div class="ev-panel ev-panel--full">
          <h3 class="ev-panel-title">Overview</h3>
          <p class="ev-sinopse">${escapeHtml(eventItem.sinopse)}</p>
        </div>`);
    }

    if (eventItem.participantes?.length) {
      panels.push(`
        <div class="ev-panel ev-panel--participantes">
          <h3 class="ev-panel-title">Participants</h3>
          <ul class="people-list${eventItem.participantes.length >= 4 ? " people-list--large" : ""}">
            ${eventItem.participantes.map(renderPersonCard).join("")}
          </ul>
        </div>`);
    }

    if (eventItem.mediacao) {
      panels.push(`
        <div class="ev-panel ev-panel--mediacao">
          <h3 class="ev-panel-title">Moderation</h3>
          <ul class="people-list">
            <li class="person">
              <div class="person-name">${escapeHtml(eventItem.mediacao.nome)}</div>
              ${eventItem.mediacao.cargo ? `<div class="person-cargo">${escapeHtml(eventItem.mediacao.cargo)}</div>` : ""}
            </li>
          </ul>
        </div>`);
    }

    if (eventItem.libras) {
      panels.push(`
        <div class="ev-panel ev-panel--full">
          <h3 class="ev-panel-title">Accessibility</h3>
          <ul class="acess-list">
            <li class="acess-item acess-item--libras">${ACESS_ICONS.libras} Interpretation in Libras</li>
          </ul>
        </div>`);
    }

    return panels.join("");
  }

  function updateActiveFiltersTag() {
    const parts = [];
    if (state.stage !== "__all__") parts.push("stage");
    if (state.eixos.size) parts.push(`${state.eixos.size} track${state.eixos.size > 1 ? "s" : ""}`);
    if (state.acess.size) parts.push(Array.from(state.acess).map((item) => ACESS_LABELS[item]).join(", "));
    if (state.q.trim()) parts.push(`"${state.q.trim()}"`);

    if (parts.length) {
      activeFiltersTag.hidden = false;
      activeFiltersTag.textContent = parts.join(" · ");
    } else {
      activeFiltersTag.hidden = true;
    }
  }

  function render() {
    updateActiveFiltersTag();
    const items = filterEvents();
    const totalForDay = EVENTS.filter((eventItem) => eventItem.day === state.day).length;

    resultCount.textContent = items.length === totalForDay
      ? `${items.length} session${items.length === 1 ? "" : "s"} · ${formatDay(state.day)}`
      : `${items.length} of ${totalForDay} sessions · ${formatDay(state.day)}`;

    nowBtn.hidden = !items.some(isNow);

    if (!items.length) {
      listWrap.innerHTML = `
        <div class="empty-state" role="status">
          <div class="empty-state-icon">🔎</div>
          <p class="empty-state-msg">No sessions match the current filters.</p>
        </div>`;
      return;
    }

    listWrap.innerHTML = items.map((eventItem) => {
      const panels = renderPanels(eventItem);
      const hasPanels = panels.trim().length > 0;
      const now = isNow(eventItem);
      return `
        <details class="event-card${now ? " is-now" : ""}"${now && hasPanels ? " open" : ""}>
          <summary class="event-summary">
            <div class="ev-time" aria-label="Time ${escapeHtml(eventItem.start)} to ${escapeHtml(eventItem.end)}">
              <span class="ev-time-start">${escapeHtml(eventItem.start)}</span>
              <span class="ev-time-sep" aria-hidden="true"></span>
              <span class="ev-time-end">${escapeHtml(eventItem.end)}</span>
            </div>
            <div class="ev-main">
              <div class="ev-title">${escapeHtml(eventItem.titulo)}</div>
              ${eventItem.mediacao ? `<div class="ev-mediador"><span class="ev-mediador-label">Host</span> ${escapeHtml(eventItem.mediacao.nome)}</div>` : ""}
              <div class="ev-meta">
                ${eventItem.tipo ? `<span class="badge badge-tipo">${escapeHtml(eventItem.tipo)}</span>` : ""}
                ${eventItem.eixo ? `<span class="badge badge-eixo">${escapeHtml(eventItem.eixo)}</span>` : ""}
                ${eventItem.stage ? `<span class="badge badge-stage">${escapeHtml(eventItem.stage)}</span>` : ""}
                ${now ? `<span class="badge badge-now">● Now</span>` : ""}
                ${eventItem.libras ? `<span class="badge badge-libras">${ACESS_ICONS.libras} Libras</span>` : ""}
              </div>
            </div>
            <div class="ev-chev${hasPanels ? "" : " is-empty"}" aria-hidden="true">${hasPanels ? `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>` : ""}</div>
          </summary>
          ${hasPanels ? `<div class="ev-body"><div class="ev-panels">${panels}</div></div>` : ""}
        </details>`;
    }).join("");
  }

  function buildControls() {
    uniq(EVENTS.map((eventItem) => eventItem.stage)).sort().forEach((stage) => {
      const option = document.createElement("option");
      option.value = stage;
      option.textContent = stage;
      stageSelect.appendChild(option);
    });

    uniq(EVENTS.map((eventItem) => eventItem.eixo)).sort().forEach((eixo) => {
      const label = document.createElement("label");
      label.className = "filter-chip chip-eixo";
      label.innerHTML = `<input type="checkbox" data-eixo="${escapeHtml(eixo)}"><span>${escapeHtml(eixo)}</span>`;
      eixosWrap.appendChild(label);
    });

    ["libras"].forEach((key) => {
      if (!EVENTS.some((eventItem) => eventItem[key])) return;
      const label = document.createElement("label");
      label.className = "filter-chip chip-acess";
      label.innerHTML = `<input type="checkbox" data-acess="${key}"><span>${ACESS_LABELS[key]}</span>`;
      acessWrap.appendChild(label);
    });
  }

  function bindEvents() {
    dayTabs.forEach((button) => {
      button.addEventListener("click", () => {
        state.day = button.dataset.day;
        dayTabs.forEach((item) => {
          const active = item === button;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-selected", active ? "true" : "false");
        });
        render();
      });
    });

    stageSelect.addEventListener("change", () => {
      state.stage = stageSelect.value;
      render();
    });

    eixosWrap.addEventListener("change", (event) => {
      const checkbox = event.target;
      if (!(checkbox instanceof HTMLInputElement)) return;
      const eixo = checkbox.dataset.eixo;
      if (!eixo) return;
      checkbox.checked ? state.eixos.add(eixo) : state.eixos.delete(eixo);
      render();
    });

    acessWrap.addEventListener("change", (event) => {
      const checkbox = event.target;
      if (!(checkbox instanceof HTMLInputElement)) return;
      const accessKey = checkbox.dataset.acess;
      if (!accessKey) return;
      checkbox.checked ? state.acess.add(accessKey) : state.acess.delete(accessKey);
      render();
    });

    $("#eixosAll").addEventListener("click", () => {
      state.eixos = new Set(uniq(EVENTS.map((eventItem) => eventItem.eixo)));
      eixosWrap.querySelectorAll("input").forEach((input) => { input.checked = true; });
      render();
    });

    $("#eixosNone").addEventListener("click", () => {
      state.eixos = new Set();
      eixosWrap.querySelectorAll("input").forEach((input) => { input.checked = false; });
      render();
    });

    $("#acessAll").addEventListener("click", () => {
      state.acess = new Set(["libras"]);
      acessWrap.querySelectorAll("input").forEach((input) => { input.checked = true; });
      render();
    });

    $("#acessNone").addEventListener("click", () => {
      state.acess = new Set();
      acessWrap.querySelectorAll("input").forEach((input) => { input.checked = false; });
      render();
    });

    searchInput.addEventListener("input", () => {
      state.q = searchInput.value;
      searchClear.hidden = !searchInput.value;
      render();
    });

    searchClear.addEventListener("click", () => {
      searchInput.value = "";
      state.q = "";
      searchClear.hidden = true;
      render();
      searchInput.focus();
    });

    nowBtn.addEventListener("click", () => {
      const current = listWrap.querySelector(".event-card.is-now");
      if (!current) return;
      current.open = true;
      current.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  $("#year").textContent = new Date().getFullYear();
  buildControls();
  bindEvents();
  render();
})();
