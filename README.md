# 一文成課 OneText

貼上一篇課文，8 個工具依國家教育研究院《臺灣華語文能力基準》（TBCL）自動備好一整堂華語課。

## 工具

| # | 工具 | 網頁版（GitHub Pages） | Python 版（Streamlit） |
|---|---|---|---|
| 1 | 生詞簡報製作提示詞生成器 | `t1.html` | |
| 2 | 語法點簡報製作提示詞生成器 | `t2.html` | |
| 3 | 生詞示意表徵圖／影片生成器 | `t3.html` | |
| 4 | 教材比對資料庫／國教院等級比對 | `t4.html` | `?tool=4` |
| 5 | Information Gap 工作單生成器 | `t5.html` | `?tool=5` |
| 6 | 聲調與鼻韻母辨音備課助手（自創） | `t6.html` | `?tool=6` |
| 7 | 漢字部件與以舊帶新辨析器（自創） | `t7.html` | |
| 8 | 課堂角色扮演與互動計時器（自創） | `t8.html` | |

課文存在瀏覽器的 localStorage，所有網頁工具共用同一篇課文；開 Python 版時課文會帶在網址裡。

## 部署

**GitHub Pages**：Settings → Pages → Deploy from a branch → `main` / root。

**Streamlit Cloud**：New app → 選這個 repo → Main file `streamlit_app.py` → App URL 填 `tcfl-onetext`。
如果網址不同，改 `assets/app.js` 第一行的 `STREAMLIT_URL`；首頁網址在 `streamlit_app.py` 的 `HUB_URL`。

## 本機測試

```bash
python3 -m http.server 8000        # 網頁版：http://localhost:8000
pip install -r requirements.txt
streamlit run streamlit_app.py     # Python 版
```

## 資料來源

`data/tbcl.json` 由國家教育研究院 TBCL 詞語表（14,427 詞）、語法點表（496 條）、漢字表（3,100 字）整理而成，
原始表格取自 <https://coct.naer.edu.tw/>，CSV 版本參考 <https://github.com/ivankra/tocfl>。
