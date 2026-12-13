# Doulingo 部署說明

這是純靜態網頁，不需要伺服器或資料庫，整個資料夾上傳就能用。

## 最快：Netlify Drop（免註冊也能先試）
1. 打開 https://app.netlify.com/drop
2. 把整個 `doulingo` 資料夾拖進去
3. 拿到網址就完成了。登入後可以改成 `xxx.netlify.app` 的名字

## GitHub Pages
1. 在 GitHub 新建一個 repo（例如 `doulingo`），設為 Public
2. 把這個資料夾裡的所有檔案上傳到 repo 根目錄
3. Settings → Pages → Source 選 `Deploy from a branch`，Branch 選 `main`、資料夾 `/ (root)`，按 Save
4. 等一兩分鐘，網址會是 `https://你的帳號.github.io/doulingo/`

## Vercel
1. 把檔案推到 GitHub repo
2. 到 vercel.com → Add New Project → 選那個 repo
3. Framework 選 `Other`，不用填 build 指令，直接 Deploy

## 上線後建議做的一件事
分享到 IG、LINE、Threads 時的預覽圖（og.png）在部分平台要用完整網址才抓得到。
上線後打開 `index.html`，把這行：

    <meta property="og:image" content="og.png">

改成你的實際網址，例如：

    <meta property="og:image" content="https://你的帳號.github.io/doulingo/og.png">

## 檔案
- `index.html`：遊戲入口。各單元、Puzzify、會員頁與設定另有對應的 JavaScript、CSS 和 `assets/` 素材。部署時需保留整個目錄結構。
- `favicon.svg`、`apple-touch-icon.png`、`icon-192.png`、`icon-512.png`：網頁小圖示，手機「加入主畫面」會用到
- `og.png`：分享預覽圖
- `manifest.webmanifest`：讓手機可以加到主畫面像 app 一樣開

## 備註
- 玩家進度、設定和年度回顧存在各自瀏覽器的 `localStorage`。更換裝置、瀏覽器或網站網址會使用不同的存檔。
- 年度回顧可下載 1080 × 1920 PNG。影片依瀏覽器支援輸出 MP4 或 WebM。聖誕寶箱的 YouTube 播放器需要連線；也可以關閉播放器並繼續領取收藏品。
- 字型從 Google Fonts 載入，需要網路
