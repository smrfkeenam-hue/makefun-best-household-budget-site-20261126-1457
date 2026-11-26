// DanaRumah — views: one render function per page. Every page is plain
// HTML built from live state, so any change (add, delete, edit) re-renders
// the totals, bars and charts with it. Controls are wired in app.js.

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function progressClass(pct) {
  if (pct > 100) return "over";
  if (pct >= 80) return "warn";
  return "ok";
}

function summaryCards(t, state) {
  const savedPct = t.income > 0 ? Math.round((t.remaining / t.income) * 100) : 0;
  return (
    '<section class="cards">' +
    card("Pemasukan November", formatIDR(t.income), "Gaji + freelance", "in") +
    card("Pengeluaran November", formatIDR(t.spending), "Dari " + t.count + " transaksi", "out") +
    card("Sisa Uang", formatIDR(t.remaining), savedPct + "% dari pemasukan ditabung", "left") +
    card("Total Anggaran", formatIDR(totalBudget(state)), "10 kategori belanja", "budget") +
    "</section>"
  );
}

function card(label, value, note, kind) {
  return (
    '<div class="card stat ' + kind + '">' +
    "<div class=\"stat-label\">" + label + "</div>" +
    "<div class=\"stat-value\">" + value + "</div>" +
    "<div class=\"stat-note\">" + note + "</div>" +
    "</div>"
  );
}

function renderDashboard(state) {
  const t = totals(state);
  t.count = state.transactions.filter((x) => x.type === "out").length;
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: t.byCat[c.id], color: c.color })).filter((s) => s.value > 0);
  const legend = slices
    .map((s) => {
      const pct = Math.round((s.value / t.spending) * 100);
      return (
        '<li><span class="dot" style="background:' + s.color + '"></span>' +
        "<span>" + s.label + "</span><b>" + formatShort(s.value) + " · " + pct + "%</b></li>"
      );
    })
    .join("");
  const topBudgets = CATEGORIES.map((c) => ({ c, spent: t.byCat[c.id], limit: state.budgets[c.id] }))
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5)
    .map((row) => budgetRow(row.c, row.spent, row.limit, false))
    .join("");
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6)
    .map((tx) => txRow(tx))
    .join("");
  const goalSnap = state.goals
    .map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return (
        '<li><span>' + esc(g.name) + "</span>" +
        '<span class="bar"><i class="' + progressClass(pct) + '" style="width:' + Math.min(100, pct) + '%"></i></span>' +
        "<b>" + pct + "%</b></li>"
      );
    })
    .join("");

  return (
    '<h1>Dashboard <span class="month">November 2026</span></h1>' +
    '<p class="lede">Keluarga Santoso · 4 orang · Jakarta. Pemasukan bulan ini Rp 18,5 jt, ' +
    "pengeluaran Rp 12,42 jt — sisa Rp 6,08 jt masuk tabungan.</p>" +
    summaryCards(t, state) +
    '<div class="grid-2">' +
    '<section class="panel"><h2>Pengeluaran per kategori</h2>' +
    '<div class="chart-wrap"><canvas id="donut"></canvas></div>' +
    '<ul class="legend">' + legend + "</ul></section>" +
    '<section class="panel"><h2>Anggaran terbesar terpakai</h2>' + topBudgets +
    '<p><a class="link" href="#/anggaran">Lihat semua anggaran →</a></p>' +
    "<h2>Tabungan</h2><ul class=\"goals-mini\">" + goalSnap + "</ul>" +
    '<p><a class="link" href="#/tabungan">Lihat semua tabungan →</a></p></section>' +
    "</div>" +
    '<section class="panel"><h2>Transaksi terbaru</h2><ul class="tx-list">' + recent + "</ul>" +
    '<p><a class="link" href="#/transaksi">Lihat semua transaksi →</a></p></section>'
  );
}

function budgetRow(c, spent, limit, editable) {
  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const left = limit - spent;
  let html =
    '<div class="budget-row"><div class="budget-head">' +
    '<span class="dot" style="background:' + c.color + '"></span><b>' + c.name + "</b>" +
    "<span>" + formatShort(spent) + " dari " + formatShort(limit) + "</span></div>" +
    '<div class="bar"><i class="' + progressClass(pct) + '" style="width:' + Math.min(100, pct) + '%"></i></div>' +
    '<div class="budget-foot"><span>' + pct + "% terpakai</span><span>" +
    (left >= 0 ? "Sisa " + formatIDR(left) : "Lebih " + formatIDR(-left)) +
    "</span></div>";
  if (editable) {
    html +=
      '<form class="budget-edit" data-action="edit-budget" data-cat="' + c.id + '">' +
      '<label>Ubah batas bulanan <input type="number" name="limit" min="0" step="50000" value="' + limit + '" required></label>' +
      '<button type="submit">Simpan batas</button></form>';
  }
  return html + "</div>";
}

function txRow(tx) {
  const sign = tx.type === "in" ? "+" : "−";
  return (
    '<li class="tx"><span class="tx-date">' + formatDate(tx.date) + '</span>' +
    '<span class="tx-desc">' + esc(tx.desc) + ' <em>' + categoryName(tx.cat) + "</em></span>" +
    '<span class="tx-amount ' + tx.type + '">' + sign + " " + formatIDR(tx.amount) + "</span>" +
    '<button class="del" data-action="delete-tx" data-id="' + tx.id + '" title="Hapus transaksi">×</button></li>'
  );
}

function renderTransactions(state, filter) {
  const f = filter || { q: "", cat: "all", type: "all" };
  const q = f.q.trim().toLowerCase();
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
  if (f.cat !== "all") list = list.filter((t) => t.cat === f.cat);
  if (f.type !== "all") list = list.filter((t) => t.type === f.type);
  if (q) list = list.filter((t) => t.desc.toLowerCase().includes(q) || categoryName(t.cat).toLowerCase().includes(q));
  const catOptions = ['<option value="all">Semua kategori</option>']
    .concat(CATEGORIES.map((c) => '<option value="' + c.id + '"' + (f.cat === c.id ? " selected" : "") + ">" + c.name + "</option>"))
    .concat(INCOME_CATEGORIES.map((c) => '<option value="' + c.id + '"' + (f.cat === c.id ? " selected" : "") + ">" + c.name + " (pemasukan)</option>"))
    .join("");
  const rows = list.length ? list.map((tx) => txRow(tx)).join("") : '<li class="empty">Tidak ada transaksi yang cocok. Ubah pencarian atau tambah transaksi baru.</li>';
  const inTotal = list.filter((t) => t.type === "in").reduce((a, t) => a + t.amount, 0);
  const outTotal = list.filter((t) => t.type === "out").reduce((a, t) => a + t.amount, 0);

  return (
    "<h1>Transaksi</h1>" +
    '<p class="lede">' + list.length + " transaksi · pemasukan " + formatIDR(inTotal) + " · pengeluaran " + formatIDR(outTotal) + "</p>" +
    '<section class="panel"><h2>Tambah transaksi</h2>' +
    '<form id="add-form" class="form-grid">' +
    '<label>Tanggal<input type="date" name="date" value="2026-11-26" required></label>' +
    '<label>Deskripsi<input type="text" name="desc" maxlength="80" placeholder="cth. Belanja di pasar" required></label>' +
    '<label>Jenis<select name="type"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>' +
    '<label>Kategori<select name="cat">' +
    CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.name + "</option>").join("") +
    "</select></label>" +
    '<label>Jumlah (Rp)<input type="number" name="amount" min="1000" step="1000" placeholder="150000" required></label>' +
    '<button type="submit">Tambah</button></form>' +
    '<p class="hint">Transaksi baru langsung mengubah total di Dashboard, grafik, dan anggaran.</p></section>' +
    '<section class="panel"><h2>Daftar transaksi</h2>' +
    '<form id="filter-form" class="form-grid filters">' +
    '<label>Cari<input type="search" name="q" value="' + esc(f.q) + '" placeholder="Cari deskripsi atau kategori"></label>' +
    '<label>Kategori<select name="cat">' + catOptions + "</select></label>" +
    '<label>Jenis<select name="type">' +
    '<option value="all"' + (f.type === "all" ? " selected" : "") + ">Semua</option>" +
    '<option value="out"' + (f.type === "out" ? " selected" : "") + ">Pengeluaran</option>" +
    '<option value="in"' + (f.type === "in" ? " selected" : "") + '>Pemasukan</option></select></label>' +
    '<button type="submit">Terapkan filter</button></form>' +
    '<ul class="tx-list">' + rows + "</ul></section>"
  );
}

function renderBudgets(state) {
  const t = totals(state);
  const rows = CATEGORIES.map((c) => budgetRow(c, t.byCat[c.id], state.budgets[c.id], true)).join("");
  const spent = t.spending;
  const limit = totalBudget(state);
  return (
    "<h1>Anggaran</h1>" +
    '<p class="lede">Batas belanja bulanan per kategori. Total terpakai ' + formatIDR(spent) +
    " dari " + formatIDR(limit) + " (" + Math.round((spent / limit) * 100) + "%). " +
    "Ubah batasnya kapan saja — grafik dan dashboard ikut berubah.</p>" +
    '<section class="panel"><div class="budget-list">' + rows + "</div></section>" +
    '<section class="panel"><h2>Tips hemat bulan ini</h2><ul class="tips">' +
    "<li><b>Belanja Harian</b> masih sisa Rp 160 rb — cukup untuk satu kali belanja mingguan lagi.</li>" +
    "<li><b>Makan di Luar</b> sudah 83% — masak di rumah sampai akhir bulan menghemat sekitar Rp 200 rb.</li>" +
    "<li><b>Pakaian</b> belum terpakai sama sekali (Rp 400 rb) — bisa dialihkan ke Dana Darurat.</li>" +
    "</ul></section>"
  );
}

function renderGoals(state) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const cards = state.goals
    .map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return (
        '<article class="panel goal"><h2>' + esc(g.name) + '</h2><p class="goal-note">' + esc(g.note) + "</p>" +
        '<div class="goal-numbers"><b>' + formatIDR(g.saved) + '</b><span>dari ' + formatIDR(g.target) + "</span></div>" +
        '<div class="bar big"><i class="' + progressClass(pct) + '" style="width:' + Math.min(100, pct) + '%"></i></div>' +
        '<div class="budget-foot"><span>' + pct + "% tercapai</span><span>Sisa " + formatIDR(g.target - g.saved) + "</span></div>" +
        '<form class="goal-add" data-action="add-to-goal" data-id="' + g.id + '">' +
        '<label>Tambah tabungan <input type="number" name="amount" min="1000" step="1000" placeholder="100000" required></label>' +
        '<button type="submit">Tambah</button></form></article>'
      );
    })
    .join("");
  return (
    "<h1>Tabungan</h1>" +
    '<p class="lede">Total terkumpul ' + formatIDR(totalSaved) + " dari target " + formatIDR(totalTarget) +
    " (" + Math.round((totalSaved / totalTarget) * 100) + "%). Sisa uang bulan ini Rp 6,08 jt bisa langsung dialokasikan.</p>" +
    '<div class="grid-2">' + cards + "</div>" +
    '<section class="panel"><h2>Buat tujuan baru</h2>' +
    '<form id="goal-form" class="form-grid">' +
    '<label>Nama tujuan<input type="text" name="name" maxlength="60" placeholder="cth. Umroh 2027" required></label>' +
    '<label>Catatan<input type="text" name="note" maxlength="80" placeholder="cth. Berangkat awal 2027"></label>' +
    '<label>Target (Rp)<input type="number" name="target" min="100000" step="50000" placeholder="10000000" required></label>' +
    '<label>Sudah terkumpul (Rp)<input type="number" name="saved" min="0" step="50000" value="0" required></label>' +
    '<button type="submit">Buat tujuan</button></form></section>'
  );
}

function renderReports(state) {
  const t = totals(state);
  const rows = CATEGORIES.map((c) => ({
    label: c.name, value: t.byCat[c.id], color: c.color, budget: state.budgets[c.id],
  })).sort((a, b) => b.value - a.value);
  const biggest = [...state.transactions].filter((x) => x.type === "out").sort((a, b) => b.amount - a.amount).slice(0, 5);
  const avgSpending = Math.round(MONTHLY.reduce((a, m) => a + m.spending, 0) / MONTHLY.length);
  const bestMonth = [...MONTHLY].sort((a, b) => (a.income - a.spending) - (b.income - b.spending)).pop();
  return (
    "<h1>Laporan</h1>" +
    '<p class="lede">Enam bulan terakhir, Juni–November 2026. Rata-rata pengeluaran ' + formatIDR(avgSpending) +
    " per bulan. Bulan paling hemat: " + bestMonth.month + " (sisa " + formatIDR(bestMonth.income - bestMonth.spending) + ").</p>" +
    '<section class="panel"><h2>Pemasukan vs pengeluaran (6 bulan)</h2>' +
    '<div class="chart-wrap wide"><canvas id="trend"></canvas></div>' +
    '<p class="chart-legend"><span class="dot" style="background:#0f5257"></span> Pemasukan &nbsp; <span class="dot" style="background:#c05621"></span> Pengeluaran</p></section>' +
    '<section class="panel"><h2>Pengeluaran vs anggaran per kategori</h2>' +
    '<div class="chart-wrap wide"><canvas id="catbars"></canvas></div>' +
    '<p class="hint">Batang merah berarti kategori itu melewati batas anggarannya.</p></section>' +
    '<section class="panel"><h2>Pengeluaran terbesar bulan ini</h2><ul class="tx-list">' +
    biggest.map((tx) => txRow(tx)).join("") + "</ul></section>" +
    '<section class="panel"><h2>Yang bisa dihemat</h2><ul class="tips">' +
    "<li><b>Transportasi:</b> bensin Rp 950 rb/bulan — naik bus 2× seminggu menghemat sekitar Rp 200 rb.</li>" +
    "<li><b>Makan di Luar:</b> Rp 745 rb untuk 5 kali makan — kurangi 1 kali, hemat Rp 150 rb.</li>" +
    "<li><b>Hiburan:</b> streaming Rp 149 rb + bioskop Rp 236 rb — paket keluarga streaming lebih murah Rp 50 rb.</li>" +
    "</ul></section>"
  );
}
