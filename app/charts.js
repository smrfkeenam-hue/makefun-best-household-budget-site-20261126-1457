// DanaRumah — charts: plain-canvas donut and bar charts, no libraries.
// Every chart reads live state, so adding a transaction redraws it.

function setupCanvas(canvas, cssW, cssH) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.width = cssW + "px";
  canvas.style.height = cssH + "px";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function drawDonut(canvas, slices) {
  // slices: [{label, value, color}]. Zero-value slices are skipped.
  const box = canvas.parentElement.getBoundingClientRect();
  const w = Math.min(box.width, 460);
  const h = 300;
  const ctx = setupCanvas(canvas, w, h);
  const total = slices.reduce((a, s) => a + s.value, 0);
  const cx = w / 2;
  const cy = h / 2;
  const rOuter = 118;
  const rInner = 74;
  ctx.clearRect(0, 0, w, h);
  if (total <= 0) {
    ctx.fillStyle = "#718096";
    ctx.font = "14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Belum ada pengeluaran", cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    if (s.value <= 0) continue;
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, angle, angle + sweep);
    ctx.arc(cx, cy, rInner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.fillStyle = "#1e2a28";
  ctx.font = "700 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(formatShort(total), cx, cy - 2);
  ctx.fillStyle = "#5b6b66";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("Total belanja", cx, cy + 18);
}

function drawTrendBars(canvas, months) {
  // months: [{month, income, spending}]. Grouped bars, income vs spending.
  const box = canvas.parentElement.getBoundingClientRect();
  const w = Math.min(box.width, 860);
  const h = 300;
  const ctx = setupCanvas(canvas, w, h);
  ctx.clearRect(0, 0, w, h);
  const padL = 64;
  const padR = 12;
  const padT = 18;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxV = Math.max(...months.map((m) => Math.max(m.income, m.spending))) * 1.1;
  const groupW = plotW / months.length;
  const barW = Math.min(34, (groupW - 18) / 2);
  ctx.font = "11px system-ui, sans-serif";
  ctx.fillStyle = "#5b6b66";
  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i++) {
    const v = (maxV / 4) * i;
    const y = padT + plotH - (v / maxV) * plotH;
    ctx.strokeStyle = "#e5ddd0";
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText(formatShort(v), padL - 8, y + 4);
  }
  months.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const inH = (m.income / maxV) * plotH;
    const outH = (m.spending / maxV) * plotH;
    ctx.fillStyle = "#0f5257";
    ctx.fillRect(gx - barW - 2, padT + plotH - inH, barW, inH);
    ctx.fillStyle = "#c05621";
    ctx.fillRect(gx + 2, padT + plotH - outH, barW, outH);
    ctx.fillStyle = "#1e2a28";
    ctx.textAlign = "center";
    ctx.fillText(m.month.replace(" 2026", ""), gx, h - 10);
  });
}

function drawCategoryBars(canvas, rows) {
  // rows: [{label, value, color, budget}] sorted desc. Horizontal bars.
  const rowH = 34;
  const h = rows.length * rowH + 12;
  const box = canvas.parentElement.getBoundingClientRect();
  const w = Math.min(box.width, 860);
  const ctx = setupCanvas(canvas, w, h);
  ctx.clearRect(0, 0, w, h);
  const maxV = Math.max(...rows.map((r) => Math.max(r.value, r.budget)), 1);
  const labelW = 150;
  const valueW = 110;
  const barX = labelW;
  const barW = w - labelW - valueW;
  ctx.font = "12px system-ui, sans-serif";
  rows.forEach((r, i) => {
    const y = 6 + i * rowH;
    const cy = y + 13;
    ctx.fillStyle = "#1e2a28";
    ctx.textAlign = "left";
    ctx.fillText(r.label, 0, cy + 4);
    ctx.fillStyle = "#ece5d8";
    ctx.fillRect(barX, y, barW, 18);
    const fillW = Math.max(2, (r.value / maxV) * barW);
    ctx.fillStyle = r.value > r.budget ? "#c53030" : r.color;
    ctx.fillRect(barX, y, fillW, 18);
    ctx.fillStyle = "#5b6b66";
    ctx.textAlign = "right";
    ctx.fillText(formatShort(r.value) + " / " + formatShort(r.budget), w, cy + 4);
  });
}
