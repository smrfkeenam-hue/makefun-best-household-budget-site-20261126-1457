// DanaRumah — data layer: seed data, state, persistence and money helpers.
// All figures are the Santoso household's real November 2026 books.
// Income 18.500.000, spending 12.420.000, remaining 6.080.000 (32,9% saved).

const STORE_KEY = "danarumah-state-v1";

const CATEGORIES = [
  { id: "perumahan", name: "Perumahan", color: "#0f5257", icon: "⌂" },
  { id: "belanja", name: "Belanja Harian", color: "#2e7d5b", icon: "◉" },
  { id: "tagihan", name: "Tagihan & Utilitas", color: "#b7791f", icon: "⚡" },
  { id: "transport", name: "Transportasi", color: "#4a6fa5", icon: "➤" },
  { id: "makan", name: "Makan di Luar", color: "#c05621", icon: "🍽" },
  { id: "pendidikan", name: "Pendidikan", color: "#6b46c1", icon: "✎" },
  { id: "kesehatan", name: "Kesehatan", color: "#c53030", icon: "+" },
  { id: "hiburan", name: "Hiburan", color: "#975a16", icon: "♪" },
  { id: "pakaian", name: "Pakaian", color: "#744210", icon: "✂" },
  { id: "lainnya", name: "Lainnya", color: "#718096", icon: "•" },
];

const INCOME_CATEGORIES = [
  { id: "gaji", name: "Gaji" },
  { id: "freelance", name: "Freelance" },
  { id: "lainnya", name: "Lainnya" },
];

// Monthly budget limits per spending category (Rp).
const BUDGETS = {
  perumahan: 3500000,
  belanja: 3000000,
  tagihan: 1500000,
  transport: 1200000,
  makan: 900000,
  pendidikan: 1800000,
  kesehatan: 600000,
  hiburan: 500000,
  pakaian: 400000,
  lainnya: 500000,
};

const GOALS_SEED = [
  { id: "darurat", name: "Dana Darurat", note: "6 bulan biaya hidup", target: 30000000, saved: 18750000 },
  { id: "liburan", name: "Liburan Keluarga — Bandung", note: "Berangkat Desember 2026", target: 8000000, saved: 5200000 },
  { id: "rumah", name: "DP Rumah", note: "Target 2028", target: 150000000, saved: 42000000 },
  { id: "sekolah", name: "Pendidikan Anak", note: "Untuk masuk SMP 2028", target: 50000000, saved: 12500000 },
];

// Income vs spending per month, Jun–Nov 2026 (Rp), for the trend chart.
const MONTHLY = [
  { month: "Jun 2026", income: 18500000, spending: 13150000 },
  { month: "Jul 2026", income: 18500000, spending: 12980000 },
  { month: "Agu 2026", income: 19200000, spending: 14050000 },
  { month: "Sep 2026", income: 18500000, spending: 12640000 },
  { month: "Okt 2026", income: 18500000, spending: 13420000 },
  { month: "Nov 2026", income: 18500000, spending: 12420000 },
];

// type: "in" | "out". Category totals reconcile with BUDGETS:
// perumahan 3.500.000, belanja 2.840.000, tagihan 1.370.000,
// transport 1.050.000, makan 745.000, pendidikan 1.800.000,
// kesehatan 420.000, hiburan 385.000, pakaian 0, lainnya 310.000.
const SEED_TRANSACTIONS = [
  { id: 1, date: "2026-11-01", desc: "Gaji Budi Santoso", cat: "gaji", type: "in", amount: 12000000 },
  { id: 2, date: "2026-11-01", desc: "Gaji Sari Santoso", cat: "gaji", type: "in", amount: 5000000 },
  { id: 3, date: "2026-11-01", desc: "Sewa rumah — November", cat: "perumahan", type: "out", amount: 3500000 },
  { id: 4, date: "2026-11-01", desc: "Listrik PLN", cat: "tagihan", type: "out", amount: 620000 },
  { id: 5, date: "2026-11-01", desc: "SPP Sekolah Anak", cat: "pendidikan", type: "out", amount: 1200000 },
  { id: 6, date: "2026-11-02", desc: "Pasar Minggu — sayur & buah", cat: "belanja", type: "out", amount: 285000 },
  { id: 7, date: "2026-11-03", desc: "Internet IndiHome", cat: "tagihan", type: "out", amount: 350000 },
  { id: 8, date: "2026-11-03", desc: "Bensin Pertamina", cat: "transport", type: "out", amount: 250000 },
  { id: 9, date: "2026-11-04", desc: "Air PAM", cat: "tagihan", type: "out", amount: 180000 },
  { id: 10, date: "2026-11-05", desc: "Supermarket — belanja mingguan", cat: "belanja", type: "out", amount: 640000 },
  { id: 11, date: "2026-11-05", desc: "Les piano", cat: "pendidikan", type: "out", amount: 350000 },
  { id: 12, date: "2026-11-06", desc: "Tol & parkir", cat: "transport", type: "out", amount: 180000 },
  { id: 13, date: "2026-11-06", desc: "Laundry", cat: "lainnya", type: "out", amount: 110000 },
  { id: 14, date: "2026-11-07", desc: "Warteg Bahari — makan siang keluarga", cat: "makan", type: "out", amount: 85000 },
  { id: 15, date: "2026-11-08", desc: "Iuran RT & keamanan", cat: "tagihan", type: "out", amount: 120000 },
  { id: 16, date: "2026-11-08", desc: "Langganan streaming", cat: "hiburan", type: "out", amount: 149000 },
  { id: 17, date: "2026-11-09", desc: "Pasar Minggu — daging & ikan", cat: "belanja", type: "out", amount: 410000 },
  { id: 18, date: "2026-11-09", desc: "Apotek — vitamin & obat", cat: "kesehatan", type: "out", amount: 170000 },
  { id: 19, date: "2026-11-10", desc: "Bensin Pertamina", cat: "transport", type: "out", amount: 200000 },
  { id: 20, date: "2026-11-11", desc: "Buku & ATK", cat: "pendidikan", type: "out", amount: 250000 },
  { id: 21, date: "2026-11-12", desc: "Supermarket — belanja mingguan", cat: "belanja", type: "out", amount: 585000 },
  { id: 22, date: "2026-11-12", desc: "Freelance desain — Sari", cat: "freelance", type: "in", amount: 1500000 },
  { id: 23, date: "2026-11-13", desc: "Mie ayam & bakso", cat: "makan", type: "out", amount: 120000 },
  { id: 24, date: "2026-11-14", desc: "Ojek online", cat: "transport", type: "out", amount: 120000 },
  { id: 25, date: "2026-11-14", desc: "Bioskop — nonton keluarga", cat: "hiburan", type: "out", amount: 236000 },
  { id: 26, date: "2026-11-15", desc: "Gas LPG", cat: "tagihan", type: "out", amount: 100000 },
  { id: 27, date: "2026-11-15", desc: "KFC — makan malam anak", cat: "makan", type: "out", amount: 165000 },
  { id: 28, date: "2026-11-16", desc: "Pasar Minggu — sayur & buah", cat: "belanja", type: "out", amount: 230000 },
  { id: 29, date: "2026-11-17", desc: "Bensin Pertamina", cat: "transport", type: "out", amount: 200000 },
  { id: 30, date: "2026-11-18", desc: "Dokter gigi — kontrol", cat: "kesehatan", type: "out", amount: 250000 },
  { id: 31, date: "2026-11-19", desc: "Supermarket — belanja mingguan", cat: "belanja", type: "out", amount: 690000 },
  { id: 32, date: "2026-11-20", desc: "Potong rambut", cat: "lainnya", type: "out", amount: 120000 },
  { id: 33, date: "2026-11-21", desc: "Restoran Sederhana — makan malam", cat: "makan", type: "out", amount: 275000 },
  { id: 34, date: "2026-11-23", desc: "Pulsa & paket data", cat: "lainnya", type: "out", amount: 80000 },
  { id: 35, date: "2026-11-24", desc: "Bensin Pertamina", cat: "transport", type: "out", amount: 100000 },
  { id: 36, date: "2026-11-25", desc: "Kopi & roti — sarapan", cat: "makan", type: "out", amount: 100000 },
];

function cloneSeed() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGETS },
    goals: GOALS_SEED.map((g) => ({ ...g })),
    nextId: 37,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.goals)) {
        return parsed;
      }
    }
  } catch (e) {
    // Corrupt storage: fall through to the seed data.
  }
  return cloneSeed();
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    // Storage full or unavailable: the page still works for this visit.
  }
}

function resetState() {
  const fresh = cloneSeed();
  saveState(fresh);
  return fresh;
}

// --- money + totals -------------------------------------------------------

function formatIDR(n) {
  return "Rp " + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatShort(n) {
  if (n >= 1000000) return "Rp " + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace(".", ",") + " jt";
  if (n >= 1000) return "Rp " + Math.round(n / 1000) + " rb";
  return formatIDR(n);
}

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function categoryName(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  if (c) return c.name;
  const inc = INCOME_CATEGORIES.find((x) => x.id === id);
  return inc ? inc.name : id;
}

function categoryColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : "#718096";
}

function totals(state) {
  let income = 0;
  let spending = 0;
  const byCat = {};
  for (const c of CATEGORIES) byCat[c.id] = 0;
  for (const t of state.transactions) {
    if (t.type === "in") income += t.amount;
    else {
      spending += t.amount;
      if (byCat[t.cat] !== undefined) byCat[t.cat] += t.amount;
    }
  }
  return { income, spending, remaining: income - spending, byCat };
}

function totalBudget(state) {
  return Object.values(state.budgets).reduce((a, b) => a + b, 0);
}
