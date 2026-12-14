const STREAMLIT_URL = "https://tcfl-onetext.streamlit.app"; // 部署 Streamlit 後改成實際網址
const PAGE = document.body.dataset.page || "home";
const ST = { text: "", target: 3 };
const SAMPLE = "週末晚上，我跟室友一起去夜市。夜市裡人很多，也很熱鬧。我們一到夜市就去買珍珠奶茶，一杯五十塊，有點貴。老闆很親切，還送我們兩張折價券。後來我們看到一家賣衣服的店，室友想買一件外套，可是她猶豫了很久，因為顏色太多了。最後她用三百塊買了一件藍色的。回家的時候，我們雖然很累，但是覺得很開心。";
const I = {
  cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/><path d="M7 10h6M7 14h4"/></svg>',
  formula: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="8" width="6" height="8" rx="1.5"/><rect x="16" y="8" width="6" height="8" rx="1.5"/><path d="M10 12h4" stroke-dasharray="2 2"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/></svg>',
  gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  split: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="8" height="16" rx="1.5"/><rect x="14" y="4" width="8" height="16" rx="1.5"/><path d="M5 9h2M17 13h2M5 13h2M17 9h2"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2M21 12h0"/></svg>',
  brush: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M12 3v18M6 12h12M8 17l-3 3M16 17l3 3"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
  speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a2 2 0 0 1 2-2h11"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
};
const TOOLS = [
  { id: 1, icon: "cards", name: "生詞簡報製作提示詞生成器", where: "HTML · GitHub Pages", why: "自動從課文抓出本課生詞，帶入國教院等級、拼音、詞性與官方例句，先看生詞卡預覽，再一鍵送進 AI 做成簡報。" },
  { id: 2, icon: "formula", name: "語法點簡報製作提示詞生成器", where: "HTML · GitHub Pages", why: "自動找出課文用到的 TBCL 語法點，畫出句型公式，附課文原句，產出含正誤對比與練習的簡報提示詞。" },
  { id: 3, icon: "image", name: "生詞示意表徵圖／影片生成器", where: "HTML · GitHub Pages", why: "選一個抽象生詞，自動帶入英文詞義與課文情境，產出單張圖、四格漫畫或短影片的生成提示詞。" },
  { id: 4, icon: "gauge", name: "教材比對資料庫／國教院等級比對", where: "HTML ＋ Python · Streamlit", why: "改寫課文前先量難度：逐詞標出 TBCL 第 1–7 級，算出超綱比例與 95% 詞彙覆蓋的建議程度。" },
  { id: 5, icon: "split", name: "Information Gap 工作單生成器", where: "HTML ＋ Python · Streamlit", why: "把課文自動拆成 A／B 互補挖空學習單，附提問句型與答案，學生一定要開口問對方才能完成。" },
  { id: 6, icon: "wave", name: "聲調與鼻韻母辨音備課助手", where: "HTML ＋ Python · Streamlit", own: true, why: "痛點：學生常混淆 -n／-ng 和聲調。自動找出課文裡的鼻韻母字，從 TBCL 配出最小對比詞，直接在課堂播音考聽辨。" },
  { id: 7, icon: "brush", name: "漢字部件與以舊帶新辨析器", where: "HTML · GitHub Pages", own: true, why: "痛點：新字記不住。標出超綱漢字，列出學生已學過、含同一字的詞來以舊帶新，並產出部件拆解與易混字提示詞。" },
  { id: 8, icon: "timer", name: "課堂角色扮演與互動計時器", where: "HTML · GitHub Pages", own: true, why: "痛點：活動分組和計時很花時間。一鍵隨機分組、分角色、發必用生詞任務卡，大字倒數帶完整個活動。" },
];
let DICT = new Map(), BYKEY = new Map(), GRAM = [], CHARS = {}, SYL = new Set(), MAXLEN = 1;

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const lvNum = l => l ? parseInt(l, 10) + (String(l).includes("*") ? 0.5 : 0) : 99;
const band = n => n <= 2.5 ? "基礎" : n <= 4.5 ? "進階" : n < 99 ? "精熟" : "未收錄";
const cls = (n, t) => n >= 99 ? "x" : n > t + 0.5 ? "c" : n > t - 1.5 ? "b" : "a";
const isHan = ch => /[㐀-鿿]/.test(ch);
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 1800); }
async function copyText(txt, el) {
  try { await navigator.clipboard.writeText(txt); toast("已複製，可貼到任何 AI 工具"); }
  catch (e) { if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } toast("已選取文字，請按 Ctrl／⌘ + C"); }
}
function speak(t) {
  try { if (!window.speechSynthesis) throw 0; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "zh-TW"; u.rate = 0.8;
    const v = speechSynthesis.getVoices().find(v => /zh[-_]TW/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^zh/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); }
  catch (e) { toast("這個瀏覽器不支援朗讀，請改用 Chrome 或 Safari"); }
}
function save() { try { localStorage.setItem("onetext", JSON.stringify(ST)); } catch (e) {} }
function load() { try { Object.assign(ST, JSON.parse(localStorage.getItem("onetext") || "{}")); } catch (e) {} if (!ST.text) ST.text = SAMPLE; }

/* ---------- pinyin ---------- */
const TONE = { "ā":["a",1],"á":["a",2],"ǎ":["a",3],"à":["a",4],"ē":["e",1],"é":["e",2],"ě":["e",3],"è":["e",4],"ī":["i",1],"í":["i",2],"ǐ":["i",3],"ì":["i",4],"ō":["o",1],"ó":["o",2],"ǒ":["o",3],"ò":["o",4],"ū":["u",1],"ú":["u",2],"ǔ":["u",3],"ù":["u",4],"ǖ":["v",1],"ǘ":["v",2],"ǚ":["v",3],"ǜ":["v",4],"ü":["v",0] };
function flat(py) { let base = "", tones = []; for (const ch of py.toLowerCase()) { const t = TONE[ch]; if (t) { base += t[0]; tones.push(t[1]); } else if (/[a-z]/.test(ch)) { base += ch; tones.push(0); } } return { base, tones }; }
function sylls(py, n) {
  const parts = py.split(/['’\s-]+/).filter(Boolean);
  if (parts.length === n) { const out = parts.map(p => { const f = flat(p); return { b: f.base, t: f.tones.find(x => x) || 5 }; }); if (out.every(s => SYL.has(s.b))) return out; }
  const { base, tones } = flat(py.replace(/['’\s-]/g, "")); const L = base.length, memo = new Map();
  function go(i, k) { const key = i + "," + k; if (memo.has(key)) return memo.get(key); let r = null;
    if (k === 0) r = i === L ? [] : null;
    else for (let j = Math.min(L, i + 6); j > i && !r; j--) { const s = base.slice(i, j); if (SYL.has(s) && !(i > 0 && /^[aoe]/.test(s))) { const rest = go(j, k - 1); if (rest) r = [{ b: s, t: tones.slice(i, j).find(x => x) || 5 }, ...rest]; } }
    memo.set(key, r); return r; }
  return go(0, n);
}
const NASAL = [["an","ang"],["en","eng"],["in","ing"],["ian","iang"],["uan","uang"]];
function nasalOf(b) { for (const [n, ng] of NASAL.slice().reverse()) { if (b.endsWith(ng)) return { fam: n + "/" + ng, kind: "-ng", swap: b.slice(0, -ng.length) + n }; if (b.endsWith(n) && !b.endsWith("ng")) return { fam: n + "/" + ng, kind: "-n", swap: b.slice(0, -n.length) + ng }; } return null; }

/* ---------- text analysis ---------- */
const NUM = /^[一二三四五六七八九十百千萬兩]+$/;
function segment(text) {
  const toks = []; let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (!isHan(ch)) { toks.push({ w: ch, punct: true }); i++; continue; }
    let hit = null;
    for (let L = Math.min(MAXLEN, text.length - i); L >= 1; L--) { const s = text.slice(i, i + L); if (DICT.has(s)) { hit = s; break; } }
    if (!hit) { const m = text.slice(i).match(/^[一二三四五六七八九十百千萬兩]+/); hit = m && m[0].length > 1 ? m[0] : ch; }
    if (hit.length === 1 && NUM.test(hit)) { const m = text.slice(i).match(/^[一二三四五六七八九十百千萬兩]+/); if (m && m[0].length > 1 && !DICT.has(text.slice(i, i + 2))) hit = m[0]; }
    const e = DICT.get(hit), num = NUM.test(hit) && hit.length > 1;
    toks.push({ w: hit, e, num, n: e ? lvNum(e[1]) : num ? 1 : (hit.length === 1 && CHARS[hit]) ? lvNum(CHARS[hit]) : 99 });
    i += hit.length;
  }
  const out = [];
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (!t.punct && t.w.length === 1 && !t.num) { let j = k; while (j < toks.length && !toks[j].punct && toks[j].w.length === 1 && !toks[j].num) j++;
      const run = toks.slice(k, j); if (run.length > 1 && run.some(x => x.n >= 99 && !CHARS[x.w])) { out.push({ w: run.map(x => x.w).join(""), n: 99 }); k = j - 1; continue; } }
    out.push(t);
  }
  return out;
}
const sentences = t => t.split(/(?<=[。！？!?])/).map(s => s.trim()).filter(Boolean);
const sentenceWith = (t, w) => sentences(t).find(s => s.includes(w)) || "";
function vocab(text) { const seen = new Set(); return segment(text).filter(t => !t.punct && !seen.has(t.w) && seen.add(t.w)); }
const newWords = () => vocab(ST.text).filter(v => v.w.length > 1 && !v.num && v.n >= ST.target - 0.5);
function coverLevel(words) { if (!words.length) return null; for (let L = 1; L <= 7; L++) if (words.filter(t => t.n <= L + 0.5).length / words.length >= 0.95) return L; return 8; }
function gramRegex(name) {
  const s = name.replace(/[「」]/g, "").replace(/[（(][^）)]*[）)]/g, "");
  const segs = s.split(/…+|\.{2,}/).map(x => x.replace(/[^㐀-鿿]/g, "")).filter(Boolean);
  if (!/…|\.\./.test(name) || segs.join("").length < 2) return null;
  return new RegExp(segs.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^。！？]{0,16}"));
}
function gramSegs(name) { return name.replace(/[「」]/g, "").split(/(…+|\.{2,})/).filter(Boolean).map(x => /^(…+|\.{2,})$/.test(x) ? null : x); }
const foundGrammar = () => GRAM.map(g => ({ g, re: gramRegex(g[0]) })).filter(x => x.re).map(x => ({ ...x, s: sentences(ST.text).filter(s => x.re.test(s)) })).filter(x => x.s.length);
function nasalRows(fam = "all") {
  const lim = ST.target + 1.5, rows = [];
  vocab(ST.text).filter(v => v.e).forEach(v => { const sy = sylls(v.e[2], v.w.length); if (!sy) return; v.sy = sy;
    sy.forEach((s, k) => { const na = nasalOf(s.b); if (!na || (fam !== "all" && na.fam !== fam)) return;
      const key = sy.map((x, j) => (j === k ? na.swap : x.b) + x.t).join(" ");
      const mate = (BYKEY.get(key) || []).filter(e => lvNum(e[1]) <= lim && e[0] !== v.w)[0];
      rows.push({ v, ch: v.w[k], s, na, mate }); }); });
  return rows;
}
function aiLinks(getText) {
  return `<div class="ai-row"><button class="btn" data-act="copy">${I.copy}複製提示詞</button><a class="btn soft" data-act="gpt" target="_blank" rel="noopener" href="#">${I.out}在 ChatGPT 生成</a><a class="btn soft" data-act="claude" target="_blank" rel="noopener" href="#">${I.out}在 Claude 生成</a></div>`;
}
function bindAI(box, getText, preEl) {
  box.querySelector('[data-act="copy"]').onclick = () => copyText(getText(), preEl);
  const upd = () => { const q = encodeURIComponent(getText()); box.querySelector('[data-act="gpt"]').href = "https://chatgpt.com/?q=" + q; box.querySelector('[data-act="claude"]').href = "https://claude.ai/new?q=" + q; };
  box.querySelectorAll("a[data-act]").forEach(a => a.addEventListener("mousedown", upd)); box.querySelectorAll("a[data-act]").forEach(a => a.addEventListener("focus", upd)); upd();
}

/* ---------- router ---------- */
function route() { PAGE === "home" ? renderHome() : renderTool(+PAGE); updPill(); }
function updPill() { $("#pillTxt").textContent = "本課：" + ST.text.slice(0, 26) + (ST.text.length > 26 ? "…" : ""); $("#pill").hidden = PAGE === "home"; }
function levelSelect(id) { return `<select id="${id}">${[1,2,3,4,5,6,7].map(n => `<option value="${n}" ${n === ST.target ? "selected" : ""}>TBCL 第 ${n} 級・${band(n)}</option>`).join("")}</select>`; }

/* ---------- home ---------- */
function liveLine(id) {
  const nw = newWords(), fg = foundGrammar(), nr = nasalRows(), toks = segment(ST.text).filter(t => !t.punct);
  const hardChars = [...new Set([...ST.text].filter(isHan))].filter(c => CHARS[c] && lvNum(CHARS[c]) > ST.target + 0.5);
  return { 1: `已抓出 ${nw.length} 個本課生詞`, 2: fg.length ? `找到語法點：${fg.slice(0, 2).map(x => x.g[0]).join("、")}` : "可搜尋 496 條 TBCL 語法點", 3: nw.length ? `建議視覺化：${nw.sort((a, b) => b.n - a.n)[0].w}` : "選一個生詞開始", 4: `${toks.length} 詞・超綱 ${toks.filter(t => t.n > ST.target + 0.5 && t.n < 99).length} 個`, 5: `可挖空 A／B 各 4 格`, 6: `${nr.length} 個鼻韻母字・${nr.filter(r => r.mate).length} 組對比詞`, 7: `${hardChars.length} 個超綱漢字`, 8: `${Math.min(4, nw.length) ? "任務卡必用：" + nw.slice(0, 3).map(v => v.w).join("、") : "隨機分組 + 倒數"}` }[id];
}
function renderHome() {
  const tile = t => `<a class="tile ${t.own ? "own" : ""}" href="t${t.id}.html"><span class="num">0${t.id}</span><span class="ico">${I[t.icon]}</span><div><h3>${t.name}</h3><span class="where">${t.where}</span></div><p>${t.why.replace(/^痛點：/, "")}</p><span class="live" data-live="${t.id}"></span></a>`;
  $("#app").innerHTML = `
  <section class="stack" style="gap:6px"><span class="eyebrow">L2 華語教師備課・依國教院 TBCL 標準</span><h1>貼上一篇課文，備好一整堂課</h1><p class="muted" style="margin:0;max-width:62ch">貼一次就好。下面 8 個工具會同時讀這篇課文：抓生詞、找語法點、量難度、做學習單、配辨音練習、帶課堂活動。</p></section>
  <section class="desk">
    <div class="panel stack">
      <div class="row" style="justify-content:space-between;align-items:center"><label for="txt" style="margin:0">本課課文 <span class="eg" id="egTag">示例課文</span></label><button class="btn soft" id="useSample" style="padding:6px 12px">放回示例</button></div>
      <textarea id="txt" class="ruled" aria-label="本課課文">${esc(ST.text)}</textarea>
      <div class="row"><div class="grow"><label for="lvl">學生程度</label>${levelSelect("lvl")}</div><a class="btn amber" href="t4.html">看完整難度分析 →</a></div>
    </div>
    <aside class="snap" aria-label="本課快照">
      <span class="eyebrow">本課快照</span>
      <div class="big"><b id="sLv">—</b><span id="sLvTxt"></span></div>
      <div class="dist" id="sDist"></div>
      <div class="legend"><span><i style="background:var(--lv-a)"></i>已學</span><span><i style="background:var(--lv-b)"></i>本級</span><span><i style="background:var(--lv-c)"></i>超綱</span><span><i style="background:var(--lv-x)"></i>未收錄</span></div>
      <div class="kpis"><div class="kpi"><b id="k1">0</b><span>詞數</span></div><div class="kpi"><b id="k2">0</b><span>本課生詞</span></div><div class="kpi"><b id="k3">0</b><span>語法點</span></div></div>
      <div><span class="eyebrow">本課生詞</span><div class="chips" id="sWords" style="margin-top:6px"></div></div>
    </aside>
  </section>
  <section><div class="sec-head"><h2>基礎必備工具</h2><span class="muted small">5 項・課堂教學內容</span></div><div class="tiles">${TOOLS.slice(0, 5).map(tile).join("")}</div></section>
  <section><div class="sec-head"><h2>自創工具</h2><span class="muted small">3 項・針對 L2 學習者的真實痛點</span></div><div class="tiles">${TOOLS.slice(5).map(tile).join("")}</div></section>
  <p class="foot">詞彙、語法點、漢字等級：國家教育研究院《臺灣華語文能力基準》（TBCL）。課文只存在你的瀏覽器裡，不會上傳。</p>`;
  const upd = () => {
    const words = segment(ST.text).filter(t => !t.punct), c = { a: 0, b: 0, c: 0, x: 0 }; words.forEach(w => c[cls(w.n, ST.target)]++);
    const L = coverLevel(words), pc = k => words.length ? (c[k] / words.length * 100) : 0;
    $("#sLv").textContent = L ? (L > 7 ? "7+" : L) : "—"; $("#sLvTxt").innerHTML = L ? `建議程度：TBCL 第 ${L > 7 ? "7 級以上" : L + " 級"}<br><span class="small" style="color:var(--navy-sub)">95% 的詞落在此級以內</span>` : "請貼上課文";
    $("#sDist").innerHTML = [["a","lv-a"],["b","lv-b"],["c","lv-c"],["x","lv-x"]].map(([k, v]) => `<i style="width:${pc(k)}%;background:var(--${v})"></i>`).join("");
    const nw = newWords(); $("#k1").textContent = words.length; $("#k2").textContent = nw.length; $("#k3").textContent = foundGrammar().length;
    $("#sWords").innerHTML = nw.slice(0, 10).map(v => `<span class="chip">${esc(v.w)} <small>${v.e ? v.e[1] : "?"}</small></span>`).join("") || '<span class="small" style="color:var(--navy-sub)">沒有超過程度的詞</span>';
    document.querySelectorAll("[data-live]").forEach(el => el.textContent = liveLine(+el.dataset.live));
    $("#egTag").hidden = ST.text !== SAMPLE;
  };
  $("#txt").addEventListener("input", e => { ST.text = e.target.value; save(); upd(); });
  $("#lvl").addEventListener("change", e => { ST.target = +e.target.value; save(); upd(); });
  $("#useSample").onclick = () => { ST.text = SAMPLE; save(); $("#txt").value = SAMPLE; upd(); };
  upd();
}

/* ---------- tool shell ---------- */
function renderTool(id) {
  const t = TOOLS[id - 1];
  $("#app").innerHTML = `
  <div class="crumb"><a class="back" href="index.html">← 全部工具</a><span class="muted small">${t.where}</span>${t.where.includes("Python") ? `<a class="btn soft no-print" style="margin-left:auto;padding:6px 12px" target="_blank" rel="noopener" href="${STREAMLIT_URL}/?tool=${t.id}&text=${encodeURIComponent(ST.text.slice(0, 600))}&level=${ST.target}">${I.out}Python 版（Streamlit）</a>` : ""}</div>
  <section class="stack"><div class="tool-head ${t.own ? "own" : ""}"><span class="ico">${I[t.icon]}</span><div><span class="eyebrow">工具 0${t.id}${t.own ? "・自創" : ""}</span><h1 style="font-size:clamp(1.35rem,2.8vw,1.8rem)">${t.name}</h1></div></div><div class="why">${t.why}</div></section>
  <section class="work"><div class="panel stack" id="ctl"></div><div class="stack" id="out"></div></section>`;
  const ctl = $("#ctl");
  ctl.innerHTML = `<details class="txt"><summary>本課課文（${[...ST.text].filter(isHan).length} 字）・點開修改</summary><textarea id="txt" style="margin-top:8px">${esc(ST.text)}</textarea></details><div><label for="lvl">學生程度</label>${levelSelect("lvl")}</div><div class="stack" id="ctl2"></div>`;
  const fn = { 1: tool1, 2: tool2, 3: tool3, 4: tool4, 5: tool5, 6: tool6, 7: tool7, 8: tool8 }[id];
  const api = fn($("#ctl2"), $("#out"));
  $("#txt").addEventListener("input", e => { ST.text = e.target.value; save(); api.reset && api.reset(); api.run(); updPill(); });
  $("#lvl").addEventListener("change", e => { ST.target = +e.target.value; save(); api.reset && api.reset(); api.run(); });
  api.run();
}
function chipsHTML(list, picked, key = "w") { return list.map(v => `<button class="chip" data-k="${esc(v[key])}" aria-pressed="${picked.has(v[key])}">${esc(v[key])} <small>${v.e ? v.e[1] : v.lv || "?"}</small></button>`).join(""); }
function bindChips(box, picked, cb, single) { box.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const k = b.dataset.k; if (single) { picked.clear(); picked.add(k); } else picked.has(k) ? picked.delete(k) : picked.add(k); cb(); }); }
function tabbed(out, previewTitle) {
  out.innerHTML = `<div class="panel stack"><div class="out-head"><div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-tab="p">${previewTitle}</button><button role="tab" aria-selected="false" data-tab="a">AI 提示詞</button></div><span class="muted small" id="hint"></span></div><div id="pv"></div><div id="ap" hidden class="stack"><pre class="prompt" id="pr"></pre><div id="ai"></div></div></div>`;
  out.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { out.querySelectorAll("[data-tab]").forEach(x => x.setAttribute("aria-selected", x === b)); $("#pv").hidden = b.dataset.tab !== "p"; $("#ap").hidden = b.dataset.tab !== "a"; });
  $("#ai").innerHTML = aiLinks(); bindAI($("#ai"), () => $("#pr").textContent, $("#pr"));
}
const hlIn = (s, w) => esc(s).split(esc(w)).join(`<span class="hl">${esc(w)}</span>`);

/* ---------- 1 生詞 ---------- */
function tool1(ctl, out) {
  let picked = null;
  ctl.innerHTML = `<div><span class="lab">本課生詞（點選增減）</span><div class="chips" id="ch"></div></div>
    <div class="row"><div class="grow"><label for="sc">標註方式</label><select id="sc"><option>繁體＋漢語拼音</option><option>繁體＋注音＋漢語拼音</option></select></div><div class="grow"><label for="sf">簡報形式</label><select id="sf"><option>講解版：每詞一頁</option><option>互動版：講解＋填空＋配對</option></select></div></div>`;
  tabbed(out, "生詞卡預覽");
  const run = () => {
    const vs = vocab(ST.text).filter(v => v.w.length > 1 && !v.num);
    if (!picked) picked = new Set(newWords().map(v => v.w));
    $("#ch").innerHTML = chipsHTML(vs, picked); bindChips($("#ch"), picked, run);
    const sel = vs.filter(v => picked.has(v.w)); $("#hint").textContent = `${sel.length} 張卡`;
    $("#pv").innerHTML = sel.length ? `<div class="cards">${sel.map(v => `<div class="vcard"><button class="say" data-say="${esc(v.w)}" aria-label="朗讀 ${esc(v.w)}">${I.speak}</button><span class="w">${esc(v.w)}</span><span class="py">${v.e ? v.e[2] : "—"}　${v.e && v.e[3] ? v.e[3] : ""}</span><span><span class="badge lv ${cls(v.n, ST.target)}">TBCL ${v.e ? v.e[1] : "未收錄"}</span></span><span class="s">${hlIn(sentenceWith(ST.text, v.w), v.w)}</span></div>`).join("")}</div>` : `<p class="muted">左邊點選要教的生詞。</p>`;
    $("#pv").querySelectorAll("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
    $("#pr").textContent = `你是對外華語教學與簡報設計專家。請根據以下課文與生詞，直接寫出完整的生詞教學簡報內容（${$("#sf").value}）。
學生程度：TBCL 第 ${ST.target} 級（${band(ST.target)}）；標註方式：${$("#sc").value}。

【課文】
${ST.text}

【本課生詞｜拼音｜詞性｜國教院等級｜課文原句｜官方例句】
${sel.map(v => `${v.w}｜${v.e ? v.e[2] : "待確認"}｜${v.e && v.e[3] ? v.e[3] : "—"}｜${v.e ? "第" + v.e[1] + "級" : "未收錄"}｜${sentenceWith(ST.text, v.w)}｜${v.e && v.e[4] ? v.e[4] : "—"}`).join("\n") || "（請先選生詞）"}

【每一頁請寫出】
1. 封面：課名與 3 個學習目標。
2. 情境導入：用課文情境提 2 個問題，引出生詞。
3. 每個生詞一頁：拼音、詞性、用第 ${ST.target} 級以內的詞寫出的簡單解釋、2 個常見搭配、課文原句、1 個新的生活例句、建議的圖片內容。
4. 易混詞或常見偏誤 1 頁（例如 ✓／✗ 對比）。
5. 練習 2 頁：5 題填空、5 題配對，附答案。
所有例句不得使用超過第 ${ST.target + 1} 級的詞；不確定的拼音請標「待確認」。請用表格或條列，方便我直接貼進簡報。`;
  };
  $("#sc").onchange = run; $("#sf").onchange = run;
  return { run, reset: () => picked = null };
}

/* ---------- 2 語法 ---------- */
function tool2(ctl, out) {
  let pick = null;
  ctl.innerHTML = `<div><span class="lab">課文中找到的 TBCL 語法點</span><div class="chips" id="found"></div></div>
    <div><label for="q">搜尋其他語法點（共 ${GRAM.length} 條）</label><input type="text" id="q" placeholder="例：把、比、了、雖然"><div class="chips" id="res" style="margin-top:8px"></div></div>
    <div><label for="err">我班學生的常見偏誤（選填）</label><textarea id="err" style="min-height:80px" placeholder="例：我一到夜市，就我去買奶茶。（把主語放在「就」後面）"></textarea></div>`;
  tabbed(out, "句型預覽");
  const run = () => {
    const f = foundGrammar(); if (!pick && f.length) pick = f[0].g;
    const chip = g => `<button class="chip" data-g="${esc(g[0])}" aria-pressed="${!!pick && pick[0] === g[0]}">${esc(g[0])} <small>${g[1]}</small></button>`;
    $("#found").innerHTML = f.length ? f.map(x => chip(x.g)).join("") : '<span class="muted small">沒有找到，請用下方搜尋。</span>';
    const q = $("#q").value.trim(); $("#res").innerHTML = q ? GRAM.filter(g => g[0].includes(q)).slice(0, 14).map(chip).join("") || '<span class="muted small">找不到</span>' : "";
    ctl.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { pick = GRAM.find(g => g[0] === b.dataset.g); run(); });
    if (!pick) { $("#pv").innerHTML = '<p class="muted">請選一個語法點。</p>'; $("#pr").textContent = ""; return; }
    const re = gramRegex(pick[0]), own = re ? sentences(ST.text).filter(s => re.test(s)) : [];
    const lits = gramSegs(pick[0]).filter(Boolean).map(x => x.replace(/[^㐀-鿿]/g, "")).filter(Boolean);
    const mark = s => { let h = esc(s); lits.forEach(l => h = h.split(l).join(`<span class="hl">${l}</span>`)); return h; };
    $("#hint").textContent = `TBCL 第 ${pick[1]} 級`;
    $("#pv").innerHTML = `<div class="stack"><div class="formula">${gramSegs(pick[0]).map(x => x === null ? '<span class="slot">＿＿</span>' : `<span class="lit">${esc(x.replace(/[「」]/g, ""))}</span>`).join("")}</div>
      <div><span class="lab">官方例句（國教院）</span><p class="reading" style="margin:0">${mark(pick[2])}</p></div>
      ${own.length ? `<div><span class="lab">本課課文原句</span>${own.map(s => `<p class="reading" style="margin:0">${mark(s)}</p>`).join("")}</div>` : ""}</div>`;
    $("#pr").textContent = `你是對外華語語法教學專家。請直接寫出語法點「${pick[0]}」的完整教學簡報內容。
學生程度：TBCL 第 ${ST.target} 級（${band(ST.target)}）；此語法點在國教院 TBCL 列為第 ${pick[1]} 級。

【官方例句】${pick[2]}
${own.length ? "【本課課文原句】\n" + own.join("\n") + "\n" : ""}${$("#err").value.trim() ? "【我班學生的常見偏誤】\n" + $("#err").value.trim() + "\n" : ""}
【每一頁請寫出】
1. 情境導入：用課文情境說明什麼時候會用到這個句型。
2. 結構公式：用「成分＋成分」表示，標出主語和動詞的位置。
3. 意思與用法：什麼時候用、什麼時候不能用，和相近句型怎麼分。
4. 例句：從課文原句開始，再寫 3 個由易到難的例句。
5. 正誤對比 ✓／✗：至少 3 組，說明錯在哪裡。
6. 練習：句子重組、改錯、看圖造句各 3 題，附答案。
所有例句只用第 ${ST.target} 級以內的詞彙。`;
  };
  $("#q").oninput = run; $("#err").oninput = run;
  return { run, reset: () => pick = null };
}

/* ---------- 3 表徵 ---------- */
function tool3(ctl, out) {
  let picked = null;
  ctl.innerHTML = `<div><span class="lab">選一個要視覺化的生詞</span><div class="chips" id="ch"></div></div>
    <div><label for="mean">英文詞義（給生圖工具看）</label><input type="text" id="mean"></div>
    <div class="row"><div class="grow"><label for="ty">表徵類型</label><select id="ty"><option value="one">單張示意圖</option><option value="four">四格漫畫</option><option value="video">5 秒短影片</option></select></div>
    <div class="grow"><label for="sty">風格</label><select id="sty"><option value="flat vector illustration, bright and clean">扁平插畫</option><option value="warm Taiwanese everyday-life illustration">台式生活插畫</option><option value="cute 3D characters, soft lighting">3D 可愛角色</option></select></div></div>`;
  tabbed(out, "圖卡預覽");
  const run = (newPick) => {
    const vs = vocab(ST.text).filter(v => v.w.length > 1 && !v.num);
    if (!picked || !vs.some(v => v.w === picked)) { picked = (vs.filter(v => v.n >= ST.target).sort((a, b) => b.n - a.n)[0] || vs[0] || {}).w; newPick = true; }
    const set = new Set([picked]); $("#ch").innerHTML = chipsHTML(vs, set); bindChips($("#ch"), set, () => { picked = [...set][0]; run(true); }, true);
    const e = DICT.get(picked); if (newPick === true) $("#mean").value = e && e[5] ? e[5] : "";
    const ctx = sentenceWith(ST.text, picked), ty = $("#ty").value, mean = $("#mean").value.trim(), sty = $("#sty").value;
    const what = mean || "(type the meaning here)";
    const prompt = ty === "four" ? `A 4-panel comic strip. Panel 1: the setting. Panels 2-3: a character slowly shows "${what}" through actions and facial expressions. Panel 4: the result. Same two young characters in every panel` : ty === "video" ? `A 5-second video, one continuous shot: a young person clearly shows "${what}" with body language and facial expression` : `One clear illustration of a young person showing "${what}" with clear body language and facial expression`;
    $("#hint").textContent = e ? `TBCL 第 ${e[1]} 級` : "";
    $("#pv").innerHTML = `<div class="vis"><div class="frame">${ty === "four" ? `<div class="panels4"><div>1 場景</div><div>2 動作</div><div>3 表情</div><div>4 結果</div></div>` : `<div class="pic">${ty === "video" ? "▶ 5 秒短影片<br>" : ""}AI 生成的圖放這裡<br>（畫面不放文字，讓學生先猜）</div>`}<div class="cap"><b>${esc(picked)}</b> <span class="py">${e ? e[2] : ""}</span><div class="small muted">${hlIn(ctx, picked)}</div></div></div>
      <div class="stack"><div><span class="lab">課堂用法</span><ol class="small" style="margin:0;padding-left:18px"><li>只放圖，請學生猜意思。</li><li>出示「${esc(picked)}」和拼音，按 ${I.speak.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"')} 聽發音。</li><li>回到課文句子，請學生用新詞說一句話。</li></ol></div><button class="btn soft" id="say3">${I.speak}朗讀「${esc(picked)}」</button></div></div>`;
    $("#say3").onclick = () => speak(picked);
    $("#pr").textContent = `【英文提示詞：貼到 ChatGPT、Gemini 或其他生圖工具】
${prompt}. Scene: ${ctx ? "an evening night market in Taiwan, two young friends shopping" : "everyday life in Taiwan"}. ${sty}. Simple background, no text, no letters, no watermark.

【教學目標】生詞「${picked}」${e ? "（" + e[2] + "，TBCL 第" + e[1] + "級）" : ""}
【課文情境】${ctx}
【畫面要求】只呈現一個重點動作或狀態，人物表情清楚，畫面裡不要出現任何文字。`;
  };
  ["#ty", "#sty"].forEach(s => $(s).onchange = run); $("#mean").oninput = run;
  return { run, reset: () => picked = null };
}

/* ---------- 4 等級 ---------- */
function tool4(ctl, out) {
  ctl.innerHTML = `<p class="small muted" style="margin:0">把滑鼠移到課文裡的詞上，可以看到等級與拼音。<br>資料：國教院 TBCL 詞語表 14,427 詞（第 1–7 級）。單詞細節可查 <a href="https://coct.naer.edu.tw/" target="_blank" rel="noopener">國教院華語文語料庫與標準</a>。</p>`;
  out.innerHTML = `<div class="panel stack"><div class="out-head"><h2>難度報告</h2><span class="muted small" id="hint"></span></div><div class="meter" id="meter"></div><div class="bar4" id="bar"></div>
    <div class="legend"><span><i style="background:var(--lv-a)"></i>已學</span><span><i style="background:var(--lv-b)"></i>本級</span><span><i style="background:var(--lv-c)"></i>超綱</span><span><i style="background:var(--lv-x)"></i>未收錄</span></div>
    <div class="reading" id="read"></div></div><div class="panel"><div class="tw"><table id="tb"></table></div></div>`;
  const run = () => {
    const toks = segment(ST.text), words = toks.filter(t => !t.punct), t = ST.target, c = { a: 0, b: 0, c: 0, x: 0 }; words.forEach(w => c[cls(w.n, t)]++);
    const L = coverLevel(words), pc = k => words.length ? c[k] / words.length * 100 : 0;
    $("#hint").textContent = `${words.length} 詞・超綱 ${c.c}（${Math.round(pc("c"))}%）・未收錄 ${c.x}`;
    $("#meter").innerHTML = [1,2,3,4,5,6,7].map(n => `<div class="${L && n <= Math.min(L, 7) ? "on" : ""} ${n === t ? "tg" : ""}">第${n}級</div>`).join("");
    $("#bar").innerHTML = [["a","lv-a"],["b","lv-b"],["c","lv-c"],["x","lv-x"]].map(([k, v]) => `<i style="width:${pc(k)}%;background:var(--${v})"></i>`).join("");
    $("#read").innerHTML = toks.map(x => x.punct ? esc(x.w) : `<span class="lv ${cls(x.n, t)}" title="${x.e ? "第" + x.e[1] + "級　" + x.e[2] : x.n < 99 ? "虛詞（依漢字等級）" : "TBCL 未收錄"}">${esc(x.w)}</span>`).join("");
    const hard = vocab(ST.text).filter(v => v.n > t + 0.5).sort((a, b) => b.n - a.n);
    $("#tb").innerHTML = `<tr><th>超綱／未收錄詞</th><th>等級</th><th>拼音</th><th>建議</th></tr>` + (hard.map(v => `<tr><td><b>${esc(v.w)}</b></td><td class="n">${v.e ? v.e[1] : CHARS[v.w] ? "字 " + CHARS[v.w] : "—"}</td><td class="py">${v.e ? v.e[2] : "—"}</td><td>${v.n >= 99 ? "專有名詞或口語，加註解即可" : v.n > t + 2 ? "建議換成較簡單的說法" : "列為本課生詞"}</td></tr>`).join("") || `<tr><td colspan="4">沒有超過第 ${t} 級的詞。</td></tr>`);
  };
  return { run };
}

/* ---------- 5 資訊差 ---------- */
function tool5(ctl, out) {
  let seed = 0;
  ctl.innerHTML = `<div class="row"><div class="grow"><label for="nb">每人挖空數</label><input type="number" id="nb" min="2" max="10" value="4"></div><button class="btn soft" id="shuf">換一組空格</button></div>
    <p class="small muted" style="margin:0">優先挖數字、名詞和動作詞。A 挖掉的 B 有，B 挖掉的 A 有，兩人必須互相提問才能完成。</p>
    <div class="stack" style="gap:6px"><span class="lab">教師版答案</span><pre class="prompt" id="key" style="max-height:220px"></pre><div class="row"><button class="btn" id="prt">列印學習單</button><button class="btn soft" id="cpk">${I.copy}複製文字</button></div></div>`;
  out.innerHTML = `<div class="sheets"><div class="sheet a"><span class="role">學生 A</span><div class="hd"><b>夜市資訊差</b><span>姓名：＿＿＿＿　日期：＿＿＿</span></div><div class="body" id="sa"></div><ol id="qa"></ol></div>
    <div class="sheet b"><span class="role">學生 B</span><div class="hd"><b>夜市資訊差</b><span>姓名：＿＿＿＿　日期：＿＿＿</span></div><div class="body" id="sb"></div><ol id="qb"></ol></div></div>`;
  const run = () => {
    const toks = segment(ST.text), n = Math.max(2, Math.min(10, +$("#nb").value || 4)), cand = [], used = new Set();
    toks.forEach((t, i) => { if (t.punct || used.has(t.w)) return; const p = t.e ? t.e[3] : ""; if (t.num || (t.w.length > 1 && /^(N|V)/.test(p) && !/^Vaux/.test(p))) { cand.push(i); used.add(t.w); } });
    const rot = cand.length ? seed % cand.length : 0, order = cand.slice(rot).concat(cand.slice(0, rot)), A = new Set(), B = new Set();
    order.forEach((i, k) => { if (k % 2 === 0 && A.size < n) A.add(i); else if (B.size < n) B.add(i); });
    const ask = t => t.num ? "多少？／幾個？" : /^V/.test(t.e ? t.e[3] : "") ? "他們做了什麼？" : "是什麼？";
    const draw = (mine, L) => { let c = 0; const qs = [], keys = [];
      const html = toks.map((t, i) => { if (!mine.has(i)) return esc(t.w); c++; keys.push(`${L}${c} ${t.w}`); const before = toks.slice(Math.max(0, i - 4), i).filter(x => !x.punct).map(x => x.w).join(""); qs.push(`問對方：「${before}……${ask(t)}」→ 填 ${L}${c}`); return `<span class="gap">${L}${c}</span>`; }).join("");
      return { html, qs, keys }; };
    const a = draw(A, "A"), b = draw(B, "B");
    $("#sa").innerHTML = a.html; $("#sb").innerHTML = b.html;
    $("#qa").innerHTML = a.qs.map(q => `<li>${esc(q)}</li>`).join(""); $("#qb").innerHTML = b.qs.map(q => `<li>${esc(q)}</li>`).join("");
    $("#key").textContent = `A 版答案：${a.keys.join("　")}\nB 版答案：${b.keys.join("　")}\n\n活動步驟：\n1. 兩人一組，不能看對方的紙。\n2. 輪流用提問句問對方，把空格補完。\n3. 完成後一起朗讀全文，再對答案。`;
    $("#cpk").onclick = () => copyText(`【學生 A】\n${$("#sa").innerText}\n${a.qs.join("\n")}\n\n【學生 B】\n${$("#sb").innerText}\n${b.qs.join("\n")}\n\n${$("#key").textContent}`);
  };
  $("#prt").onclick = () => window.print(); $("#nb").oninput = run; $("#shuf").onclick = () => { seed++; run(); };
  return { run };
}

/* ---------- 6 辨音 ---------- */
function tool6(ctl, out) {
  let score = { ok: 0, all: 0 };
  ctl.innerHTML = `<div><label for="fam">練習重點</label><select id="fam"><option value="all">全部鼻韻母</option>${NASAL.map(([a, b]) => `<option>${a}/${b}</option>`).join("")}</select></div>
    <p class="small muted" style="margin:0">最小對比詞＝只差 -n／-ng、聲調相同、且不超過學生程度 +1 級的 TBCL 詞。按 ▶ 由電腦唸其中一個，學生選聽到的是哪一個。</p>
    <div class="stack" style="gap:6px"><span class="lab">課文中的鼻韻母字</span><div class="tw"><table id="nt"></table></div></div>`;
  out.innerHTML = `<div class="panel stack"><div class="out-head"><h2>聽辨挑戰</h2><span class="score" id="sc">0 / 0</span></div><div class="pairs" id="pairs"></div></div>
    <div class="panel stack"><div class="out-head"><h2>雙音節聲調表</h2><span class="muted small">框起來的是要變調的組合・點詞可聽</span></div><div class="tw"><div class="tonegrid" id="tg" style="min-width:520px"></div></div></div>`;
  const run = () => {
    const rows = nasalRows($("#fam").value), pairs = [], seen = new Set();
    rows.forEach(r => { if (r.mate && !seen.has(r.v.w + r.mate[0])) { seen.add(r.v.w + r.mate[0]); pairs.push([{ w: r.v.w, py: r.v.e[2] }, { w: r.mate[0], py: r.mate[2] }, r.na.fam]); } });
    $("#nt").innerHTML = `<tr><th>字</th><th>課文詞</th><th>韻尾</th><th>對比詞</th></tr>` + (rows.map(r => `<tr><td><b>${r.ch}</b></td><td>${esc(r.v.w)} <span class="py">${r.v.e[2]}</span></td><td class="n">${r.na.kind}</td><td>${r.mate ? esc(r.mate[0]) + ' <span class="py">' + r.mate[2] + "</span>" : "—"}</td></tr>`).join("") || `<tr><td colspan="4">沒有找到。</td></tr>`);
    score = { ok: 0, all: 0 }; $("#sc").textContent = "0 / 0";
    $("#pairs").innerHTML = pairs.map((p, i) => `<div class="pair" data-i="${i}"><div class="out-head"><span class="badge lv b">${p[2]}</span><button class="btn" data-play="${i}" style="padding:6px 12px">▶ 播放</button></div><div class="opts">${p.slice(0, 2).map((o, j) => `<button data-pick="${j}"><b>${esc(o.w)}</b><span class="py">${o.py}</span></button>`).join("")}</div></div>`).join("") || '<p class="muted">這篇課文沒有可配對的詞，換一個練習重點試試。</p>';
    const ans = {};
    $("#pairs").querySelectorAll("[data-play]").forEach(b => b.onclick = () => { const i = +b.dataset.play; ans[i] = Math.random() < 0.5 ? 0 : 1; speak(pairs[i][ans[i]].w); b.closest(".pair").querySelectorAll("[data-pick]").forEach(x => x.className = ""); });
    $("#pairs").querySelectorAll("[data-pick]").forEach(b => b.onclick = () => { const card = b.closest(".pair"), i = +card.dataset.i; if (ans[i] === undefined) { toast("先按 ▶ 播放"); return; }
      const right = +b.dataset.pick === ans[i]; b.className = right ? "right" : "wrong"; if (!right) card.querySelector(`[data-pick="${ans[i]}"]`).className = "right"; score.all++; if (right) score.ok++; $("#sc").textContent = `${score.ok} / ${score.all}`; delete ans[i]; });
    const two = vocab(ST.text).filter(v => v.e && v.w.length === 2).map(v => ({ v, sy: sylls(v.e[2], 2) })).filter(x => x.sy);
    const T = ["1", "2", "3", "4", "輕"], key = s => s.t === 5 ? "輕" : String(s.t);
    let g = `<div class="h"></div>` + T.map(t => `<div class="h">後 ${t}</div>`).join("");
    T.slice(0, 4).forEach(a => { g += `<div class="h">前 ${a}</div>`; T.forEach(b => { const ws = two.filter(x => key(x.sy[0]) === a && key(x.sy[1]) === b); g += `<div class="${a === "3" && b === "3" ? "sandhi" : ""}">${ws.map(x => `<span data-w="${esc(x.v.w)}" title="${x.v.e[2]}">${esc(x.v.w)}</span>`).join("")}</div>`; }); });
    $("#tg").innerHTML = g; $("#tg").querySelectorAll("[data-w]").forEach(s => s.onclick = () => speak(s.dataset.w));
  };
  $("#fam").onchange = run;
  return { run };
}

/* ---------- 7 漢字 ---------- */
function tool7(ctl, out) {
  let cur = null;
  ctl.innerHTML = `<div><span class="lab">課文漢字（數字＝TBCL 漢字等級，橘色＝超綱）</span><div class="ctiles" id="ct"></div></div>`;
  tabbed(out, "以舊帶新");
  const run = () => {
    const chars = [...new Set([...ST.text].filter(isHan))].map(c => ({ c, lv: CHARS[c] || "?", n: CHARS[c] ? lvNum(CHARS[c]) : 99 }));
    const hard = chars.filter(x => x.n > ST.target + 0.5); if (!cur || !chars.some(x => x.c === cur)) cur = (hard[0] || chars[0] || {}).c;
    $("#ct").innerHTML = chars.sort((a, b) => b.n - a.n).map(x => `<button class="ctile" data-c="${x.c}" aria-pressed="${x.c === cur}"><b>${x.c}</b><span class="badge lv ${cls(x.n, ST.target)}">${x.lv}</span></button>`).join("");
    $("#ct").querySelectorAll("[data-c]").forEach(b => b.onclick = () => { cur = b.dataset.c; run(); });
    if (!cur) return;
    const inText = vocab(ST.text).filter(v => v.w.includes(cur) && v.w.length > 1).map(v => v.w);
    const old = [...DICT.values()].filter(e => e[0].includes(cur) && e[0].length > 1 && lvNum(e[1]) <= ST.target + 0.5 && !inText.includes(e[0])).sort((a, b) => lvNum(a[1]) - lvNum(b[1])).slice(0, 8);
    const next = [...DICT.values()].filter(e => e[0].includes(cur) && e[0].length > 1 && lvNum(e[1]) > ST.target + 0.5 && lvNum(e[1]) <= ST.target + 2 && !inText.includes(e[0])).slice(0, 6);
    $("#hint").textContent = `漢字第 ${CHARS[cur] || "?"} 級`;
    $("#pv").innerHTML = `<div class="web"><div class="core">${cur}</div><div><div class="k">① 學生已經學過（先複習）</div><div class="chips">${old.map(e => `<span class="chip" data-say="${esc(e[0])}">${esc(e[0])} <small>${e[1]}</small></span>`).join("") || '<span class="muted small">沒有已學過的詞，這是全新的字</span>'}</div>
      <div class="k">② 本課要學</div><div class="chips">${inText.map(w => `<span class="chip" data-say="${esc(w)}" aria-pressed="true">${esc(w)}</span>`).join("") || `<span class="chip">${cur}</span>`}</div>
      <div class="k">③ 之後會遇到</div><div class="chips">${next.map(e => `<span class="chip" data-say="${esc(e[0])}">${esc(e[0])} <small>${e[1]}</small></span>`).join("") || '<span class="muted small">—</span>'}</div></div></div>`;
    $("#pv").querySelectorAll("[data-say]").forEach(b => b.onclick = () => speak(b.dataset.say));
    $("#pr").textContent = `你是漢字教學專家。學生程度：TBCL 第 ${ST.target} 級。請為「${cur}」（TBCL 漢字第 ${CHARS[cur] || "?"} 級）寫一頁漢字教學內容。

學生已學過的詞：${old.map(e => e[0]).join("、") || "無"}
本課詞：${inText.join("、") || cur}

請寫出：
1. 部件拆解：部首和其他部件，各部件的意思或聲音線索。只寫有根據的字源；如果是幫助記憶的說法，請標明「記憶法，非字源」。
2. 易混字：1–2 個字形相近的字，用表格比較字形和意思的差別。
3. 以舊帶新：先用學過的詞複習，再帶出本課詞，各寫 1 個例句。
4. 3 題隨堂練習：選字填空、找錯字、部件組字，附答案。`;
  };
  return { run };
}

/* ---------- 8 課堂 ---------- */
function tool8(ctl, out) {
  ctl.innerHTML = `<div><label for="names">學生名單（一行一位）<span class="eg">示例</span></label><textarea id="names" style="min-height:96px">${Array.from({ length: 12 }, (_, i) => "學生 " + (i + 1)).join("\n")}</textarea></div>
    <div class="row"><div class="grow"><label for="gs">每組人數</label><input type="number" id="gs" min="2" max="6" value="3"></div><div class="grow"><label for="roles">角色</label><input type="text" id="roles" value="客人、老闆、室友"></div></div>
    <div><label for="plan">活動時間</label><select id="plan"><option value="2,5,3">準備 2・演出 5・分享 3 分鐘</option><option value="1,3,2">準備 1・演出 3・分享 2 分鐘</option><option value="3,8,4">準備 3・演出 8・分享 4 分鐘</option></select></div>
    <button class="btn" id="go">重新隨機分組</button>`;
  out.innerHTML = `<div class="panel stack"><div class="steps" id="steps"><div>準備</div><div>演出</div><div>分享</div></div>
    <div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--raise)" stroke-width="10"/><circle id="arc" cx="60" cy="60" r="52" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0"/></svg><div class="t"><b id="tm">02:00</b><span class="muted" id="ph">準備</span></div></div>
    <div class="row" style="justify-content:center"><button class="btn amber" id="start">開始</button><button class="btn soft" id="skip">下一段</button><button class="btn soft" id="reset">重設</button></div></div>
    <div class="panel stack"><div class="out-head"><h2>分組與任務卡</h2><span class="muted small">每組要用到 3 個本課生詞</span></div><div class="groups" id="grp"></div></div>`;
  const PH = ["準備", "演出", "分享"]; let left = 0, total = 1, phase = 0, h = null;
  const plan = () => $("#plan").value.split(",").map(Number);
  const show = () => { $("#tm").textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0"); $("#ph").textContent = PH[phase] || "完成"; $("#arc").setAttribute("stroke-dashoffset", String(326.7 * (1 - left / total))); $("#steps").querySelectorAll("div").forEach((d, i) => d.className = i === phase ? "on" : ""); };
  const beep = () => { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = 0.15; o.start(); o.stop(a.currentTime + 0.5); } catch (e) {} };
  const enter = p => { phase = p; if (p < 3) { total = left = plan()[p] * 60; } else { total = 1; left = 0; clearInterval(h); h = null; $("#start").textContent = "開始"; } show(); };
  const reset = () => { clearInterval(h); h = null; $("#start").textContent = "開始"; enter(0); };
  $("#start").onclick = () => { if (h) { clearInterval(h); h = null; $("#start").textContent = "繼續"; return; } if (phase >= 3) enter(0); $("#start").textContent = "暫停";
    h = setInterval(() => { if (left > 0) { left--; show(); } else { beep(); enter(phase + 1); } }, 1000); };
  $("#skip").onclick = () => { beep(); enter(Math.min(3, phase + 1)); }; $("#reset").onclick = reset; $("#plan").onchange = reset;
  const mk = () => {
    const names = shuffle($("#names").value.split("\n").map(s => s.trim()).filter(Boolean)), gs = Math.max(2, +$("#gs").value || 3), roles = $("#roles").value.split(/[、,，]/).map(s => s.trim()).filter(Boolean), must = newWords().map(v => v.w);
    const groups = []; for (let i = 0; i < names.length; i += gs) groups.push(names.slice(i, i + gs));
    $("#grp").innerHTML = groups.map((g, k) => `<div class="gcard"><h3>第 ${k + 1} 組</h3>${g.map((n, i) => `<div>${esc(n)}　<b>${esc(roles[i % roles.length] || "觀察員")}</b></div>`).join("")}<div class="must">必用詞：<b>${shuffle(must).slice(0, 3).map(esc).join("、") || "—"}</b></div></div>`).join("");
  };
  $("#go").onclick = mk; reset(); mk();
  return { run: mk };
}

/* ---------- boot ---------- */
fetch("data/tbcl.json").then(r => r.json()).then(d => {
  d.w.forEach(e => { DICT.set(e[0], e); MAXLEN = Math.max(MAXLEN, e[0].length); });
  d.w.forEach(e => { if (e[0].length === 1) { const f = flat(e[2].split(/['’\s-]/)[0]); if (f.base) SYL.add(f.base); } });
  ["a","ai","an","ang","ao","e","ei","en","eng","er","o","ou"].forEach(s => SYL.add(s));
  d.w.forEach(e => { const sy = sylls(e[2], e[0].length); if (sy) { const k = sy.map(s => s.b + s.t).join(" "); (BYKEY.get(k) || BYKEY.set(k, []).get(k)).push(e); } });
  GRAM = d.g; CHARS = d.c; MAXLEN = Math.min(MAXLEN, 8); load(); route();
}).catch(() => { $("#app").innerHTML = '<p class="panel">詞表載入失敗，請重新整理頁面。</p>'; });
