# 京阪神五日遊 行程頁 — 專案說明

## 概要

單檔靜態網頁（`index.html`），沒有建置步驟、沒有相依套件。手機優先的旅行行程頁：
- 上方 sticky 日期列：每天一頁，hash 路由 `#d1`…`#d5`（沒有總覽頁，預設第一天）
- 每頁最上面一張小地圖，標出景點（編號）和住宿（「宿」）
- 下面是時間軸景點卡，可以打勾（存在 localStorage，key 為 `trip-done:<title><sub>`）
- 第一天、最後一天有航班卡；住宿卡出現在最後一天以外的每一天
- 景點卡下面有 2～3 張照片，資料在 `PHOTOS`（key 是站點的 `q`），來源 Wikimedia Commons，作者和授權放在照片的 `title`，點照片連到原始頁面
- 不要加說明小字、圖例、提醒文字或額外按鈕（使用者覺得亂）

使用者主要用繁體中文溝通。

## 程式結構（都在 index.html 裡）

- `<style>`：CSS 變數用 `light-dark()` 同時支援淺色和深色；城市色是 `--osaka` / `--kyoto` / `--kobe`
- `const TRIP={...}`：所有行程資料，換一趟旅行只改這段。欄位說明見 README.md
- `S(s)`：把 `hotel:true` 的站點補上住宿的 `q` 和 `ll`
- `dayPts(i)`：某一天要畫在地圖上的點。如果那天沒有住宿站，而且沒有設 `noHotelOnMap`，會自動在最前面加上住宿
- `attachMap(sel)` / `gMap()`：有 `config.js` 的 key 時用 Google 地圖（編號標記、虛線路線；滑過或點標記跳出預覽，有照片和「在 Google 地圖開啟」按鈕，點名稱捲到卡片）
- `drawMap(svg, sel)`：沒有 key 或載入失敗時的 SVG 示意圖
- 地圖編號規則：住宿顯示「宿」，其他站點依序從 1 開始編號；時間軸卡片的 `data-n` 和地圖標記的 `data-n` 對應，點地圖標記會捲到對應卡片
- `route()`：依 `location.hash` 決定顯示哪一頁；沒有 hash 而且今天是行程中的某天（日本時間），就打開那天
- `markNow()`：今天的頁面上，把最後一個已開始的行程標成「現在」並捲過去，每分鐘更新。網址加 `?now=2026-12-14T14:00` 可以假裝現在的時間來測試
- `txBtn()` / `uber()`：每張卡的「🚕 Uber 叫車」，連到 `m.uber.com/ul/`，上車點是目前位置，目的地用站點的 `ll`，名稱用 `s.ja` 或 `s.q`；住宿用 `hotel.ll`、`hotel.ja` 和 `hotel.jaAddr`
- `sw.js`：離線用。網頁本身先抓網路、失敗才用快取；Wikimedia 照片先用快取，並在第一次開啟後於背景全部存起來。部署時 workflow 要一起複製 sw.js

## 為什麼地圖是 SVG 示意圖

這個頁面原本是發布在 Claude artifact 上，那裡的 CSP 不允許載入 `maps.googleapis.com` 的腳本、外部圖片（地圖底圖）和其他網站的 iframe，所以只能自己畫。搬到本機或 GitHub Pages 之後沒有這些限制。

## 下一步：換成真的 Google 地圖

使用者想要「每頁上方一塊小地圖，標出那幾個點」，用真的 Google 地圖。建議做法：

1. **Maps JavaScript API**（建議）：可以放多個自訂標記和編號，符合目前的設計
   - 在 Google Cloud Console 建立 API key，啟用 Maps JavaScript API
   - key 一定要設「HTTP referrer」限制（例如 `http://localhost:8000/*`、`https://<帳號>.github.io/*`），因為 key 會寫在前端
   - 用 `AdvancedMarkerElement` 畫編號標記，顏色沿用城市色，住宿用橘色 `#D9822B`「宿」
   - 用 `LatLngBounds` 自動縮放到當天所有點；`Polyline` 畫虛線路線
   - 保留「點標記捲到對應卡片」的行為
   - 把 `attachMap` / `drawMap` 換掉，其他資料結構不用動
2. **Maps Embed API**（較簡單）：一個 iframe，但一次只能顯示一個地點或一條路線，沒辦法同時標很多個編號點，比較不符合需求

API key 不要寫死在 commit 裡：可以放在獨立的 `config.js`（加進 `.gitignore`），或接受它是公開前端 key、只靠 referrer 限制保護。

## 其他注意

- 改完用 `python -m http.server 8000` 預覽，Maps API 在 `file://` 下可能會有 referrer 問題
- 深色模式也要檢查地圖的樣式
- 景點座標是大概位置，可以順便用 Places API 校正
