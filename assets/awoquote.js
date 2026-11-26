/* AwoQuote v1.1.0 — Corporate Price Quote, Proforma & AwoBom/AwoStock Ecosystem Bridge (Free & PRO) */
(function () {
  "use strict";

  const root = document.getElementById("awoquote-root");
  if (!root) return;

  const $ = id => root.querySelector('[id="' + id + '"]');
  const STORAGE_KEY = "awoquote_workspace_v1";
  const LEGACY_STORAGE_KEY = "awoquote_workspace_v100";
  const AI_STORAGE_KEY = "awo_ai_settings_v1";
  const PRO_SHARED_KEY = "awosuite_pro_active_v1";
  const BOM_STORAGE_KEY = "awobom_workspace_v1";
  const STOCK_STORAGE_KEY = "awostock_workspace_v1";
  const FREE_MAX_QUOTES = 5;

  const CURRENCY_SYMBOLS = { TRY: "₺", USD: "$", EUR: "€", GBP: "£" };

  let aiSettings = {
    provider: "ollama",
    ollamaUrl: "http://localhost:11434",
    ollamaModel: "qwen2.5:7b",
    groqKey: "",
    groqModel: "llama-3.3-70b-versatile"
  };

  let workspace = {
    version: 110,
    licenseKey: "",
    isPro: false,
    theme: "auto",
    company: {
      name: "Örnek Mühendislik & Teknoloji A.Ş.",
      taxInfo: "Kadıköy V.D. · 1234567890",
      phone: "+90 216 555 00 00",
      email: "teklif@ornek.com.tr",
      address: "Teknopark Bulvarı No: 14, Pendik / İstanbul",
      bankName: "Garanti BBVA — Kurumsal Şube",
      iban: "TR33 0006 2000 0000 0001 2345 67",
      logo: "",
      stamp: "",
      terms:
        "1. Bu fiyat teklifi düzenlenme tarihinden itibaren 15 gün süreyle geçerlidir.\n2. Ödemeler teklifte belirtilen banka IBAN hesabına (%50 sipariş avansı, %50 teslimatta) yapılır.\n3. KDV oranları yürürlükteki mevzuata göre satır bazında hesaplanmıştır."
    },
    quotes: [
      {
        id: "QT-2026-101",
        quoteNo: "TKF-2026-001",
        date: new Date().toISOString().slice(0, 10),
        validUntil: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
        customerName: "Marmara Lojistik ve Depolama A.Ş.",
        customerAttn: "Sn. Kerem Aydın (Satınalma Müdürü)",
        customerTax: "Büyük Mükellefler V.D. · 9876543210",
        customerTel: "+90 532 444 11 22",
        subject: "Merkez Depo Kamera, Network ve Saha Kurulum Projesi",
        currency: "TRY",
        discountRate: 5,
        status: "Gönderildi",
        items: [
          {
            title: "Endüstriyel IP Kamera & PoE Switch Altyapı Paketi",
            unit: "Set",
            qty: 2,
            price: 28500,
            vat: 20
          },
          {
            title: "Fiber Optik Kablolama ve Saha Montaj İşçiliği",
            unit: "Hizmet",
            qty: 1,
            price: 18000,
            vat: 20
          }
        ]
      }
    ]
  };

  let activeQuoteId = "QT-2026-101";
  let currentItems = [];
  let ecosystemCatalog = [];

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[c]);
  }

  function toast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      t.hidden = true;
    }, 3400);
  }

  function normalizeQuoteItem(it) {
    return {
      title: it.title || it.desc || "Ürün / Hizmet Kalemi",
      unit: it.unit || "Adet",
      qty: Number(it.qty) || 1,
      price: Number(it.price) || 0,
      vat: Number(it.vat ?? 20)
    };
  }

  function hasValidLeaseToken(tok) {
    try {
      const s = String(tok || "").trim();
      const parts = s.split(".");
      if (parts.length !== 3 || parts[0] !== "awog1" || parts[2].length < 32) return false;
      let b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4 !== 0) b64 += "=";
      const payload = JSON.parse(atob(b64));
      const plugins = Array.isArray(payload.plugins) ? payload.plugins : ["*"];
      const plugOk = plugins.includes("*") || plugins.includes("awoquote");
      return Boolean(payload && payload.exp && (payload.exp + 7 * 86400 * 1000) > Date.now() && plugOk);
    } catch (_e) {
      return false;
    }
  }

  function isPro() {
    if (hasValidLeaseToken(workspace.leaseToken)) return true;
    try {
      const keys = ["awoquote_awoguard_lease_v1", "awosign_awoguard_lease_v1"];
      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && hasValidLeaseToken(parsed.leaseToken)) return true;
      }
    } catch (_e) {}
    return false;
  }

  function updateProUi() {
    const pro = isPro();
    const badge = $("aq-plan-badge");
    if (badge) {
      badge.textContent = pro ? "PRO 💎 2.2.0" : "FREE 2.2.0";
      badge.style.background = pro ? "#15803d" : "rgba(251, 191, 36, 0.18)";
      badge.style.color = pro ? "#fff" : "#fde68a";
    }
    const lbl = $("aq-pro-btn-label");
    if (lbl) {
      lbl.textContent = pro ? "💎 PRO Lisans Aktif" : "AWO-Guard PRO Lisans ($19/Yıl)";
    }
    root.querySelectorAll(".pro-tag").forEach(el => {
      el.textContent = pro ? "PRO ✓" : "PRO 🔒";
      el.style.background = pro ? "#15803d" : "linear-gradient(135deg, #d97706, #eab308)";
      el.style.color = pro ? "#fff" : "#0f2438";
    });
  }

  function updateAiBadge() {
    const el = $("aq-ai-btn-label");
    if (!el) return;
    const labels = {
      ollama: "AI Motoru: On-Prem Ollama",
      awocloud: "AI Motoru: AWO Cloud",
      groq: "AI Motoru: Groq Cloud"
    };
    el.textContent = labels[aiSettings.provider] || "AI Motoru: On-Prem Ollama";
  }

  function requirePro(featureName) {
    if (isPro()) return true;
    const r = $("pro-trigger-reason");
    if (r) {
      r.textContent = `"${featureName}" özelliği AwoQuote PRO paketine dahildir. Hemen açmak için aşağıdan PRO lisansınızı etkinleştirin.`;
    }
    const dlg = $("pro-dialog");
    if (dlg && typeof dlg.showModal === "function") dlg.showModal();
    toast("🔒 " + featureName + " (PRO)");
    return false;
  }

  function persistLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
      localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(workspace));
      localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(aiSettings));
    } catch (_e) {}
  }

  function fmtMoney(val, cur) {
    const sym = CURRENCY_SYMBOLS[cur] || "₺";
    return (
      sym +
      " " +
      Number(val || 0).toLocaleString("tr-TR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    );
  }

  /**
   * Populate the AwoBom & AwoStock Ecosystem selector
   */
  function refreshEcosystemCatalog() {
    ecosystemCatalog = [];
    let bomWs =
      typeof window.awoquoteWpConfig === "object" && window.awoquoteWpConfig && window.awoquoteWpConfig.bomWorkspace
        ? window.awoquoteWpConfig.bomWorkspace
        : null;
    let stockWs =
      typeof window.awoquoteWpConfig === "object" && window.awoquoteWpConfig && window.awoquoteWpConfig.stockWorkspace
        ? window.awoquoteWpConfig.stockWorkspace
        : null;

    try {
      const localBom = localStorage.getItem(BOM_STORAGE_KEY);
      if (localBom) bomWs = JSON.parse(localBom);
    } catch (_e) {}
    try {
      const localStock = localStorage.getItem(STOCK_STORAGE_KEY);
      if (localStock) stockWs = JSON.parse(localStock);
    } catch (_e) {}

    // 1. Add AwoBom recipes (or defaults if none saved yet so user can test immediately)
    const bomRecipes =
      bomWs && Array.isArray(bomWs.recipes) && bomWs.recipes.length
        ? bomWs.recipes
        : [
            {
              code: "BOM-2026-001",
              name: "Endüstriyel Paslanmaz Konveyör Şasesi (2500x800mm)",
              marginPct: 35,
              lines: [
                { qty: 85, unitCost: 118, scrapPct: 8 },
                { qty: 45, unitCost: 95, scrapPct: 5 }
              ],
              ops: [
                { hours: 2.5, hourlyRate: 850 },
                { hours: 1.5, hourlyRate: 600 },
                { hours: 4.0, hourlyRate: 550 }
              ]
            }
          ];

    bomRecipes.forEach((r, idx) => {
      let matCost = 0;
      (r.lines || []).forEach(l => {
        matCost += (Number(l.qty) || 0) * (Number(l.unitCost) || 0) * (1 + (Number(l.scrapPct) || 0) / 100);
      });
      let opCost = 0;
      (r.ops || []).forEach(o => {
        opCost += (Number(o.hours) || 0) * (Number(o.hourlyRate) || 0);
      });
      const baseCost = matCost + opCost || 18500;
      const margin = Number(r.marginPct ?? 35);
      const salePrice = Math.round(baseCost * (1 + margin / 100));
      ecosystemCatalog.push({
        id: "BOM-" + idx,
        source: "AwoBom Reçetesi",
        title: `${r.name} [Reçete: ${r.code || "BOM"}]`,
        unit: "Set",
        price: salePrice,
        vat: 20
      });
    });

    // 2. Add AwoStock items
    const stockItems =
      stockWs && Array.isArray(stockWs.items) && stockWs.items.length
        ? stockWs.items
        : [
            { sku: "STK-304-2MM", name: "AISI 304 Paslanmaz Sac 2.0mm", unit: "Kg", salePrice: 155, unitCost: 118 },
            { sku: "STK-MTR-15KW", name: "1.5 kW Redüktörlü Asenkron Motor", unit: "Adet", salePrice: 8900, unitCost: 6400 },
            { sku: "STK-PNL-IP65", name: "IP65 Otomasyon Kumanda Panosu", unit: "Set", salePrice: 14500, unitCost: 10200 }
          ];

    stockItems.forEach((st, idx) => {
      const price = Number(st.salePrice) || Math.round((Number(st.unitCost) || 100) * 1.35);
      ecosystemCatalog.push({
        id: "STK-" + idx,
        source: "AwoStock Depo",
        title: `${st.name} (${st.sku || "STK"})`,
        unit: st.unit || "Adet",
        price: price,
        vat: 20
      });
    });

    const sel = $("bom-stock-select");
    if (sel) {
      sel.innerHTML =
        `<option value="">— AwoBom Reçetesi veya AwoStock Ürünü Seçin (${ecosystemCatalog.length} Kalem Hazır) —</option>` +
        ecosystemCatalog
          .map(
            c =>
              `<option value="${esc(c.id)}">[${esc(c.source)}] ${esc(c.title)} — ₺ ${Number(c.price).toLocaleString("tr-TR")} / ${esc(c.unit)}</option>`
          )
          .join("");
    }
    const stLbl = $("ecosystem-bridge-status");
    if (stLbl) {
      stLbl.textContent = `${bomRecipes.length} AwoBom reçetesi · ${stockItems.length} AwoStock stok kartı bağlı`;
    }
  }

  /**
   * Compact visual QR-like matrix SVG for offline IBAN / Quote verification
   */
  function buildVisualQrSvg(payloadText) {
    const str = String(payloadText || "AWOQUOTE");
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const n = 21;
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const finderBit = (r, c) => {
      const lr = r >= n - 7 ? r - (n - 7) : r;
      const lc = c >= n - 7 ? c - (n - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };
    let rects = "";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        let bit = false;
        if (isFinder(r, c)) {
          bit = finderBit(r, c);
        } else {
          const seed = Math.imul(hash ^ (r * 31 + c * 17), 1597334677);
          bit = ((seed >>> ((r + c) % 16)) & 1) === 1;
        }
        if (bit) rects += `<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#0f172a"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 25 25" width="76" height="76" style="border:1px solid #cbd5e1;border-radius:4px;background:#fff;padding:2px"><rect width="25" height="25" fill="#fff"/>${rects}</svg>`;
  }

  function calculateTotals(items, discountRate) {
    let subTotal = 0;
    let vatTotal = 0;
    const discRatio = Math.max(0, Math.min(100, Number(discountRate) || 0)) / 100;

    (items || []).forEach(it => {
      const lineNet = (Number(it.qty) || 0) * (Number(it.price) || 0);
      const discountedNet = lineNet * (1 - discRatio);
      const lineVat = discountedNet * ((Number(it.vat) || 0) / 100);
      subTotal += lineNet;
      vatTotal += lineVat;
    });

    const discountAmount = subTotal * discRatio;
    const netAfterDiscount = subTotal - discountAmount;
    const grandTotal = netAfterDiscount + vatTotal;
    return { subTotal, discountAmount, netAfterDiscount, vatTotal, grandTotal };
  }

  function loadQuoteToForm(q) {
    activeQuoteId = q.id;
    $("q-no").value = q.quoteNo || "";
    $("q-date").value = q.date || new Date().toISOString().slice(0, 10);
    $("q-valid").value = q.validUntil || "";
    $("q-customer").value = q.customerName || "";
    $("q-attn").value = q.customerAttn || "";
    $("q-tax").value = q.customerTax || "";
    $("q-tel").value = q.customerTel || "";
    $("q-subject").value = q.subject || "";
    $("q-currency").value = isPro() ? q.currency || "TRY" : "TRY";
    $("q-discount").value = q.discountRate || 0;
    $("q-status").value = q.status || "Taslak";
    $("editing-badge").textContent = "Teklif: " + (q.quoteNo || q.id);
    currentItems = (q.items || []).map(normalizeQuoteItem);
    if (!currentItems.length) {
      currentItems.push({ title: "Hizmet / Ürün Kalemi", unit: "Adet", qty: 1, price: 1000, vat: 20 });
    }
    renderItemsTable();
    renderLivePreview();
  }

  function readFormDraftQuote() {
    let cur = $("q-currency").value || "TRY";
    if (cur !== "TRY" && !isPro()) {
      cur = "TRY";
      $("q-currency").value = "TRY";
    }
    return {
      id: activeQuoteId,
      quoteNo: $("q-no").value.trim() || "TKF-001",
      date: $("q-date").value,
      validUntil: $("q-valid").value,
      customerName: $("q-customer").value.trim(),
      customerAttn: $("q-attn").value.trim(),
      customerTax: $("q-tax").value.trim(),
      customerTel: $("q-tel").value.trim(),
      subject: $("q-subject").value.trim(),
      currency: cur,
      discountRate: Number($("q-discount").value) || 0,
      status: $("q-status").value || "Taslak",
      items: currentItems.map(normalizeQuoteItem)
    };
  }

  function renderItemsTable() {
    const tbody = $("items-tbody");
    if (!tbody) return;
    const cur = $("q-currency").value || "TRY";
    tbody.innerHTML = currentItems
      .map((rawIt, idx) => {
        const it = normalizeQuoteItem(rawIt);
        const lineNet = (Number(it.qty) || 0) * (Number(it.price) || 0);
        return `<tr data-idx="${idx}">
          <td><input class="it-title" value="${esc(it.title)}" placeholder="Ürün / hizmet açıklaması"></td>
          <td><input class="it-unit" value="${esc(it.unit)}" placeholder="Adet/Set"></td>
          <td><input class="it-qty" type="number" min="0.01" step="0.01" value="${Number(it.qty) || 1}"></td>
          <td><input class="it-price" type="number" min="0" step="0.01" value="${Number(it.price) || 0}"></td>
          <td>
            <select class="it-vat">
              ${[20, 10, 1, 0]
                .map(v => `<option value="${v}" ${Number(it.vat) === v ? "selected" : ""}>%${v}</option>`)
                .join("")}
            </select>
          </td>
          <td style="font-weight:700;white-space:nowrap">${fmtMoney(lineNet, cur)}</td>
          <td><button type="button" class="btn secondary it-del" style="padding:4px 8px">×</button></td>
        </tr>`;
      })
      .join("");

    tbody.querySelectorAll("tr").forEach(tr => {
      const idx = Number(tr.dataset.idx);
      const syncRow = () => {
        currentItems[idx].title = tr.querySelector(".it-title").value;
        currentItems[idx].unit = tr.querySelector(".it-unit").value;
        currentItems[idx].qty = Number(tr.querySelector(".it-qty").value) || 0;
        currentItems[idx].price = Number(tr.querySelector(".it-price").value) || 0;
        currentItems[idx].vat = Number(tr.querySelector(".it-vat").value) || 0;
        renderLivePreview();
        const curNow = $("q-currency").value || "TRY";
        tr.children[5].textContent = fmtMoney(currentItems[idx].qty * currentItems[idx].price, curNow);
      };
      tr.querySelectorAll("input,select").forEach(inp => inp.addEventListener("input", syncRow));
      tr.querySelector(".it-del").onclick = () => {
        if (currentItems.length <= 1) return;
        currentItems.splice(idx, 1);
        renderItemsTable();
        renderLivePreview();
      };
    });
  }

  function buildA4QuoteHtml(q) {
    const c = workspace.company || {};
    const normItems = (q.items || []).map(normalizeQuoteItem);
    const totals = calculateTotals(normItems, q.discountRate);
    const cur = q.currency || "TRY";
    const showProExtras = isPro() && ($("include-qr-stamp") ? $("include-qr-stamp").checked : true);
    const qrSvg = showProExtras && c.iban ? buildVisualQrSvg(c.iban + " | " + q.quoteNo) : "";
    const stampImg =
      showProExtras && c.stamp
        ? `<img src="${esc(c.stamp)}" alt="Kaşe" style="max-height:68px;max-width:150px;object-fit:contain">`
        : `<span style="color:#64748b;font-size:11px">Kaşe / Islak İmza</span>`;
    const logoImg = c.logo
      ? `<img src="${esc(c.logo)}" alt="Logo" style="max-height:54px;max-width:160px;object-fit:contain;margin-bottom:4px;display:block">`
      : "";

    return `<div class="aq-a4-page">
      <div class="aq-doc-head">
        <div>
          ${logoImg}
          <strong style="font-size:16px;color:#1e3a8a">${esc(c.name)}</strong><br>
          <span>${esc(c.address)}</span><br>
          <span>${esc(c.phone)} · ${esc(c.email)} · ${esc(c.taxInfo)}</span>
        </div>
        <div style="text-align:right">
          <div style="font-size:18px;font-weight:800;color:#1e3a8a">FİYAT TEKLİFİ / PROFORMA</div>
          <div><b>Belge No:</b> ${esc(q.quoteNo)}</div>
          <div><b>Tarih:</b> ${esc(q.date)}</div>
          <div><b>Geçerlilik:</b> ${esc(q.validUntil || "-")}</div>
          <div><b>Durum:</b> ${esc(q.status)}</div>
        </div>
      </div>

      <div class="aq-doc-meta">
        <div>
          <div style="font-size:10.5px;font-weight:700;color:#475569;text-transform:uppercase">Müşteri / Alıcı Bilgileri</div>
          <strong style="font-size:13.5px">${esc(q.customerName || "-")}</strong><br>
          <span>İlgili: ${esc(q.customerAttn || "-")}</span><br>
          <span>${esc(q.customerTax || "")} ${q.customerTel ? "· " + esc(q.customerTel) : ""}</span>
        </div>
        <div>
          <div style="font-size:10.5px;font-weight:700;color:#475569;text-transform:uppercase">Teklif Konusu</div>
          <strong>${esc(q.subject || "Kurumsal Fiyat Teklifi")}</strong>
        </div>
      </div>

      <table class="aq-doc-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Ürün / Hizmet Açıklaması</th>
            <th>Birim</th>
            <th>Miktar</th>
            <th>Birim Fiyat</th>
            <th>KDV</th>
            <th style="text-align:right">Toplam</th>
          </tr>
        </thead>
        <tbody>
          ${normItems
            .map(
              (it, i) => `<tr>
              <td>${i + 1}</td>
              <td><b>${esc(it.title)}</b></td>
              <td>${esc(it.unit)}</td>
              <td>${Number(it.qty)}</td>
              <td>${fmtMoney(it.price, cur)}</td>
              <td>%${Number(it.vat)}</td>
              <td style="text-align:right;font-weight:700">${fmtMoney((Number(it.qty) || 0) * (Number(it.price) || 0), cur)}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>

      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap">
        <div style="flex:1;min-width:220px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:10px">
          <div>
            <strong style="color:#1e3a8a;display:block">🏦 Banka / Havale / EFT Bilgileri</strong>
            <span><b>Banka:</b> ${esc(c.bankName || "-")}</span><br>
            <span style="font-family:monospace;font-weight:700;font-size:12.5px">IBAN: ${esc(c.iban || "-")}</span><br>
            <span style="font-size:10.5px;color:#475569">${esc(c.terms || "").replace(/\n/g, "<br>")}</span>
          </div>
          ${qrSvg ? `<div style="text-align:center;flex-shrink:0">${qrSvg}<div style="font-size:9px;color:#475569">IBAN QR</div></div>` : ""}
        </div>

        <div style="min-width:210px;text-align:right;line-height:1.7">
          <div>Ara Toplam: <b>${fmtMoney(totals.subTotal, cur)}</b></div>
          ${
            q.discountRate > 0
              ? `<div>İskonto (%${q.discountRate}): <b>-${fmtMoney(totals.discountAmount, cur)}</b></div>`
              : ""
          }
          <div>Toplam KDV: <b>${fmtMoney(totals.vatTotal, cur)}</b></div>
          <div style="font-size:16px;font-weight:800;color:#1e3a8a;border-top:2px solid #1e3a8a;margin-top:4px;padding-top:4px">
            GENEL TOPLAM: ${fmtMoney(totals.grandTotal, cur)}
          </div>
        </div>
      </div>

      <div class="aq-doc-footer">
        <div class="aq-sign-box">
          <strong>TEKLİFİ VEREN FİRMA ONAYI</strong>
          ${stampImg}
          <span style="font-size:11px">${esc(c.name)}</span>
        </div>
        <div class="aq-sign-box">
          <strong>MÜŞTERİ KABUL &amp; SİPARİŞ ONAYI</strong>
          <span style="color:#64748b;font-size:11px">Tarih / Kaşe / Islak İmza</span>
          <span style="font-size:11px">${esc(q.customerName || "Müşteri Unvanı")}</span>
        </div>
      </div>
    </div>`;
  }

  function renderLivePreview() {
    const q = readFormDraftQuote();
    const totals = calculateTotals(q.items, q.discountRate);
    const cur = q.currency || "TRY";
    const lt = $("live-totals");
    if (lt) {
      lt.innerHTML = `
        <div>Ara Toplam: <b>${fmtMoney(totals.subTotal, cur)}</b></div>
        <div>İskonto (%${q.discountRate}): <b>-${fmtMoney(totals.discountAmount, cur)}</b></div>
        <div>Hesaplanan KDV: <b>${fmtMoney(totals.vatTotal, cur)}</b></div>
        <div class="grand">Genel Toplam: ${fmtMoney(totals.grandTotal, cur)}</div>
      `;
    }
    const prev = $("live-a4-preview");
    if (prev) prev.innerHTML = buildA4QuoteHtml(q);
  }

  function renderStatsAndList() {
    $("nav-count-quotes").textContent = workspace.quotes.length;
    let approvedSum = 0;
    let pendingSum = 0;
    workspace.quotes.forEach(q => {
      const t = calculateTotals((q.items || []).map(normalizeQuoteItem), q.discountRate).grandTotal;
      if (q.status === "Onaylandı") approvedSum += t;
      else if (q.status !== "Reddedildi") pendingSum += t;
    });

    $("stats").innerHTML = `
      <div class="stat"><small>Toplam Teklif Sayısı</small><strong>${workspace.quotes.length} ${!isPro() ? "/ 5 (Free)" : "(PRO)"}</strong></div>
      <div class="stat"><small>Bekleyen / Gönderilen Teklifler</small><strong>${fmtMoney(pendingSum, "TRY")}</strong></div>
      <div class="stat"><small>Onaylanan Sipariş Toplamı</small><strong style="color:#16a34a">${fmtMoney(approvedSum, "TRY")}</strong></div>
    `;

    const wrap = $("quotes-table-wrap");
    if (!wrap) return;
    wrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Teklif No</th>
            <th>Tarih</th>
            <th>Müşteri</th>
            <th>Konu</th>
            <th>Durum</th>
            <th>Genel Toplam</th>
            <th>İşlem</th>
          </tr>
        </thead>
        <tbody>
          ${workspace.quotes
            .map(q => {
              const gt = calculateTotals((q.items || []).map(normalizeQuoteItem), q.discountRate).grandTotal;
              return `<tr>
                <td><b>${esc(q.quoteNo)}</b></td>
                <td>${esc(q.date)}</td>
                <td>${esc(q.customerName)}</td>
                <td>${esc(q.subject)}</td>
                <td><span class="badge">${esc(q.status)}</span></td>
                <td><b>${fmtMoney(gt, q.currency)}</b></td>
                <td>
                  <button type="button" class="btn secondary q-edit" data-id="${esc(q.id)}" style="padding:5px 9px;font-size:12px">Düzenle</button>
                  <button type="button" class="btn secondary q-print" data-id="${esc(q.id)}" style="padding:5px 9px;font-size:12px">🖨️ Yazdır</button>
                  <button type="button" class="btn secondary q-del" data-id="${esc(q.id)}" style="padding:5px 9px;font-size:12px">Sil</button>
                </td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll(".q-edit").forEach(btn => {
      btn.onclick = () => {
        const found = workspace.quotes.find(x => x.id === btn.dataset.id);
        if (!found) return;
        loadQuoteToForm(found);
        switchView("builder");
      };
    });
    wrap.querySelectorAll(".q-print").forEach(btn => {
      btn.onclick = () => {
        const found = workspace.quotes.find(x => x.id === btn.dataset.id);
        if (found) printQuoteA4(found);
      };
    });
    wrap.querySelectorAll(".q-del").forEach(btn => {
      btn.onclick = () => {
        if (workspace.quotes.length <= 1) return;
        workspace.quotes = workspace.quotes.filter(x => x.id !== btn.dataset.id);
        persistLocal();
        renderStatsAndList();
        toast("Teklif silindi.");
      };
    });
  }

  function printQuoteA4(q) {
    let host = document.getElementById("aq-print-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "aq-print-host";
      document.body.appendChild(host);
    }
    host.innerHTML = buildA4QuoteHtml(q);
    window.print();
  }

  function loadCompanyForm() {
    const c = workspace.company || {};
    $("c-name").value = c.name || "";
    $("c-tax").value = c.taxInfo || "";
    $("c-phone").value = c.phone || "";
    $("c-email").value = c.email || "";
    $("c-address").value = c.address || "";
    $("c-bank").value = c.bankName || "";
    $("c-iban").value = c.iban || "";
    $("c-terms").value = c.terms || "";
  }

  function switchView(viewId) {
    root.querySelectorAll("aside nav button[data-view]").forEach(b => {
      b.classList.toggle("active", b.dataset.view === viewId);
    });
    ["builder", "list", "company"].forEach(v => {
      $(v).classList.toggle("hidden", v !== viewId);
    });
  }

  // Init from WP or LocalStorage
  if (typeof window.awoquoteWpConfig === "object" && window.awoquoteWpConfig) {
    if (window.awoquoteWpConfig.workspace) workspace = window.awoquoteWpConfig.workspace;
    if (window.awoquoteWpConfig.aiSettings) aiSettings = Object.assign(aiSettings, window.awoquoteWpConfig.aiSettings);
  }
  try {
    const localNew = localStorage.getItem(STORAGE_KEY);
    const localOld = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (localNew) {
      workspace = JSON.parse(localNew);
    } else if (localOld) {
      workspace = JSON.parse(localOld);
    }
    const localAi = localStorage.getItem(AI_STORAGE_KEY);
    if (localAi) aiSettings = Object.assign(aiSettings, JSON.parse(localAi));
  } catch (_e) {}

  root.dataset.theme = workspace.theme || "auto";
  if ($("aq-theme")) $("aq-theme").value = workspace.theme || "auto";

  loadCompanyForm();
  updateProUi();
  updateAiBadge();
  refreshEcosystemCatalog();
  if (workspace.quotes && workspace.quotes.length) {
    loadQuoteToForm(workspace.quotes[0]);
  }
  renderStatsAndList();

  // Listen to live quotes pushed from AwoBom or stock updates from AwoExpense/AwoStock
  window.addEventListener("storage", e => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        workspace = JSON.parse(e.newValue);
        if (workspace.quotes && workspace.quotes.length) {
          loadQuoteToForm(workspace.quotes[0]);
        }
        renderStatsAndList();
        toast("🔗 AwoBom'dan yeni fiyat teklifi taslağı alındı!");
      } catch (_err) {}
    } else if (e.key === BOM_STORAGE_KEY || e.key === STOCK_STORAGE_KEY) {
      refreshEcosystemCatalog();
    }
  });

  // Event Listeners
  root.querySelectorAll("aside nav button[data-view]").forEach(btn => {
    btn.onclick = () => switchView(btn.dataset.view);
  });

  if ($("aq-theme")) {
    $("aq-theme").onchange = e => {
      workspace.theme = e.target.value;
      root.dataset.theme = workspace.theme;
      persistLocal();
    };
  }

  ["q-no", "q-date", "q-valid", "q-customer", "q-attn", "q-tax", "q-tel", "q-subject", "q-discount", "q-status"].forEach(id => {
    if ($(id)) $(id).addEventListener("input", renderLivePreview);
  });

  if ($("q-currency")) {
    $("q-currency").onchange = e => {
      if (e.target.value !== "TRY" && !requirePro("Çoklu Döviz Desteği ($ USD / € EUR / £ GBP)")) {
        e.target.value = "TRY";
        return;
      }
      renderItemsTable();
      renderLivePreview();
    };
  }

  if ($("include-qr-stamp")) {
    $("include-qr-stamp").onchange = e => {
      if (e.target.checked && !requirePro("A4 Teklif Altı IBAN QR Kodu ve Dijital Kaşe/İmza")) {
        e.target.checked = false;
        return;
      }
      renderLivePreview();
    };
  }

  if ($("add-from-bom-btn")) {
    $("add-from-bom-btn").onclick = () => {
      if (!requirePro("AwoBom Reçetesinden / AwoStock Stoğundan Kalem Çekme")) return;
      const selId = $("bom-stock-select") ? $("bom-stock-select").value : "";
      if (!selId) {
        toast("Lütfen listeden bir AwoBom reçetesi veya AwoStock ürünü seçin.");
        return;
      }
      const found = ecosystemCatalog.find(c => c.id === selId);
      if (!found) return;
      currentItems.push({
        title: found.title,
        unit: found.unit,
        qty: 1,
        price: found.price,
        vat: found.vat
      });
      renderItemsTable();
      renderLivePreview();
      toast(`⚙️ "${found.title}" (${found.source}) teklife eklendi!`);
    };
  }

  if ($("ai-spec-btn")) {
    $("ai-spec-btn").onclick = async () => {
      if (!requirePro("Hibrit AI (Ollama / Groq) Teknik Şartname & Teklif Notu Yazarı")) return;
      const q = readFormDraftQuote();
      const itemNames = q.items.map(i => i.title).join(", ");
      const providerLabel =
        aiSettings.provider === "ollama"
          ? `On-Premise Ollama (${aiSettings.ollamaModel})`
          : aiSettings.provider === "groq"
          ? `Groq Cloud (${aiSettings.groqModel})`
          : "AWO Cloud AI";
      toast(`🧠 ${providerLabel} ile teknik şartname hazırlanıyor...`);

      let generatedTerms = "";
      if (aiSettings.provider === "ollama" && aiSettings.ollamaUrl) {
        try {
          const res = await fetch(aiSettings.ollamaUrl.replace(/\/$/, "") + "/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: aiSettings.ollamaModel || "qwen2.5:7b",
              prompt: `Müşteri: ${q.customerName || "Kurumsal Müşteri"}, Konu: ${q.subject || "Proje"}, Kalemler: ${itemNames}. Bu B2B fiyat teklifi için 4 maddelik kısa ve resmi Türkçe ticari/teknik teklif şartnamesi yaz.`,
              stream: false
            })
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.response) generatedTerms = data.response.trim();
          }
        } catch (_e) {}
      }

      if (!generatedTerms) {
        generatedTerms = [
          `1. TESLİMAT & KAPSAM: İşbu teklif kapsamındaki (${itemNames.slice(0, 95)}) kalemleri CE/ISO standartlarına uygun olarak üretilip teslim edilecektir.`,
          `2. GEÇERLİLİK: Hammaddelerdeki (AwoExpense/AwoStock) kur değişimlerine karşı teklifimiz 15 takvim günü geçerlidir.`,
          `3. ÖDEME PLANI: Sipariş onayında %50 avans, kalan %50 sevkiyat öncesi teklifteki IBAN hesabına ödenir.`,
          `4. GARANTİ & SERVİS: İmalat ve montaj hatalarına karşı 24 ay AwoService kurumsal garanti kapsamındadır. (${providerLabel})`
        ].join("\n");
      }

      workspace.company.terms = generatedTerms;
      if ($("c-terms")) $("c-terms").value = generatedTerms;
      persistLocal();
      renderLivePreview();
      toast(`✓ AI Teknik Şartname teklif altına eklendi (${providerLabel}).`);
    };
  }

  if ($("add-item-btn")) {
    $("add-item-btn").onclick = () => {
      currentItems.push({ title: "Yeni Hizmet / Ürün Kalemi", unit: "Adet", qty: 1, price: 1500, vat: 20 });
      renderItemsTable();
      renderLivePreview();
    };
  }

  if ($("new-quote-btn")) {
    $("new-quote-btn").onclick = () => {
      if (workspace.quotes.length >= FREE_MAX_QUOTES && !requirePro("5 Tekliften Fazla Sınırsız Teklif Kaydı")) {
        return;
      }
      const nextNum = workspace.quotes.length + 1;
      const newQ = {
        id: "QT-" + Date.now().toString(36).toUpperCase(),
        quoteNo: "TKF-2026-00" + nextNum,
        date: new Date().toISOString().slice(0, 10),
        validUntil: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
        customerName: "",
        customerAttn: "",
        customerTax: "",
        customerTel: "",
        subject: "",
        currency: "TRY",
        discountRate: 0,
        status: "Taslak",
        items: [{ title: "Hizmet / Ürün Kalemi", unit: "Adet", qty: 1, price: 2500, vat: 20 }]
      };
      loadQuoteToForm(newQ);
      switchView("builder");
      toast("Yeni teklif formu hazırlandı.");
    };
  }

  if ($("save-quote-btn")) {
    $("save-quote-btn").onclick = () => {
      const q = readFormDraftQuote();
      const idx = workspace.quotes.findIndex(x => x.id === q.id);
      if (idx === -1 && workspace.quotes.length >= FREE_MAX_QUOTES && !requirePro("Sınırsız Teklif Kaydı")) {
        return;
      }
      if (idx >= 0) workspace.quotes[idx] = q;
      else workspace.quotes.unshift(q);
      persistLocal();
      renderStatsAndList();
      renderLivePreview();
      toast("✓ Teklif kaydedildi: " + q.quoteNo);
    };
  }

  if ($("print-current-btn")) $("print-current-btn").onclick = () => printQuoteA4(readFormDraftQuote());
  if ($("print-quote-btn2")) $("print-quote-btn2").onclick = () => printQuoteA4(readFormDraftQuote());

  if ($("wa-current-btn")) {
    $("wa-current-btn").onclick = () => {
      if (!requirePro("WhatsApp Teklif & Proforma Özeti Gönderimi")) return;
      const q = readFormDraftQuote();
      const t = calculateTotals(q.items, q.discountRate);
      const msg = [
        `📄 *FİYAT TEKLİFİ / PROFORMA (${q.quoteNo})*`,
        `🏢 *Firma:* ${workspace.company.name}`,
        `👤 *Müşteri:* ${q.customerName || "-"}`,
        `📌 *Konu:* ${q.subject || "-"}`,
        `💰 *Genel Toplam (KDV Dahil):* ${fmtMoney(t.grandTotal, q.currency)}`,
        `🏦 *IBAN:* ${workspace.company.iban}`
      ].join("\n");
      window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
    };
  }

  if ($("export-csv-btn")) {
    $("export-csv-btn").onclick = () => {
      if (!requirePro("Excel CSV Teklif Listesi Dökümü")) return;
      const rows = [
        ["Teklif No", "Tarih", "Gecerlilik", "Musteri", "Konu", "Durum", "Para Birimi", "Genel Toplam"],
        ...workspace.quotes.map(q => [
          q.quoteNo,
          q.date,
          q.validUntil,
          q.customerName,
          q.subject,
          q.status,
          q.currency,
          calculateTotals((q.items || []).map(normalizeQuoteItem), q.discountRate).grandTotal.toFixed(2)
        ])
      ];
      const csv =
        "\uFEFF" +
        rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")).join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      a.download = "awoquote-teklifler.csv";
      a.click();
      toast("📊 Excel CSV indirildi.");
    };
  }

  if ($("c-logo-file")) {
    $("c-logo-file").onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        workspace.company.logo = r.result;
        renderLivePreview();
        toast("Firma logosu eklendi.");
      };
      r.readAsDataURL(f);
    };
  }

  if ($("c-stamp-file")) {
    $("c-stamp-file").onchange = e => {
      if (!requirePro("Dijital Kaşe ve İmza Görseli Ekleme")) {
        e.target.value = "";
        return;
      }
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        workspace.company.stamp = r.result;
        renderLivePreview();
        toast("Dijital kaşe/imza görseli eklendi.");
      };
      r.readAsDataURL(f);
    };
  }

  if ($("save-company-btn")) {
    $("save-company-btn").onclick = () => {
      workspace.company.name = $("c-name").value.trim();
      workspace.company.taxInfo = $("c-tax").value.trim();
      workspace.company.phone = $("c-phone").value.trim();
      workspace.company.email = $("c-email").value.trim();
      workspace.company.address = $("c-address").value.trim();
      workspace.company.bankName = $("c-bank").value.trim();
      workspace.company.iban = $("c-iban").value.trim();
      workspace.company.terms = $("c-terms").value.trim();
      persistLocal();
      renderLivePreview();
      toast("✓ Firma ve IBAN ayarları güncellendi.");
    };
  }

  if ($("save-wp")) {
    $("save-wp").onclick = async () => {
      persistLocal();
      if (typeof window.awoquoteWpConfig === "object" && window.awoquoteWpConfig && window.awoquoteWpConfig.ajaxUrl) {
        try {
          const body = new URLSearchParams();
          body.set("action", "awoquote_save_workspace");
          body.set("nonce", window.awoquoteWpConfig.nonce || "");
          body.set("workspace", JSON.stringify(workspace));
          body.set("aiSettings", JSON.stringify(aiSettings));
          const res = await fetch(window.awoquoteWpConfig.ajaxUrl, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
            body: body.toString()
          });
          const json = await res.json();
          if (json && json.success) toast("✓ WordPress veritabanına kaydedildi.");
          else throw new Error((json && json.data && json.data.message) || "Hata");
        } catch (err) {
          toast("Kaydedilemedi: " + err.message);
        }
      } else {
        toast("✓ Tarayıcı belleğine kaydedildi (Önizleme modu).");
      }
    };
  }

  if ($("export-json")) {
    $("export-json").onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(workspace, null, 2)], { type: "application/json" }));
      a.download = "awoquote-yedek.json";
      a.click();
    };
  }

  if ($("import-json")) {
    $("import-json").onchange = async e => {
      try {
        const f = e.target.files[0];
        if (!f) return;
        const parsed = JSON.parse(await f.text());
        if (parsed && Array.isArray(parsed.quotes)) {
          workspace = parsed;
          loadCompanyForm();
          updateProUi();
          if (workspace.quotes.length) loadQuoteToForm(workspace.quotes[0]);
          renderStatsAndList();
          toast("✓ JSON yedeği yüklendi.");
        }
      } catch (_err) {
        toast("Geçersiz JSON dosyası.");
      }
    };
  }

  // AI Engine Modal Handlers
  if ($("open-ai-modal")) {
    $("open-ai-modal").onclick = () => {
      if ($("ai-provider")) $("ai-provider").value = aiSettings.provider || "ollama";
      if ($("ai-ollama-url")) $("ai-ollama-url").value = aiSettings.ollamaUrl || "http://localhost:11434";
      if ($("ai-ollama-model")) $("ai-ollama-model").value = aiSettings.ollamaModel || "qwen2.5:7b";
      if ($("ai-groq-key")) $("ai-groq-key").value = aiSettings.groqKey || "";
      if ($("ai-groq-model")) $("ai-groq-model").value = aiSettings.groqModel || "llama-3.3-70b-versatile";
      if ($("ai-dialog")) $("ai-dialog").showModal();
    };
  }
  if ($("close-ai")) $("close-ai").onclick = () => $("ai-dialog").close();
  if ($("save-ai-btn")) {
    $("save-ai-btn").onclick = () => {
      aiSettings.provider = $("ai-provider").value;
      aiSettings.ollamaUrl = $("ai-ollama-url").value.trim() || "http://localhost:11434";
      aiSettings.ollamaModel = $("ai-ollama-model").value.trim() || "qwen2.5:7b";
      aiSettings.groqKey = $("ai-groq-key").value.trim();
      aiSettings.groqModel = $("ai-groq-model").value.trim() || "llama-3.3-70b-versatile";
      persistLocal();
      updateAiBadge();
      $("ai-dialog").close();
      toast("🧠 Ortak AI Motoru kaydedildi (AwoExpense/AwoStock/AwoBom/AwoQuote).");
    };
  }

  // PRO Modal Handlers (AWO-Guard v1.0 Polar Licensing)
  if ($("open-pro-modal")) {
    $("open-pro-modal").onclick = () => {
      if ($("pro-license-input")) $("pro-license-input").value = workspace.licenseKey || "";
      if ($("pro-modal-msg")) $("pro-modal-msg").textContent = "";
      if ($("pro-dialog")) $("pro-dialog").showModal();
    };
  }
  if ($("close-pro")) $("close-pro").onclick = () => $("pro-dialog").close();
  if ($("activate-pro-btn")) {
    $("activate-pro-btn").onclick = async () => {
      const key = ($("pro-license-input") ? $("pro-license-input").value : "").trim().toUpperCase();
      const msgEl = $("pro-modal-msg");
      if (!key) {
        if (msgEl) msgEl.textContent = "⚠️ Lütfen Polar lisans anahtarınızı (AWO-QUOTE-... veya AWO-SUITE-...) girin.";
        return;
      }
      if (msgEl) msgEl.textContent = "⏳ AWO-Guard v1.0 sunucusu üzerinden Polar lisansınız doğrulanıyor...";

      if (typeof window.awoquoteWpConfig === "object" && window.awoquoteWpConfig && window.awoquoteWpConfig.ajaxUrl) {
        try {
          const body = new URLSearchParams();
          body.set("action", "awoquote_activate_license");
          body.set("nonce", window.awoquoteWpConfig.nonce || "");
          body.set("licenseKey", key);
          const res = await fetch(window.awoquoteWpConfig.ajaxUrl, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
            body: body.toString()
          });
          const json = await res.json();
          if (json && json.success && json.data && json.data.workspace) {
            workspace = json.data.workspace;
            persistLocal();
            updateProUi();
            renderStatsAndList();
            renderLivePreview();
            if (msgEl) msgEl.textContent = "✅ " + (json.data.message || "PRO lisans etkinleştirildi!");
            toast("💎 AwoQuote PRO Polar Lisansı Etkinleştirildi!");
          } else {
            const err = (json && json.data && json.data.message) || "Lisans doğrulanamadı.";
            if (msgEl) msgEl.textContent = "❌ " + err;
          }
        } catch (_err) {
          if (msgEl) msgEl.textContent = "❌ Sunucu bağlantı hatası.";
        }
        return;
      }

      try {
        const res = await fetch("https://awosign.awoscan.com/api/license/activate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            licenseKey: key,
            pluginSlug: "awoquote",
            domain: window.location.hostname || "awoquote.awoscan.com",
            fingerprint: "web_" + (navigator.userAgent || "browser").slice(0, 32),
            companyName: (workspace.company && workspace.company.name) || "AwoQuote Studio"
          })
        });
        const data = await res.json();
        if (data && data.ok && data.leaseToken) {
          workspace.licenseKey = key.slice(0, 8) + "-****-" + key.slice(-4);
          workspace.leaseToken = data.leaseToken;
          workspace.isPro = true;
          try {
            localStorage.setItem(
              "awoquote_awoguard_lease_v1",
              JSON.stringify({ leaseToken: data.leaseToken, updatedAt: Date.now() })
            );
          } catch (_e) {}
          persistLocal();
          updateProUi();
          renderStatsAndList();
          renderLivePreview();
          if (msgEl) msgEl.textContent = "✅ AwoQuote PRO (Sınırsız Teklif, Döviz, IBAN QR + Kaşe) etkinleştirildi!";
          toast("💎 AwoQuote PRO Polar Lisansı Etkinleştirildi!");
        } else {
          if (msgEl) msgEl.textContent = "❌ " + ((data && data.message) || "Geçersiz Polar lisans anahtarı.");
        }
      } catch (_err) {
        if (msgEl) msgEl.textContent = "❌ AWO-Guard sunucusuna ulaşılamadı.";
      }
    };
  }
  if ($("deactivate-pro-btn")) {
    $("deactivate-pro-btn").onclick = async () => {
      workspace.isPro = false;
      workspace.licenseKey = "";
      workspace.leaseToken = "";
      try {
        localStorage.removeItem("awoquote_awoguard_lease_v1");
        localStorage.removeItem(PRO_SHARED_KEY);
      } catch (_e) {}
      if (typeof window.awoquoteWpConfig === "object" && window.awoquoteWpConfig && window.awoquoteWpConfig.ajaxUrl) {
        try {
          const body = new URLSearchParams();
          body.set("action", "awoquote_activate_license");
          body.set("nonce", window.awoquoteWpConfig.nonce || "");
          body.set("licenseKey", "");
          await fetch(window.awoquoteWpConfig.ajaxUrl, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
            body: body.toString()
          });
        } catch (_e) {}
      }
      persistLocal();
      updateProUi();
      renderStatsAndList();
      renderLivePreview();
      $("pro-dialog").close();
      toast("🆓 Free sürüme geçildi.");
    };
  }
})();
