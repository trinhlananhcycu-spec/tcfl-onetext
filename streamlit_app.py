"""一文成課 Python 版：教材等級比對、Information Gap 工作單、聲調與鼻韻母辨音。

資料：國家教育研究院《臺灣華語文能力基準》(TBCL) 詞語表、語法點、漢字表（data/tbcl.json）。
"""
import html
import json
import random
import re
from pathlib import Path

import pandas as pd
import streamlit as st

DATA = Path(__file__).parent / "data" / "tbcl.json"
SAMPLE = (
    "週末晚上，我跟室友一起去夜市。夜市裡人很多，也很熱鬧。我們一到夜市就去買珍珠奶茶，一杯五十塊，有點貴。"
    "老闆很親切，還送我們兩張折價券。後來我們看到一家賣衣服的店，室友想買一件外套，可是她猶豫了很久，因為顏色太多了。"
    "最後她用三百塊買了一件藍色的。回家的時候，我們雖然很累，但是覺得很開心。"
)
TOOLS = {
    4: "教材比對資料庫／國教院等級比對",
    5: "Information Gap 工作單生成器",
    6: "聲調與鼻韻母辨音備課助手",
}
HUB_URL = "https://trinhlananhcycu-spec.github.io/tcfl-onetext/"  # GitHub Pages 首頁
UNKNOWN = 99
COVERAGE = 0.95
MAX_WORD_LEN = 8
NUM_RE = re.compile(r"^[一二三四五六七八九十百千萬兩]+$")
HAN_RE = re.compile(r"[㐀-鿿]")
TONE_MARKS = {
    "ā": ("a", 1), "á": ("a", 2), "ǎ": ("a", 3), "à": ("a", 4),
    "ē": ("e", 1), "é": ("e", 2), "ě": ("e", 3), "è": ("e", 4),
    "ī": ("i", 1), "í": ("i", 2), "ǐ": ("i", 3), "ì": ("i", 4),
    "ō": ("o", 1), "ó": ("o", 2), "ǒ": ("o", 3), "ò": ("o", 4),
    "ū": ("u", 1), "ú": ("u", 2), "ǔ": ("u", 3), "ù": ("u", 4),
    "ǖ": ("v", 1), "ǘ": ("v", 2), "ǚ": ("v", 3), "ǜ": ("v", 4), "ü": ("v", 0),
}
NASAL = [("an", "ang"), ("en", "eng"), ("in", "ing"), ("ian", "iang"), ("uan", "uang")]


def lv_num(level):
    if not level:
        return UNKNOWN
    return int(str(level)[0]) + (0.5 if "*" in str(level) else 0)


def band(n):
    if n <= 2.5:
        return "基礎"
    if n <= 4.5:
        return "進階"
    return "精熟" if n < UNKNOWN else "未收錄"


def level_class(n, target):
    if n >= UNKNOWN:
        return "x"
    if n > target + 0.5:
        return "c"
    return "b" if n > target - 1.5 else "a"


# ---------- pinyin ----------
def flatten(py):
    base, tones = "", []
    for ch in py.lower():
        if ch in TONE_MARKS:
            b, t = TONE_MARKS[ch]
            base += b
            tones.append(t)
        elif "a" <= ch <= "z":
            base += ch
            tones.append(0)
    return base, tones


def first_tone(tones):
    return next((t for t in tones if t), 5)


def split_syllables(py, n, syllables):
    parts = [p for p in re.split(r"['’\s-]+", py) if p]
    if len(parts) == n:
        out = []
        for p in parts:
            b, t = flatten(p)
            out.append((b, first_tone(t)))
        if all(b in syllables for b, _ in out):
            return out
    base, tones = flatten(re.sub(r"['’\s-]", "", py))
    memo = {}

    def go(i, k):
        if (i, k) in memo:
            return memo[(i, k)]
        res = None
        if k == 0:
            res = [] if i == len(base) else None
        else:
            for j in range(min(len(base), i + 6), i, -1):
                s = base[i:j]
                if s in syllables and not (i > 0 and s[0] in "aoe"):
                    rest = go(j, k - 1)
                    if rest is not None:
                        res = [(s, first_tone(tones[i:j]))] + rest
                        break
        memo[(i, k)] = res
        return res

    return go(0, n)


def nasal_of(b):
    for n, ng in reversed(NASAL):
        if b.endswith(ng):
            return f"{n}/{ng}", "-ng", b[: -len(ng)] + n
        if b.endswith(n) and not b.endswith("ng"):
            return f"{n}/{ng}", "-n", b[: -len(n)] + ng
    return None


# ---------- data ----------
@st.cache_data(show_spinner="載入國教院 TBCL 詞表…")
def load_data():
    raw = json.loads(DATA.read_text(encoding="utf-8"))
    words = {w[0]: w for w in raw["w"]}
    syllables = {flatten(re.split(r"['’\s-]", w[2])[0])[0] for w in raw["w"] if len(w[0]) == 1}
    syllables |= {"a", "ai", "an", "ang", "ao", "e", "ei", "en", "eng", "er", "o", "ou"}
    by_key = {}
    for w in raw["w"]:
        sy = split_syllables(w[2], len(w[0]), syllables)
        if sy:
            by_key.setdefault(" ".join(f"{b}{t}" for b, t in sy), []).append(w)
    return words, raw["c"], raw["g"], syllables, by_key


def segment(text, words, chars):
    toks, i = [], 0
    while i < len(text):
        ch = text[i]
        if not HAN_RE.match(ch):
            toks.append({"w": ch, "punct": True})
            i += 1
            continue
        hit = None
        for size in range(min(MAX_WORD_LEN, len(text) - i), 0, -1):
            if text[i : i + size] in words:
                hit = text[i : i + size]
                break
        num = re.match(r"^[一二三四五六七八九十百千萬兩]+", text[i:])
        if num and len(num.group()) > 1 and (not hit or len(hit) < len(num.group())):
            hit = num.group()
        hit = hit or ch
        entry = words.get(hit)
        is_num = bool(NUM_RE.match(hit)) and len(hit) > 1
        if entry:
            n = lv_num(entry[1])
        elif is_num:
            n = 1
        elif len(hit) == 1 and hit in chars:
            n = lv_num(chars[hit])
        else:
            n = UNKNOWN
        toks.append({"w": hit, "e": entry, "n": n, "num": is_num, "punct": False})
        i += len(hit)
    return toks


def unique_words(toks):
    seen, out = set(), []
    for t in toks:
        if not t["punct"] and t["w"] not in seen:
            seen.add(t["w"])
            out.append(t)
    return out


def cover_level(toks):
    words = [t for t in toks if not t["punct"]]
    if not words:
        return None
    for level in range(1, 8):
        if sum(t["n"] <= level + 0.5 for t in words) / len(words) >= COVERAGE:
            return level
    return 8


# ---------- UI ----------
CSS = """
<style>
.lv{border-radius:5px;padding:1px 2px}
.lv.a{background:#d9f2ec;color:#0c5e52}.lv.b{background:#dfe8fd;color:#1c47a8}
.lv.c{background:#fdebd0;color:#8a4c05}.lv.x{background:#fbe2e2;color:#a02a2a}
.reading{font-size:1.2rem;line-height:2.2}
.sheet{background:#fffefb;color:#1c2333;border:1px solid #ddd;border-radius:6px;padding:18px 20px;font-size:1.05rem;line-height:2.3}
.gap{display:inline-block;min-width:3.4em;border-bottom:2px solid #1c2333;text-align:center;font-size:.72rem;color:#6a7387;line-height:1.3}
.why{background:#fbefd9;color:#7c4a06;border-radius:12px;padding:10px 14px;margin-bottom:8px}
</style>
"""


def read_params():
    q = st.query_params
    tool = int(q.get("tool", 4)) if str(q.get("tool", "4")).isdigit() else 4
    tool = tool if tool in TOOLS else 4
    level = int(q.get("level", 3)) if str(q.get("level", "3")).isdigit() else 3
    return tool, min(max(level, 1), 7), q.get("text", "")


def tool_level(text, target, words, chars):
    st.markdown('<div class="why">改寫課文前先量難度：逐詞標出 TBCL 第 1–7 級，算出超綱比例與 95% 詞彙覆蓋的建議程度。</div>', unsafe_allow_html=True)
    toks = segment(text, words, chars)
    ws = [t for t in toks if not t["punct"]]
    if not ws:
        st.info("請在左側貼上課文。")
        return
    counts = {k: sum(level_class(t["n"], target) == k for t in ws) for k in "abcx"}
    level = cover_level(toks)
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("建議程度", f"第 {level} 級" if level and level <= 7 else "第 7 級以上")
    c2.metric("詞數", len(ws))
    c3.metric(f"超過第 {target} 級", counts["c"], f"{counts['c'] / len(ws):.0%}", delta_color="inverse")
    c4.metric("TBCL 未收錄", counts["x"])
    dist = pd.DataFrame({"詞數": [sum(1 for t in ws if t["n"] < UNKNOWN and int(t["n"]) == n) for n in range(1, 8)]}, index=[f"第{n}級" for n in range(1, 8)])
    st.bar_chart(dist, height=220, color="#1f5fd6")
    reading = "".join(
        html.escape(t["w"]) if t["punct"] else
        f'<span class="lv {level_class(t["n"], target)}" title="{("第" + t["e"][1] + "級 " + t["e"][2]) if t["e"] else "未收錄"}">{html.escape(t["w"])}</span>'
        for t in toks
    )
    st.markdown(f'<div class="reading">{reading}</div>', unsafe_allow_html=True)
    st.caption("綠＝已學　藍＝本級　橘＝超綱　紅＝TBCL 未收錄")
    hard = sorted((t for t in unique_words(toks) if t["n"] > target + 0.5), key=lambda t: -t["n"])
    rows = [{
        "詞": t["w"], "等級": t["e"][1] if t["e"] else "—", "拼音": t["e"][2] if t["e"] else "—",
        "建議": "專有名詞或口語，加註解即可" if t["n"] >= UNKNOWN else ("建議換成較簡單的說法" if t["n"] > target + 2 else "列為本課生詞"),
    } for t in hard]
    st.subheader("超綱／未收錄詞")
    st.dataframe(pd.DataFrame(rows) if rows else pd.DataFrame([{"詞": "沒有超綱詞"}]), hide_index=True, width="stretch")
    st.caption("資料：國家教育研究院《臺灣華語文能力基準》（TBCL）。單詞細節可查 https://coct.naer.edu.tw/")


def gap_candidates(toks):
    seen, out = set(), []
    for i, t in enumerate(toks):
        if t["punct"] or t["w"] in seen:
            continue
        pos = t["e"][3] if t["e"] else ""
        if t["num"] or (len(t["w"]) > 1 and re.match(r"^(N|V)", pos) and not pos.startswith("Vaux")):
            seen.add(t["w"])
            out.append(i)
    return out


def tool_gap(text, words, chars):
    st.markdown('<div class="why">把課文自動拆成 A／B 互補挖空學習單：A 挖掉的 B 有，B 挖掉的 A 有，學生一定要開口問對方才能完成。</div>', unsafe_allow_html=True)
    toks = segment(text, words, chars)
    cand = gap_candidates(toks)
    if len(cand) < 2:
        st.info("課文太短，請貼上較長的課文。")
        return
    c1, c2 = st.columns([1, 1])
    n = c1.slider("每人挖空數", 2, 10, 4)
    if c2.button("換一組空格"):
        st.session_state.seed = st.session_state.get("seed", 0) + 1
    rot = st.session_state.get("seed", 0) % len(cand)
    order = cand[rot:] + cand[:rot]
    a_set, b_set = set(), set()
    for k, i in enumerate(order):
        if k % 2 == 0 and len(a_set) < n:
            a_set.add(i)
        elif len(b_set) < n:
            b_set.add(i)

    def ask(t):
        if t["num"]:
            return "多少？／幾個？"
        return "他們做了什麼？" if t["e"] and t["e"][3].startswith("V") else "是什麼？"

    def draw(mine, label):
        out, qs, keys, c = [], [], [], 0
        for i, t in enumerate(toks):
            if i not in mine:
                out.append(html.escape(t["w"]))
                continue
            c += 1
            before = "".join(x["w"] for x in toks[max(0, i - 4) : i] if not x["punct"])
            keys.append(f"{label}{c} {t['w']}")
            qs.append(f"問對方：「{before}……{ask(t)}」→ 填 {label}{c}")
            out.append(f'<span class="gap">{label}{c}</span>')
        return "".join(out), qs, keys

    a_html, a_q, a_k = draw(a_set, "A")
    b_html, b_q, b_k = draw(b_set, "B")
    col_a, col_b = st.columns(2)
    for col, title, body, qs in ((col_a, "學生 A", a_html, a_q), (col_b, "學生 B", b_html, b_q)):
        with col:
            st.markdown(f"**{title}**　姓名：＿＿＿＿")
            st.markdown(f'<div class="sheet">{body}</div>', unsafe_allow_html=True)
            st.markdown("\n".join(f"{i}. {q}" for i, q in enumerate(qs, 1)))
    with st.expander("教師版答案與活動步驟"):
        st.write("A 版答案：" + "　".join(a_k))
        st.write("B 版答案：" + "　".join(b_k))
        st.markdown("1. 兩人一組，不能看對方的紙。\n2. 輪流用提問句問對方，把空格補完。\n3. 完成後一起朗讀全文，再對答案。")
    strip = lambda s: re.sub(r"<[^>]+>", "＿＿", s)
    sheet = (f"【學生 A】\n{html.unescape(strip(a_html))}\n" + "\n".join(a_q) +
             f"\n\n【學生 B】\n{html.unescape(strip(b_html))}\n" + "\n".join(b_q) +
             "\n\n【答案】\n" + "　".join(a_k + b_k))
    st.download_button("下載學習單（.txt）", sheet, file_name="information-gap.txt")


def tool_sound(text, target, words, chars, syllables, by_key):
    st.markdown('<div class="why">痛點：學生常混淆 -n／-ng 和聲調。自動找出課文裡的鼻韻母字，從 TBCL 配出只差 -n／-ng 的最小對比詞，並把雙音節詞依聲調組合分類。</div>', unsafe_allow_html=True)
    fam = st.selectbox("練習重點", ["全部鼻韻母"] + [f"{a}/{b}" for a, b in NASAL])
    limit = target + 1.5
    rows, pairs, two = [], [], []
    for t in unique_words(segment(text, words, chars)):
        e = t["e"]
        if not e:
            continue
        sy = split_syllables(e[2], len(t["w"]), syllables)
        if not sy:
            continue
        if len(sy) == 2:
            two.append((t["w"], e[2], sy))
        for k, (b, tone) in enumerate(sy):
            na = nasal_of(b)
            if not na or (fam != "全部鼻韻母" and na[0] != fam):
                continue
            key = " ".join(f"{na[2] if j == k else x}{tt}" for j, (x, tt) in enumerate(sy))
            mate = next((m for m in by_key.get(key, []) if lv_num(m[1]) <= limit and m[0] != t["w"]), None)
            rows.append({"字": t["w"][k], "課文詞": t["w"], "拼音": e[2], "韻尾": na[1], "對比詞": f"{mate[0]} {mate[2]}" if mate else "—"})
            if mate:
                pairs.append((f"{t['w']} {e[2]}", f"{mate[0]} {mate[2]}"))
    st.subheader("最小對比詞聽辨")
    if pairs:
        st.table(pd.DataFrame([{"題號": i, "A": a, "B": b} for i, (a, b) in enumerate(pairs, 1)]).set_index("題號"))
    else:
        st.info("這篇課文沒有可配對的詞，換一個練習重點試試。")
    st.subheader("課文中的鼻韻母字")
    st.dataframe(pd.DataFrame(rows), hide_index=True, width="stretch")
    st.subheader("雙音節聲調表")
    names = ["1", "2", "3", "4", "輕"]
    grid = {f"前 {a}": {f"後 {b}": "、".join(w for w, _, sy in two if names[sy[0][1] - 1] == a and names[sy[1][1] - 1] == b) for b in names} for a in names[:4]}
    st.dataframe(pd.DataFrame(grid).T, width="stretch")
    sandhi = [w for w, _, sy in two if sy[0][1] == 3 and sy[1][1] == 3]
    if sandhi:
        st.caption("3-3 變調（第一字唸二聲）：" + "、".join(sandhi))
    sheet = "【一、鼻韻母聽辨】老師唸其中一個，學生圈出聽到的詞。\n" + "\n".join(f"{i}. （ ）{a}　（ ）{b}" for i, (a, b) in enumerate(pairs, 1))
    sheet += "\n\n【二、聲調分類】\n" + "\n".join(f"{r}：{'、'.join(v for v in grid[r].values() if v)}" for r in grid)
    st.download_button("下載聽辨練習單（.txt）", sheet, file_name="tone-nasal-drill.txt")
    st.caption("網頁版（GitHub Pages）可直接播放發音、讓學生在螢幕上作答。")


def main():
    st.set_page_config(page_title="一文成課 Python 版", page_icon="📘", layout="wide")
    st.markdown(CSS, unsafe_allow_html=True)
    words, chars, _grammar, syllables, by_key = load_data()
    tool, level, text = read_params()
    with st.sidebar:
        st.link_button("← 回網頁版首頁", HUB_URL, width="stretch")
        st.markdown("### 一文成課 · Python 版")
        st.caption("依國家教育研究院 TBCL 標準")
        choice = st.radio("工具", list(TOOLS), index=list(TOOLS).index(tool), format_func=lambda k: f"{k}. {TOOLS[k]}")
        target = st.selectbox("學生程度", range(1, 8), index=level - 1, format_func=lambda n: f"TBCL 第 {n} 級・{band(n)}")
        body = st.text_area("本課課文", text or SAMPLE, height=260)
        if not text and body == SAMPLE:
            st.caption("目前為示例課文，可直接改成你的課文。")
    st.title(f"{choice}. {TOOLS[choice]}")
    if choice == 4:
        tool_level(body, target, words, chars)
    elif choice == 5:
        tool_gap(body, words, chars)
    else:
        tool_sound(body, target, words, chars, syllables, by_key)


main()
