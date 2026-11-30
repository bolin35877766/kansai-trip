# 京阪神五日遊 行程頁

一個單檔 HTML 的旅行行程頁，手機優先。不需要安裝或建置，用瀏覽器直接打開 `index.html` 就能看。

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 整個頁面：CSS、行程資料、程式都在這個檔案裡 |
| `CLAUDE.md` | 給本機 Claude Code 讀的專案說明 |
| `README.md` | 這份說明 |

## 改行程

只要改 `index.html` 裡 `const TRIP={ ... }` 這一段（大約第 114–160 行，到 `資料到此為止` 為止）：

- `title`、`sub`：標題和日期
- `hotel`：住宿名稱、說明、`q`（Google 地圖搜尋字串）、`ll`（[緯度, 經度]）
- `flights.out` / `flights.back`：去程、回程航班
- `days[]`：每天一筆，裡面有：
  - `city`：`osaka` / `kyoto` / `kobe`，決定顏色
  - `flight`：`"out"` 或 `"back"`，那天要顯示的航班卡
  - `noHotelOnMap`：設成 `true` 時，地圖上不畫住宿（例如京都那天離住宿太遠）
  - `stops[]`：每一站有 `t` 時間、`n` 名稱、`k` 類型、`d` 說明、`q` 搜尋字串、`ll` 座標。`hotel:true` 代表這站是住宿，會自動套用 `hotel` 的位置

要找座標，在 Google 地圖對地點按右鍵，最上面那串數字就是 `緯度, 經度`。

## 本機預覽

```bash
# 直接開檔
open index.html          # macOS
start index.html         # Windows

# 或起一個本機伺服器（要測 Google Maps API 時需要）
python -m http.server 8000
# 打開 http://localhost:8000
```

## 放到網路上分享（GitHub Pages）

1. 建一個新的 GitHub repo，把這個資料夾推上去
2. repo → Settings → Pages → Source 選 `main` branch、`/ (root)`
3. 等一兩分鐘，網址是 `https://<你的帳號>.github.io/<repo 名稱>/`

## 換成真的 Google 地圖

目前每頁上方的小地圖是用 SVG 畫的示意圖（`drawMap()`），因為在 Claude 的 artifact 裡不能載入外部地圖。放到本機或 GitHub Pages 之後就沒有這個限制，可以換成真的 Google 地圖，做法寫在 `CLAUDE.md` 裡，直接請 Claude Code 照著做就好。

## 備註

- 景點打勾的進度存在瀏覽器的 localStorage，只會留在那台裝置、那個瀏覽器上。
- 景點座標是大概的位置，誤差可能有幾十到幾百公尺。

## Google 地圖 API key

- 本機：`config.js`（已在 `.gitignore`，不會 commit），格式見 `config.example.js`。沒有這個檔案時，地圖會退回 SVG 示意圖
- GitHub Pages：key 存在 repo 的 Secret `GMAPS_KEY`，由 `.github/workflows/pages.yml` 在部署時產生混淆過的 `config.js`
- 混淆只是讓原始碼裡沒有明碼，F12 的「網路」分頁仍看得到 key；真正的保護是 Google Cloud 的網站限制和每日配額
