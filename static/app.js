import { ui } from "./ui.js";

const state = {
  offset: 0,
  limit: 50,
  initialised: false,
  controller: null,
  searchTimer: null,
  adviceRequest: null,
  detailRequest: null,
};

bindEvents();
refresh({ includeDiagnostics: true });

function bindEvents() {
  document.querySelector("#recommend").addEventListener("click", recommend);
  ui.search.addEventListener("keydown", event => {
    if (event.key === "Enter") recommend();
  });
  ui.search.addEventListener("input", () => {
    clearAdvice();
    clearTimeout(state.searchTimer);
    state.searchTimer = setTimeout(() => resetAndRefresh(), 180);
  });
  ui.type.addEventListener("change", resetAndRefresh);
  ui.risk.addEventListener("change", resetAndRefresh);
  ui.reset.addEventListener("click", () => {
    clearAdvice();
    ui.search.value = "";
    ui.type.value = "";
    ui.risk.value = "";
    resetAndRefresh();
  });
  ui.retry.addEventListener("click", () => refresh({ includeDiagnostics: true }));
  ui.previous.addEventListener("click", () => {
    state.offset = Math.max(0, state.offset - state.limit);
    refresh();
  });
  ui.next.addEventListener("click", () => {
    state.offset += state.limit;
    refresh();
  });
  ui.compare.addEventListener("click", compareHosts);
}

function resetAndRefresh() {
  state.offset = 0;
  refresh();
}

async function refresh(options = {}) {
  state.controller?.abort();
  state.controller = new AbortController();
  ui.showNotice("Loading capability evidence…");
  ui.setPaginationDisabled(true);

  try {
    const request = fetch(`/api/inventory?${inventoryParameters()}`, { signal: state.controller.signal });
    const diagnosticsRequest = options.includeDiagnostics ? fetch("/api/diagnostics") : null;
    const response = await request;
    if (!response.ok) throw new Error("The inventory request was rejected.");
    const inventory = await response.json();

    if (!state.initialised) {
      ui.configureInventory(inventory);
      state.initialised = true;
    } else {
      ui.renderSummary(inventory);
    }
    ui.renderPage(inventory.page, selectArtifact);
    ui.hideNotice();

    if (diagnosticsRequest) {
      const diagnosticsResponse = await diagnosticsRequest;
      if (!diagnosticsResponse.ok) throw new Error("The diagnostics request was rejected.");
      ui.renderDiagnostics(await diagnosticsResponse.json());
    }
  } catch (error) {
    if (error.name === "AbortError") return;
    ui.showNotice(error.message || "Capability evidence could not be loaded.", { error: true, retry: true });
    ui.renderLoadFailure();
  }
}

function clearAdvice() {
  state.adviceRequest?.abort();
  document.querySelector("#advice").replaceChildren();
}

async function recommend() {
  clearAdvice();
  const panel = document.querySelector("#advice");
  const outcome = ui.search.value.trim();
  if (!outcome) {
    panel.textContent = "Enter a specific task and target in the search box first.";
    ui.search.focus();
    return;
  }
  const controller = new AbortController();
  state.adviceRequest = controller;
  try {
    const response = await fetch("/api/recommend?" + new URLSearchParams({ q: outcome }), { signal: controller.signal });
    if (!response.ok) throw new Error();
    const report = await response.json();
    if (controller.signal.aborted) return;
    const candidate = report.recommendation;
    const add = (tag, text) => {
      const element = document.createElement(tag);
      element.textContent = text;
      panel.append(element);
      return element;
    };
    add("h2", candidate ? "Suggested: " + candidate.artifact.name : "No recommendation");
    if (candidate) {
      add("p", candidate.artifact.description || "No description supplied.");
      add("p", "Match: " + report.confidence + " · Evidence: " + candidate.matchedMeaningfulTerms.join(", "));
      add("p", "Requested: " + report.requiredAuthority.class + " · Candidate: " + candidate.authority + " · Alignment: " + candidate.authorityAlignment);
      add("p", "Dependencies: " + (candidate.artifact.dependencies?.join(", ") || "unknown"));
    }
    add("p", report.coverage.limitation);
    add("p", report.nextSafeStep);
    if (candidate) add("button", "Inspect evidence").addEventListener("click", () => selectArtifact(candidate.artifact.id));
  } catch (error) {
    if (!controller.signal.aborted) panel.textContent = "Advice unavailable. Check the local server and try again.";
  }
}

async function selectArtifact(id) {
  state.detailRequest?.abort();
  const controller = new AbortController();
  state.detailRequest = controller;
  ui.renderDetailLoading();
  try {
    const response = await fetch(`/api/artifact?id=${encodeURIComponent(id)}`, { signal: controller.signal });
    if (!response.ok) throw new Error("Capability detail is unavailable.");
    const detail = await response.json();
    if (controller.signal.aborted) return;
    ui.renderDetails(detail);
    ui.detailsTitle.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 980px)").matches) {
      ui.details.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (error) {
    if (!controller.signal.aborted) ui.renderDetailError(error.message);
  }
}

async function compareHosts() {
  const left = ui.leftHost.value;
  const right = ui.rightHost.value;
  if (!left || !right || left === right) return ui.renderHostDiffError("Choose two different hosts.");
  ui.renderHostDiffLoading();
  try {
    const response = await fetch(`/api/diff?left=${encodeURIComponent(left)}&right=${encodeURIComponent(right)}`);
    if (!response.ok) throw new Error("Host comparison is unavailable.");
    ui.renderHostDiff(await response.json());
  } catch (error) {
    ui.renderHostDiffError(error.message);
  }
}

function inventoryParameters() {
  return new URLSearchParams({
    q: ui.search.value.trim(),
    type: ui.type.value,
    risk: ui.risk.value,
    offset: String(state.offset),
    limit: String(state.limit),
  });
}
