// DanaRumah — app: hash router, event wiring, chart drawing after render.
// No framework, no network: everything runs from these files alone.

let state = loadState();
let txFilter = { q: "", cat: "all", type: "all" };

const ROUTES = {
  "/": { title: "Dashboard", render: renderDashboard },
  "/transaksi": { title: "Transaksi", render: (s) => renderTransactions(s, txFilter) },
  "/anggaran": { title: "Anggaran", render: renderBudgets },
  "/tabungan": { title: "Tabungan", render: renderGoals },
  "/laporan": { title: "Laporan", render: renderReports },
};

function currentRoute() {
  const hash = location.hash.replace(/^#/, "") || "/";
  return ROUTES[hash] ? hash : "/";
}

function drawCharts(route) {
  if (route === "/") {
    const canvas = document.getElementById("donut");
    if (canvas) {
      const t = totals(state);
      const slices = CATEGORIES.map((c) => ({ label: c.name, value: t.byCat[c.id], color: c.color }));
      drawDonut(canvas, slices);
    }
  }
  if (route === "/laporan") {
    const trend = document.getElementById("trend");
    if (trend) drawTrendBars(trend, MONTHLY);
    const catbars = document.getElementById("catbars");
    if (catbars) {
      const t = totals(state);
      const rows = CATEGORIES.map((c) => ({
        label: c.name, value: t.byCat[c.id], color: c.color, budget: state.budgets[c.id],
      })).sort((a, b) => b.value - a.value);
      drawCategoryBars(catbars, rows);
    }
  }
}

function render() {
  const route = currentRoute();
  const view = document.getElementById("view");
  view.innerHTML = ROUTES[route].render(state);
  document.querySelectorAll("nav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#" + route);
  });
  document.title = "DanaRumah — " + ROUTES[route].title;
  drawCharts(route);
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

function formValues(form) {
  const out = {};
  new FormData(form).forEach((v, k) => { out[k] = typeof v === "string" ? v.trim() : v; });
  return out;
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.getAttribute("data-action");
  if (action === "delete-tx") {
    const id = Number(btn.getAttribute("data-id"));
    state.transactions = state.transactions.filter((t) => t.id !== id);
    rerender();
  }
  if (action === "reset-data") {
    if (window.confirm("Kembalikan semua data ke contoh awal November 2026?")) {
      state = resetState();
      txFilter = { q: "", cat: "all", type: "all" };
      rerender();
    }
  }
});

document.addEventListener("submit", (e) => {
  const form = e.target;
  e.preventDefault();
  if (form.id === "add-form") {
    const v = formValues(form);
    const amount = Number(v.amount);
    if (!v.desc || !amount || amount <= 0) return;
    state.transactions.push({
      id: state.nextId++,
      date: v.date || "2026-11-26",
      desc: v.desc,
      cat: v.cat,
      type: v.type,
      amount,
    });
    rerender();
    return;
  }
  if (form.id === "filter-form") {
    const v = formValues(form);
    txFilter = { q: v.q || "", cat: v.cat || "all", type: v.type || "all" };
    render();
    return;
  }
  if (form.id === "goal-form") {
    const v = formValues(form);
    const target = Number(v.target);
    const saved = Number(v.saved) || 0;
    if (!v.name || !target || target <= 0) return;
    state.goals.push({
      id: "g" + Date.now(),
      name: v.name,
      note: v.note || "Tujuan baru",
      target,
      saved: Math.min(saved, target),
    });
    rerender();
    return;
  }
  const action = form.getAttribute("data-action");
  if (action === "edit-budget") {
    const v = formValues(form);
    const limit = Number(v.limit);
    if (Number.isNaN(limit) || limit < 0) return;
    state.budgets[form.getAttribute("data-cat")] = limit;
    rerender();
    return;
  }
  if (action === "add-to-goal") {
    const v = formValues(form);
    const amount = Number(v.amount);
    if (!amount || amount <= 0) return;
    const goal = state.goals.find((g) => g.id === form.getAttribute("data-id"));
    if (goal) goal.saved = Math.min(goal.target, goal.saved + amount);
    rerender();
  }
});

window.addEventListener("hashchange", render);
window.addEventListener("resize", () => drawCharts(currentRoute()));

render();
