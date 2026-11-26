<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit;
}
?>
<div id="awoquote-root" data-theme="auto">
    <div class="shell">
        <aside>
            <div>
                <div class="logo">Awo<span>Quote</span><small id="aq-plan-badge">FREE 2.2.0</small></div>
                <div class="tag">Fiyat Teklifi, Proforma &amp; AwoBom Köprüsü</div>
            </div>
            <nav aria-label="Teklif ekranları">
                <button type="button" data-view="builder" class="active">
                    <span>✎ &nbsp; Teklif Hazırla</span>
                </button>
                <button type="button" data-view="list">
                    <span>▤ &nbsp; Teklif Listesi</span>
                    <span class="nav-count" id="nav-count-quotes">0</span>
                </button>
                <button type="button" data-view="company">
                    <span>🏢 &nbsp; Firma, IBAN &amp; Kaşe</span>
                </button>
            </nav>
            <div class="bottom">
                <button type="button" class="btn" id="open-pro-modal" style="width:100%;background:linear-gradient(135deg,#d97706,#eab308);color:#0f2438;font-weight:800;">
                    🔑 <span id="aq-pro-btn-label">AWO-Guard PRO Lisans ($19/Yıl)</span>
                </button>
                <button type="button" class="btn secondary" id="open-ai-modal" style="width:100%;color:#38bdf8;border-color:#0284c7;">
                    🧠 <span id="aq-ai-btn-label">AI Motoru: On-Prem Ollama</span>
                </button>
                <button type="button" class="btn secondary" id="save-wp" style="width:100%;color:#fff;border-color:#35586e;">💾 WordPress'e Kaydet</button>
                <div>
                    <label for="aq-theme">Görünüm (Day / Night)</label>
                    <select id="aq-theme">
                        <option value="auto">◐ Otomatik (Sistem/Sayfa)</option>
                        <option value="light">☀ Gündüz (Açık)</option>
                        <option value="dark">☾ Gece (Koyu)</option>
                    </select>
                </div>
                <div>
                    <label for="aq-shortcode">Ön Yüz Teklif Portalı (PRO)</label>
                    <input id="aq-shortcode" readonly value="[awoquote]" style="background:#0c1e2e;color:#93c5fd;border-color:#35586e;padding:6px 10px;font-size:11px;font-family:monospace;">
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
                    <button type="button" class="btn secondary" id="export-json" style="font-size:11px;padding:6px 9px;color:#fff;border-color:#35586e;">📦 JSON İndir</button>
                    <label for="import-json" class="btn secondary" style="font-size:11px;padding:6px 9px;color:#fff;border-color:#35586e;margin:0;cursor:pointer;">📂 Yükle</label>
                    <input id="import-json" type="file" accept="application/json,.json" class="hidden">
                </div>
            </div>
        </aside>

        <main>
            <div class="top">
                <div>
                    <div class="eyebrow">AwoExpense ➔ AwoStock ➔ AwoBom ➔ AwoQuote · Hibrit AI (Ollama &amp; Groq) · [awoquote]</div>
                    <h1 id="heading">AwoBom ve AwoStock ile bağlı akıllı fiyat teklifi.</h1>
                    <p class="muted" id="subtitle">AwoBom'da maliyeti hesaplanan reçeteleri veya AwoStock stok kalemlerini tek tıkla teklife çekin, AI ile şartname yazın ve A4 Proforma yazdırın.</p>
                </div>
                <div class="actions" style="margin-top:0">
                    <button type="button" class="btn secondary" id="new-quote-btn">＋ Yeni Teklif</button>
                    <button type="button" class="btn secondary" id="ai-spec-btn">🤖 AI Teknik Şartname / Not Yaz <span class="pro-tag">PRO</span></button>
                    <button type="button" class="btn" id="print-current-btn">🖨️ A4 Teklif / Proforma Yazdır</button>
                    <button type="button" class="btn secondary" id="wa-current-btn">💬 WhatsApp Gönder <span class="pro-tag">PRO</span></button>
                </div>
            </div>

            <div class="stats" id="stats"></div>

            <!-- VIEW 1: QUOTE BUILDER -->
            <section id="builder" class="view">
                <div class="grid">
                    <div class="card">
                        <div class="row">
                            <h2>Teklif &amp; Müşteri Bilgileri</h2>
                            <span class="badge info" id="editing-badge">Yeni / Düzenlenen Teklif</span>
                        </div>
                        <div class="three">
                            <div>
                                <label for="q-no">Teklif / Proforma No</label>
                                <input id="q-no" placeholder="TKF-2026-001">
                            </div>
                            <div>
                                <label for="q-date">Düzenleme Tarihi</label>
                                <input id="q-date" type="date">
                            </div>
                            <div>
                                <label for="q-valid">Geçerlilik Tarihi</label>
                                <input id="q-valid" type="date">
                            </div>
                        </div>
                        <div class="two">
                            <div>
                                <label for="q-customer">Müşteri Firma / Kurum Adı</label>
                                <input id="q-customer" placeholder="Örn. Marmara Lojistik A.Ş.">
                            </div>
                            <div>
                                <label for="q-attn">İlgili Kişi / Departman</label>
                                <input id="q-attn" placeholder="Örn. Sn. Kerem Aydın (Satınalma)">
                            </div>
                        </div>
                        <div class="two">
                            <div>
                                <label for="q-tax">Müşteri Vergi Dairesi &amp; No</label>
                                <input id="q-tax" placeholder="Örn. Kadıköy V.D. · 9876543210">
                            </div>
                            <div>
                                <label for="q-tel">Müşteri Telefon / E-Posta</label>
                                <input id="q-tel" placeholder="+90 532 ...">
                            </div>
                        </div>
                        <div class="three">
                            <div>
                                <label for="q-subject">Teklif Konusu / Proje Adı</label>
                                <input id="q-subject" placeholder="Örn. Kamera ve Network Altyapı Kurulumu">
                            </div>
                            <div>
                                <label for="q-currency">Para Birimi <span class="pro-tag">PRO</span></label>
                                <select id="q-currency">
                                    <option value="TRY">₺ TRY — Türk Lirası (Free)</option>
                                    <option value="USD">$ USD — Amerikan Doları (PRO)</option>
                                    <option value="EUR">€ EUR — Euro (PRO)</option>
                                    <option value="GBP">£ GBP — İngiliz Sterlini (PRO)</option>
                                </select>
                            </div>
                            <div>
                                <label for="q-status">Teklif Durumu</label>
                                <select id="q-status">
                                    <option value="Taslak">Taslak</option>
                                    <option value="Gönderildi">Gönderildi</option>
                                    <option value="Onaylandı">Onaylandı</option>
                                    <option value="Reddedildi">Reddedildi</option>
                                </select>
                            </div>
                        </div>

                        <hr class="sep">

                        <!-- AwoBom & AwoStock Ecosystem Picker Bar -->
                        <div style="background:var(--surface-alt);border:1px dashed var(--border);border-radius:10px;padding:10px 12px;margin-bottom:12px;">
                            <div class="row" style="margin-bottom:6px;">
                                <strong style="font-size:12.5px;">🔗 AwoBom Üretim Reçetesi veya AwoStock Depo Kartından Kalem Çek <span class="pro-tag">PRO</span></strong>
                                <small class="muted" id="ecosystem-bridge-status">AwoBom &amp; AwoStock bağlantısı hazır</small>
                            </div>
                            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                                <select id="bom-stock-select" style="flex:1;min-width:220px;">
                                    <option value="">— AwoBom Reçetesi veya AwoStock Ürünü Seçin —</option>
                                </select>
                                <button type="button" class="btn secondary" id="add-from-bom-btn">⚙️ Seçili Reçete / Ürünü Teklife Ekle</button>
                            </div>
                        </div>

                        <div class="row">
                            <h3>Ürün / Hizmet Kalemleri</h3>
                            <button type="button" class="btn secondary" id="add-item-btn">＋ Manuel Kalem Ekle</button>
                        </div>
                        <div class="tablewrap">
                            <table class="items-table">
                                <thead>
                                    <tr>
                                        <th style="width:38%">Açıklama / Ürün / Hizmet</th>
                                        <th style="width:12%">Birim</th>
                                        <th style="width:12%">Miktar</th>
                                        <th style="width:16%">Birim Fiyat</th>
                                        <th style="width:12%">KDV %</th>
                                        <th style="width:10%">Tutar</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody id="items-tbody"></tbody>
                            </table>
                        </div>

                        <div class="totals-bar">
                            <div>
                                <label for="q-discount" style="margin-top:0">Genel İskonto Oranı (%)</label>
                                <input id="q-discount" type="number" min="0" max="100" step="0.5" value="0" style="max-width:130px">
                            </div>
                            <div class="totals-box" id="live-totals"></div>
                        </div>

                        <div class="actions">
                            <button type="button" class="btn" id="save-quote-btn">✓ Teklifi Kaydet / Güncelle</button>
                            <button type="button" class="btn secondary" id="print-quote-btn2">🖨️ A4 Proforma &amp; Teklif Yazdır</button>
                        </div>
                    </div>

                    <div class="card">
                        <div class="row">
                            <h2>Canlı A4 Teklif / Proforma Önizleme</h2>
                            <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;font-size:12px;">
                                <input type="checkbox" id="include-qr-stamp" checked style="width:auto">
                                <span>IBAN QR + Kaşe/İmza Göster <span class="pro-tag">PRO</span></span>
                            </label>
                        </div>
                        <div id="live-a4-preview" class="a4-preview-box"></div>
                    </div>
                </div>
            </section>

            <!-- VIEW 2: SAVED QUOTES LIST -->
            <section id="list" class="view hidden">
                <div class="card">
                    <div class="row">
                        <div>
                            <h2>Kayıtlı Teklifler &amp; Proformalar (AwoBom'dan Gelenler Dahil)</h2>
                            <p class="muted">Free sürümde 5 teklif, PRO sürümde sınırsız teklif kaydedebilir ve Excel CSV dökümü alabilirsiniz.</p>
                        </div>
                        <div class="actions" style="margin-top:0">
                            <button type="button" class="btn secondary" id="export-csv-btn">📊 Excel CSV İndir <span class="pro-tag">PRO</span></button>
                        </div>
                    </div>
                    <div id="quotes-table-wrap" class="tablewrap"></div>
                </div>
            </section>

            <!-- VIEW 3: COMPANY, IBAN & STAMP SETTINGS -->
            <section id="company" class="view hidden">
                <div class="card">
                    <h2>Firma Bilgileri, Banka IBAN &amp; Dijital Kaşe/İmza</h2>
                    <p class="muted">A4 Fiyat Teklifi ve Proforma Fatura üzerinde yer alacak kurumsal başlık, ödeme IBAN QR kodu ve kaşe görseli.</p>
                    <div class="two">
                        <div>
                            <label for="c-name">Firma Ticari Unvanı</label>
                            <input id="c-name">
                        </div>
                        <div>
                            <label for="c-tax">Vergi Dairesi &amp; Vergi/Mersis No</label>
                            <input id="c-tax">
                        </div>
                    </div>
                    <div class="two">
                        <div>
                            <label for="c-phone">Telefon</label>
                            <input id="c-phone">
                        </div>
                        <div>
                            <label for="c-email">E-Posta / Web</label>
                            <input id="c-email">
                        </div>
                    </div>
                    <label for="c-address">Adres</label>
                    <input id="c-address">
                    <div class="two">
                        <div>
                            <label for="c-bank">Banka &amp; Şube Adı</label>
                            <input id="c-bank">
                        </div>
                        <div>
                            <label for="c-iban">IBAN (Teklif Altında QR Koda Dönüşür <span class="pro-tag">PRO</span>)</label>
                            <input id="c-iban">
                        </div>
                    </div>
                    <div class="two">
                        <div>
                            <label for="c-logo-file">Firma Logosu (PNG / JPEG)</label>
                            <input id="c-logo-file" type="file" accept="image/png,image/jpeg">
                        </div>
                        <div>
                            <label for="c-stamp-file">Dijital Kaşe / İmza Görseli <span class="pro-tag">PRO</span></label>
                            <input id="c-stamp-file" type="file" accept="image/png,image/jpeg">
                        </div>
                    </div>
                    <label for="c-terms">Teklif Altı Standart Şartlar &amp; Notlar</label>
                    <textarea id="c-terms" rows="4"></textarea>
                    <div class="actions">
                        <button type="button" class="btn" id="save-company-btn">💾 Firma Ayarlarını Uygula</button>
                    </div>
                </div>
            </section>
        </main>
    </div>

    <div id="toast" role="status" aria-live="polite" hidden></div>

    <!-- AI ENGINE MODAL (DUAL / TRIPLE MODE: ON-PREM OLLAMA + AWO CLOUD + GROQ) -->
    <dialog id="ai-dialog">
        <div class="row">
            <h2>🧠 AWO Hibrit Yapay Zeka Motoru (Ollama On-Prem &amp; Groq Cloud)</h2>
            <button type="button" class="btn secondary" id="close-ai">Kapat ×</button>
        </div>
        <p class="muted">Bu ayar <b>AwoExpense</b>, <b>AwoStock</b>, <b>AwoBom</b> ve <b>AwoQuote</b> arasında ortak kullanılır (`awo_ai_settings_v1`).</p>
        <div style="margin-top:10px;">
            <label for="ai-provider">Aktif AI Sağlayıcısı Seçin</label>
            <select id="ai-provider">
                <option value="ollama">🏠 1. On-Premise Yerel AI (Ollama — Veri Şirket Dışına Çıkmaz / Ücretsiz)</option>
                <option value="awocloud">☁️ 2. AWO Cloud AI (Anahtar Gerekmez — Hazır Kurumsal Bulut)</option>
                <option value="groq">⚡ 3. Groq Cloud API (Kendi API Anahtarınız — Llama-3.3-70B Ultra Hızlı)</option>
            </select>
        </div>
        <div class="two" style="margin-top:10px;">
            <div>
                <label for="ai-ollama-url">Ollama Sunucu Adresi (On-Premise)</label>
                <input id="ai-ollama-url" value="http://localhost:11434" placeholder="http://localhost:11434">
            </div>
            <div>
                <label for="ai-ollama-model">Ollama Model Adı</label>
                <input id="ai-ollama-model" value="qwen2.5:7b" placeholder="qwen2.5:7b veya llama3.2">
            </div>
        </div>
        <div class="two" style="margin-top:10px;">
            <div>
                <label for="ai-groq-key">Groq Cloud API Anahtarı (Opsiyonel BYOK)</label>
                <input id="ai-groq-key" type="password" placeholder="gsk_...">
            </div>
            <div>
                <label for="ai-groq-model">Groq Model Adı</label>
                <input id="ai-groq-model" value="llama-3.3-70b-versatile">
            </div>
        </div>
        <div class="actions" style="margin-top:14px;">
            <button type="button" class="btn" id="save-ai-btn">💾 AI Motorunu Kaydet</button>
        </div>
    </dialog>

    <dialog id="pro-dialog">
        <div class="row">
            <h2>🔑 AwoQuote PRO — AWO-Guard v1.0 Polar Lisans ($19/Yıl)</h2>
            <button type="button" class="btn secondary" id="close-pro">Kapat ×</button>
        </div>
        <p class="muted" id="pro-trigger-reason">AwoBom reçete aktarımı, AI şartname yazarı, çoklu döviz, sınırsız teklif ve IBAN QR + Kaşe için Polar PRO lisansınızı etkinleştirin.</p>
        <div class="card" style="margin:14px 0;background:var(--surface-alt);">
            <h3 style="margin-bottom:8px">🚀 AwoQuote PRO ile Açılan Özellikler:</h3>
            <ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.7">
                <li><b>🔗 AwoBom Reçetesi &amp; AwoStock Stok Kartından Tek Tıkla Kalem/Maliyet Çekme</b></li>
                <li><b>🧠 Hibrit AI (On-Prem Ollama / Groq) ile Otomatik Teknik Şartname ve Teklif Notu Yazma</b></li>
                <li><b>Sınırsız Fiyat Teklifi &amp; Proforma Kaydı + Çoklu Döviz (`₺ TRY`, `$ USD`, `€ EUR`, `£ GBP`)</b></li>
                <li><b>🖨️ A4 Teklif Altına Otomatik IBAN Ödeme QR Kodu + Dijital Kaşe/İmza Görseli</b></li>
                <li><b>💬 Tek Tıkla WhatsApp Teklif Özeti &amp; 📊 Excel CSV Teklif Listesi Dökümü</b></li>
            </ul>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
                <a href="https://buy.polar.sh/polar_cl_GW89oXAaJf5QqjMuMqvBK17uraTjLGCNeOK7n2b8inh" target="_blank" rel="noopener noreferrer" class="btn" style="flex:1;text-align:center;text-decoration:none;background:linear-gradient(135deg,#f59e0b,#eab308);color:#0f2438;font-weight:800;">
                    💳 Polar ile AwoQuote PRO Al ($19/Yıl)
                </a>
                <a href="https://buy.polar.sh/polar_cl_OBPp6aT5pZPKqUeMHq4iEXzFwgOzCt7LJIZWh33d2m8" target="_blank" rel="noopener noreferrer" class="btn secondary" style="flex:1;text-align:center;text-decoration:none;border-color:#38bdf8;color:#7dd3fc;">
                    🌐 21 Eklenti Master PRO Bundle ($99/Yıl)
                </a>
            </div>
        </div>
        <label for="pro-license-input">Polar Lisans Anahtarınız (<code>AWO-QUOTE-...</code> veya <code>AWO-SUITE-...</code>)</label>
        <input id="pro-license-input" placeholder="AWO-QUOTE-XXXX-XXXX-XXXX veya AWO-SUITE-XXXX" value="">
        <div id="pro-modal-msg" style="font-size:12.5px;margin-top:8px;color:#fde047;"></div>
        <div class="actions">
            <button type="button" class="btn" id="activate-pro-btn" style="background:#10b981;color:#052e16;font-weight:800;">✅ Lisansı Doğrula &amp; PRO'yu Aç</button>
            <button type="button" class="btn secondary" id="deactivate-pro-btn">🆓 Free Sürüme Dön</button>
        </div>
    </dialog>
</div>
