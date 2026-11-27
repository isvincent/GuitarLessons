# 吉他練習室｜3D 吉他教學

適合吉他入門者的繁體中文互動教材。可旋轉木吉他、點弦試彈、對照和弦指法、為實體吉他調音，也能跟著《梅岡寄情》的六線譜分段練習。網頁會依桌機、平板與手機寬度調整版面，並提供安裝與離線模式。

## 專案檔案

```text
index.html                       網站首頁與介面
manifest.webmanifest             安裝後的名稱、顯示方式與圖示
sw.js                            Service Worker 和離線快取
.nojekyll                        指定 GitHub Pages 直接提供靜態檔案
README.md                        使用、部署與更新說明
assets/
├── app.js                       3D 互動、音色、練習、測驗及調音器
├── pwa.js                       安裝操作、離線狀態與 Service Worker 註冊
├── styles.css                   桌機、平板與手機版面
├── three.js                     內附 Three.js 與 MIT 授權聲明
└── icons/
    ├── icon-192.png
    ├── icon-512.png
    ├── icon-maskable-512.png
    └── apple-touch-icon.png
```

## 部署到 GitHub Pages

1. 在 GitHub 建立儲存庫，例如 `guitar-lab`。
2. 解開 ZIP，將**解壓後裡面的檔案與資料夾**全部上傳到儲存庫的 `main` 分支根目錄。該層應直接看到 `index.html`、`assets/` 等。若使用 Git 或檔案總管，請一併保留 `.nojekyll`。
3. 進入儲存庫的 **Settings → Pages**。
4. 在 **Build and deployment** 把 **Source** 設為 **Deploy from a branch**，選 **main** 和 **/(root)**，按 **Save**。
5. 部署完成後，用 Pages 畫面顯示的 HTTPS 網址開啟。一般專案網址為 `https://你的帳號.github.io/儲存庫名稱/`。在網址末尾加上 `#song` 可直接進入《梅岡寄情》的「曲目練習」。

這個專案使用相對路徑，可放在網域根目錄或 GitHub Pages 的儲存庫子目錄。上傳後可直接執行。

[GitHub Pages 發布來源設定](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 本機預覽

在包含 `index.html` 的資料夾執行下列指令，再開啟 [http://localhost:8000/](http://localhost:8000/)。

```bash
python -m http.server 8000
```

直接以雙擊開啟 `index.html` 可試看教材。要測試 PWA 安裝與離線功能，請使用 HTTPS（如 GitHub Pages）或 `localhost`。

## 教材操作

| 功能 | 操作 |
| --- | --- |
| 3D 木吉他 | 電腦拖曳旋轉、滾輪縮放。手機單指旋轉、雙指縮放。畫面上也有縮放與回到全景按鈕。 |
| 和弦與音色 | 學習 36 個和弦與六種合成音色，支援下刷、逐弦試聽和指板單音。 |
| 吉他調音器 | 開啟麥克風，選標準調弦或 Drop D，一次撥響一條空弦。可自動辨識、手動選弦或播放參考音。 |
| 《梅岡寄情》 | 播放全曲或指定四小節，支援單音旋律、刷弦伴奏和合奏。速度可調為 44–120 BPM。點六線譜可單獨試聽。 |
| 小測驗 | 完成作答可查看解析。測驗進度與音色偏好保存在目前的瀏覽器。 |

## 安裝與離線使用

1. **先連線開啟一次**。點右上角「安裝 App」，確認顯示「已準備離線使用」。
2. **電腦 Chrome／Edge、Android Chrome**：若出現「安裝到裝置」按鈕即可點選，也可在瀏覽器選單尋找安裝或加到主畫面的選項。
3. **iPhone／iPad Safari**：點「分享 → 加入主畫面」。若顯示「以網頁 App 開啟」，可開啟該選項。
4. **測試離線**：等快取完成，關閉網路後重新開啟。3D 模型、和弦、合成音效、《梅岡寄情》及測驗均在裝置上執行。調音器也在裝置上分析音高，收音仍需瀏覽器與作業系統允許麥克風。

[瀏覽器安裝 PWA 的方式](https://developer.mozilla.org/zh-TW/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

## 更新教材

- 介面改 `index.html`，版面改 `assets/styles.css`，教學內容與互動改 `assets/app.js`。
- 新增或換名離線資源時，更新 `sw.js` 的 `FILES`。每次發布後希望更新離線內容，請同步遞增 `sw.js` 的 `RELEASE`，並在裝置有網路時重新開啟頁面。
- 瀏覽器首次啟用離線模式時會下載全部核心資源。新版快取驗證完成後，便會清除本專案舊版快取。
- 若測試裝置顯示舊版，可先連線重新整理。需要清除網站資料時，測驗紀錄及音色偏好也會一起清除。

## 來源與技術

- 《梅岡寄情》：李子恆詞曲。旋律和節奏依楊梅高中校友會樂譜轉錄。吉他六線譜指位、伴奏和弦與速度為教學安排。
- 3D 使用 Three.js r160、瀏覽器 WebGL 與 Canvas 備援繪製。撥弦合成與麥克風調音使用 Web Audio API。
- Three.js 依 MIT 授權使用，授權聲明在 `assets/three.js` 開頭。
