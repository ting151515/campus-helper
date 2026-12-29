# University Life Assistant — 開發說明

這份文件說明目前雛形的結構、資料格式和修改方式。修改程式前請先讀完「修改前必讀」。

---

## 目錄

1. [這個 app 是什麼](#1-這個-app-是什麼)
2. [怎麼在電腦上跑起來](#2-怎麼在電腦上跑起來)
3. [資料夾結構](#3-資料夾結構)
4. [程式怎麼運作](#4-程式怎麼運作)
5. [各模組說明與資料格式](#5-各模組說明與資料格式)
6. [中英文切換（i18n）](#6-中英文切換i18n)
7. [修改前必讀](#7-修改前必讀)
8. [常見修改範例](#8-常見修改範例)
9. [上傳到 GitHub Pages](#9-上傳到-github-pages)
10. [已知限制](#10-已知限制)
11. [名詞解釋](#11-名詞解釋)

---

## 1. 這個 app 是什麼

給大學生用的生活小幫手，任何學校都能用。App 名稱跟提案一樣：**University Life Assistant**（GitHub 網址仍是 `campus-helper`，不要改）。網頁 app，只用 **HTML / CSS / JavaScript**，**沒有後端、沒有資料庫**，資料存在使用者自己的瀏覽器（LocalStorage）。

### 目前所有功能

| 功能 | 說明 |
|---|---|
| 開始畫面 | 一打開先選「中文版」或「English」；第一次打開有開場動畫（圖示、標題淡入往上浮），之後只有短淡入，點一下畫面可跳過 |
| 今日提醒 | 選完語言後跳出：已到提醒時間的行程（即將開始）、今天其他行程、今天到期／明天到期的待辦（未完成的） |
| 主選單 | 六個功能按鈕；最上面是**今日摘要**（今天到期的待辦、今天的行程、今天花多少錢），點一列直接進入該功能 |
| 標題列 | 返回、齒輪（設定）、♪（背景音樂開關） |
| 待辦事項 | 狀態手動選：未完成（黃）／緊急（紅）／已完成（綠）；截止日選填，自動顯示剩幾天／已過期幾天；每筆可加備註文字和照片 |
| 待辦照片 | 修改中：點照片 = 選取（藍框＋✓），「刪除」刪掉選取的、「確認」完成；確認後照片鎖定，點照片 = 放大，要再改按「修改照片」 |
| 行事曆 | 月曆檢視、切換月份；行程有名稱、日期、時間（選填，不填 = 整天）、地點（選填）、備註（選填）、提醒（不提醒／10 分鐘前／1 小時前／1 天前）；刪除前會確認 |
| 行程提醒 | app 開著時每 30 秒檢查，提醒時間到就跳出提醒視窗並響提示音 |
| 記帳 | 分類記帳；當月總額、花費最高的分類與日期、分類長條圖、每日堆疊長條圖、每日明細 |
| 每月預算 | 記帳頁可設定每月預算（選填），顯示已用幾 %、還剩多少；用到 80% 變紅色，超過顯示超支多少 |
| 讀書計時 | 番茄鐘（讀書／休息循環），讀書、休息時間可設定到**秒**；「休息」旁勾選「需要休息時間」，不勾 = 讀書時間到就停止；今日、本週讀書時間（到秒）；離開計時頁、切到別的 App 都會自動暫停 |
| 提示音 | 計時換階段、行程提醒的聲音；可選「嗶嗶／鈴聲／柔和」、可試聽；勾選「提示聲」可關閉 |
| 讀書科目 | 可自訂科目，顯示今日科目比例圓餅圖 |
| 白噪音 | 讀書時播放海浪聲（勾選才播），播放時背景音樂自動暫停；開始、停止會淡入淡出 |
| 背景音樂 | 選完語言開始播；標題列 ♪ 可開關（關閉時加刪除線） |
| 設定（齒輪） | 背景音樂音量、白噪音音量兩個滑桿（0～100%，會記住；Android、iPhone 都有效） |
| 休閒遊戲 | 中山打猴子、踩地雷，支援暫停與個人最佳紀錄 |
| 地點 | 吃、景點、辦事三種分類，附照片、說明、地圖與步行路線 |
| 動畫 | 換頁（選單 → 功能頁從右邊滑入、返回時選單從左邊滑回）、按鈕按下縮一下、新增項目淡入、刪除項目淡出；手機開「減少動態效果」時自動關閉 |
| 手感 | 點按鈕不閃框、長按不反白、點兩下不放大、往下拉不回彈、iPhone 瀏海和底部橫條自動留空間 |
| 離線 | 有網路打開一次後，沒網路也能用；音樂檔優先用手機裡的備份（校園 Wi-Fi 卡住時也能播） |
| 中英文 | 所有畫面文字都有中文、English |

Android、iPhone 都用同一套做法（例如背景音樂、提示音、白噪音都透過 Web Audio 播放），兩邊功能一樣。只有一邊支援的功能（震動、手機通知等）都沒有做。

不用安裝套件。地圖底圖與路線需要網路，地點清單、照片及其他功能仍可離線使用。

---

## 2. 怎麼在電腦上跑起來

1. 安裝 [VS Code](https://code.visualstudio.com/)
2. VS Code 左邊「Extensions」（延伸模組）搜尋 **Live Server**（作者 Ritwick Dey），安裝
3. VS Code 選 File → Open Folder，打開 `campus-helper` 資料夾（**要打開資料夾，不是只打開單一檔案**）
4. 在 `index.html` 上按右鍵 → **Open with Live Server**
5. 瀏覽器會自動打開 app。之後改程式、存檔（Ctrl+S），瀏覽器會自動重新整理

除錯：瀏覽器按 **F12** → **Console** 分頁，程式出錯會在這裡顯示紅字。

模擬手機畫面：F12 後按左上角的手機圖示（Toggle device toolbar），可以選 iPhone、Pixel 等尺寸。

---

## 3. 資料夾結構

```
campus-helper/
├─ index.html          所有畫面（選語言、選單、六個功能頁、提醒視窗、設定視窗）都在這一個檔案
├─ manifest.json       手機「加到主畫面」用的設定（名稱、圖示、顏色）
├─ sw.js               離線功能（service worker），沒網路也能打開
├─ README.md           本文件
├─ css/
│  ├─ style.css        共用及原有功能樣式
│  └─ games.css        遊戲選單、動畫及棋盤樣式
├─ js/
│  ├─ storage.js       存檔／讀檔（LocalStorage）
│  ├─ i18n.js          中英文字典與切換
│  ├─ utils.js         共用小工具（日期轉字串、產生 id 等）
│  ├─ ui.js            動畫（開場、換頁、新增／刪除項目）
│  ├─ music.js         背景音樂、讀書白噪音、提示音（選聲音、開關）
│  ├─ todo.js          待辦事項
│  ├─ expense.js       記帳
│  ├─ calendar.js      行事曆
│  ├─ subjects.js      讀書科目、今日科目圓餅圖
│  ├─ timer.js         讀書計時
│  ├─ places.js        地點清單、地圖、定位及步行路線
│  ├─ game-art.js      原創 SVG 圖形與校園場景
│  ├─ games.js         遊戲狀態、互動、計時與成績
│  ├─ reminders.js     今日提醒、行程提醒
│  ├─ settings.js      設定視窗（白噪音音量）
│  ├─ today.js         主選單的今日摘要
│  └─ main.js          畫面切換、按鈕綁定、啟動所有模組（最後載入）
├─ vendor/leaflet/     Leaflet 1.9.4、樣式、圖示與授權
├─ icons/              app 圖示（加到主畫面用）
└─ music/
   ├─ bgm.mp3          背景音樂（原創，無授權問題）
   └─ ocean.mp3        讀書白噪音：海浪聲（elevenlabs.io 生成，需標註來源）
```

### js 檔案的載入順序（很重要）

`index.html` 最下面依序載入：

```
storage → i18n → utils → ui → music → todo → expense → calendar → subjects → timer → leaflet → places → game-art → games → reminders → settings → today → main
```

後面的檔案會用到前面檔案的函式（例如每個模組都用 `save()`、`t()`），所以：

- **新增 js 檔要放在 `main.js` 前面**
- **不要調換現有順序**

---

## 4. 程式怎麼運作

### 畫面流程

```
選語言畫面 (#splash)
   │ 點「中文版」或「English」→ 跳出今日提醒 (#reminder-panel)（有內容才跳）
   ▼
選單 (#menu，最上面是今日摘要) ──點按鈕──▶ 功能頁 (#tab-todo / #tab-calendar / #tab-expense / #tab-timer / #tab-places / #tab-games)
   ▲                         │
   └──────── 返回 ◀──────────┘
選單按「返回」→ 回到選語言畫面
```

- 所有畫面都寫在 `index.html`，用 `hidden` 屬性決定顯示哪一個
- 切換畫面的函式是 `main.js` 的 `showTab(tabId)`；它也負責播換頁動畫、回到選單時重算今日摘要
- 標題列齒輪打開設定視窗 (#settings-panel)；提醒視窗、設定視窗都是蓋在畫面上的卡片（`.sheet`）

### 每個模組的共同寫法

每個模組都用同一個模式，改程式時照這個模式寫：

```
資料陣列（例如 todos）
   │
   ├─ initXxx()     啟動時：從 LocalStorage 讀資料、綁定按鈕
   ├─ addXxx()      使用者新增 → 改陣列 → save() 存檔 → renderXxx()
   ├─ deleteXxx()   使用者刪除 → confirm() 確認 → 改陣列 → save() → renderXxx()
   └─ renderXxx()   清空畫面 → 依照陣列重新畫出全部內容
```

**重點：只改資料，然後呼叫 `renderXxx()` 重畫。不要直接去改畫面上的某一個元素。** 這樣畫面永遠跟資料一致。

---

## 5. 各模組說明與資料格式

### LocalStorage 存檔一覽

所有存檔名稱前面會自動加上 `clh_`（`storage.js` 的 `STORAGE_PREFIX`）。

| 存檔名稱（key） | 實際名稱 | 哪個檔案 | 內容 |
|---|---|---|---|
| `todos` | `clh_todos` | todo.js | 待辦陣列 |
| `remindedKeys` | `clh_remindedKeys` | reminders.js | 已經提醒過的行程（避免重複提醒），最多留 200 筆 |
| `introSeen` | `clh_introSeen` | ui.js | 看過完整開場動畫了沒（`true` 之後只播短淡入） |
| `gameRecords` | `clh_gameRecords` | games.js | 打猴子最高分及三種難度的排雷最快時間（毫秒） |
| `places` | `clh_places` | places.js | 地點陣列 |
| `events` | `clh_events` | calendar.js | 行程陣列 |
| `expenses` | `clh_expenses` | expense.js | 記帳陣列 |
| `monthlyBudget` | `clh_monthlyBudget` | expense.js | 每月預算金額，`0` = 沒設定 |
| `timerSettings` | `clh_timerSettings` | timer.js | `{ studySec, breakSec, breakOn }`（秒；舊版 `{ studyMin, breakMin }` 會自動轉換） |
| `studySessions` | `clh_studySessions` | timer.js | 讀書紀錄陣列 |
| `musicOn` | `clh_musicOn` | music.js | `true` / `false` |
| `bgmVolume` | `clh_bgmVolume` | music.js | 背景音樂音量 0 ~ 1（預設 `0.3`） |
| `whiteNoiseOn` | `clh_whiteNoiseOn` | music.js | `true` / `false`（預設 `false`） |
| `noiseVolume` | `clh_noiseVolume` | music.js | 白噪音音量 0 ~ 1（預設 `0.6`） |
| `beepSound` | `clh_beepSound` | music.js | 提示音：`'beep'` 嗶嗶 / `'bell'` 鈴聲 / `'soft'` 柔和 |
| `beepOn` | `clh_beepOn` | music.js | 提示聲開關，`true` / `false`（預設 `true`） |
| `studySubjects` | `clh_studySubjects` | subjects.js | 科目名稱陣列，例如 `['ALU', 'OS']` |
| `currentSubject` | `clh_currentSubject` | subjects.js | 目前選的科目，`''` = 未分類 |

查看存檔內容：F12 → **Application** 分頁 → 左邊 Local Storage → 點網址。

### 待辦事項 `todo.js`

```js
{
  id: 1763690400000,         // 由 makeId() 產生，不會重複
  title: '交 AOS HW3',
  deadline: '2026-11-25',    // 'YYYY-MM-DD'；空字串 '' = 沒有截止日
  status: 'urgent',          // 'todo' 未完成 / 'urgent' 緊急 / 'done' 已完成
  note: '備註文字',
  photos: ['data:image/jpeg;base64,...'],  // 壓縮後的照片（文字格式）
  photosConfirmed: true      // 照片按過「確認」了沒；舊資料沒有這個欄位 → 有照片就當成已確認
}
```

- 照片流程（`buildNoteBox()`）：
  - 修改中（`photosConfirmed: false`）：點照片 = 選取／取消（`togglePhotoSelect()`，選取的記在 `selectedPhotos`，不存檔）；「刪除」= `deleteSelectedPhotos()`（沒選時不能按）；「確認」= `setPhotosConfirmed(id, true)`
  - 已確認：點照片 = 放大（`#photo-viewer`，點一下關閉）；「修改照片」= `setPhotosConfirmed(id, false)`
  - 新加照片後自動回到修改中
  - 縮圖上沒有 ×，避免誤刪
- 新增時新的一筆淡入（`animateNew()`）、刪除時先淡出（`fadeOutThen()`），都在 `ui.js`

- 列表排序：緊急 → 未完成 → 已完成；同狀態再依截止日（沒截止日排最後）
- 照片會壓縮：最長邊 `PHOTO_MAX_SIZE = 1024` 像素、JPEG 品質 `PHOTO_QUALITY = 0.7`
- 存檔失敗（空間滿了）會取消剛加的照片並跳出提示
- `initTodo()` 裡有一段把舊格式 `{ done: true/false }` 轉成 `status` 的程式，不要刪

### 休閒遊戲 `games.js`

選單 → 休閒遊戲 → 選一款遊戲。返回時先回到遊戲選單，再按一次回主選單。兩局分別保存在當前頁面的記憶體中，重新整理只保留最佳紀錄。

- **中山打猴子**　每局 30 秒。點擊或使用鍵盤 1～9 操作九個洞，依照畫面由左至右、由上到下排列。一般猴子 1 分，每第五隻是皇冠猴，得 3 分。猴子出現時間逐漸縮短。
- **踩地雷**　簡單 8×8（10 雷）、普通 10×10（18 雷）、困難 12×12（30 雷）。第一格及其鄰格不放雷。數字代表周圍地雷數。長按 450 毫秒、按滑鼠右鍵、在格子上按 F 或選「插旗」都能切換旗子。翻開所有非地雷格即通關。
- `initGames()` 管理兩個獨立回合。各回合依序從準備進入遊戲中，可切換到暫停狀態或結束。離開頁面與隱藏分頁會停止計時器，回來要按繼續才能恢復。遊戲中使用 `performance.now()` 計算經過時間。
- 地雷在第一次翻開時才以部分 Fisher–Yates 洗牌配置。零鄰雷格以佇列展開。所有圖形由 `game-art.js` 產生，不依賴外部資源。首次連線完成快取後兩款遊戲都能離線遊玩。

### 地點 `places.js`

- `initPlaces()` 綁定事件並回傳 `placesView`。切換語言呼叫 `render()`，進入頁面後才由 `enter()` 建立 Leaflet 地圖。`leave()` 會取消請求並釋放地圖。
- 一筆資料包含 `id`、`name`、`category`（`food`、`sight`、`errand`）、`lat`、`lng`、`address`、`note`、`photos`。照片沿用 `todo.js` 的 `compressImage()`。只有按下儲存且寫入成功才更新清單。
- 名稱、分類與座標必填。可以點圖、使用目前位置或手動輸入經緯度。地址是補充文字，不會自動轉成座標。清單空白時可自行加入三個範例，含 `sample: true` 的範例會依語言顯示，手動修改後視為一般地點。
- 位置權限僅在操作時要求，請用 HTTPS 或 localhost。若拒絕定位，可改用已存地點當起點。「路線」會把起終點座標送到 [FOSSGIS 的 OSRM 步行服務](https://routing.openstreetmap.de/about.html)，每秒最多一次，僅供小量使用。服務可能記錄查詢。距離和時間取自步行路網，路線終點與標記相差超過 25 公尺時會提示。
- [Leaflet 1.9.4](https://leafletjs.com/download) 使用 BSD-2-Clause 授權，請保留 `vendor/leaflet/LICENSE`。底圖與路網資料 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。不預先下載圖磚，只使用一般瀏覽器快取，見[圖磚使用規則](https://operations.osmfoundation.org/policies/tiles/)。需要語音導航可另外開啟 Google Maps。
- 範例座標參考 [活動中心站](https://www.openstreetmap.org/node/2811225807)、[行政大樓站](https://www.openstreetmap.org/node/2470169291) 及[交通部觀光署的西子灣資料](https://www.tad.gov.tw/m1.aspx?id=624&sNo=0001121)。餐飲位置參考[中山大學校園設施](https://oia.nsysu.edu.tw/p/412-1308-20769.php?Lang=en)。兩個校內標記都在公車站附近。

### 行事曆 `calendar.js`

```js
{
  id: ...,
  title: '小組討論',
  date: '2026-11-24',
  time: '14:30',      // 24 小時制；'' = 整天（時間選填）
  place: '圖書館 3F', // 選填，'' = 沒填
  note: '帶筆電',     // 選填，'' = 沒填
  remind: 10          // 提前幾分鐘提醒：-1 不提醒 / 10 / 60 / 1440
}
```

- 舊資料沒有 `place`、`note`、`remind` 欄位，照常顯示（當成沒填、不提醒）
- 月曆從**星期日**開始排
- 點日期格子 → 下方列出當天行程（整天的排最前面，其他依時間排序），有填的地點、備註、提醒會顯示在名稱下面
- 有行程的日期會有小圓點
- 刪除前跳確認（`deleteEvent()`）
- 行事曆只顯示「行程」；待辦的截止日不會顯示在月曆上（待辦和行事曆刻意分開）

### 記帳 `expense.js`

```js
{ id: ..., amount: 125, category: '餐費', date: '2026-11-21', note: '午餐' }
```

- 分類清單：`EXPENSE_CATEGORIES = ['餐費', '交通', '文具', '娛樂', '其他']`
- 分類顏色：`CATEGORY_COLORS`
- **分類一律用中文存檔**，英文版只是顯示時翻譯（`catLabel()`），所以切換語言資料不會亂
- 圖表都是 HTML/CSS 畫的：
  - `renderCategoryChart()` 分類橫條圖
  - `renderDayChart()` 每日直條圖（依分類堆疊，滑鼠移上去顯示金額）
  - `DAY_CHART_HEIGHT = 140` 直條圖最高高度（像素）
- **每月預算**（`saveBudget()`、`renderBudget()`）：一個金額套用到每個月；清空或填 0 = 不設定；`BUDGET_WARN = 0.8`，用到 80% 進度條變紅

### 讀書計時 `timer.js`

用 **FSM（有限狀態機）** 寫：

```
IDLE（準備開始）──開始──▶ STUDY（讀書中）──時間到──▶ BREAK（休息中）──時間到──▶ STUDY ...
                            │ 暫停                     │ 暫停
                            ▼                          ▼
                          PAUSED ────── 開始（回到暫停前的狀態）
任何狀態按「重設」→ IDLE
```

- 剩餘時間用「結束時間點 `endTime` − 現在時間」計算，不是每秒減 1，所以不會越跑越不準
- `tick()` 每秒執行一次；如果手機休眠很久才回來，`while` 迴圈會一次補算經過的階段
- 時間都用**秒**存：設定 `{ studySec, breakSec, breakOn }`，預設寫在 `DEFAULT_TIMER`（25 分／5 分／要休息）
- 畫面上分、秒分開填（`readSeconds()`）；讀書 1 秒～120 分、休息 1 秒～60 分、秒數 0～59。填錯時顯示紅字提示、「開始」不能按，**不會跳視窗也不會改回去**（使用者可能還在改）
- `breakOn = false`（「需要休息時間」沒勾）：讀書時間到 → 記錄 → 回到 IDLE，不進入休息；休息的輸入框變淡、不能填
- 每完成一段讀書時間，`recordSession()` 記一筆：`{ date, seconds, subject }`
  - `subject` 是「完成那一刻」選的科目；`''` = 未分類
  - 舊紀錄沒有 `subject` 欄位，一律當成未分類
  - 舊版用分鐘存（`minutes`），`convertOldTimerData()` 打開時會自動轉成秒，只轉一次
- 顯示時間用 `durationText()`：例 `25 分鐘`、`25 分 30 秒`、`30 秒`
- 一週從**星期一**開始算（`mondayString()`）
- **離開計時頁會自動暫停**：按返回或切到其他頁時，`main.js` 的 `showTab()` 會呼叫 `timerPause()`；白噪音跟著停、背景音樂恢復。回到計時頁按「開始」從暫停的時間繼續
- **切到別的 App、回主畫面或關螢幕也會自動暫停**（`initTimer()` 裡的 `visibilitychange`）
- 換階段時響提示音：讀書結束（開始休息或停止）響 2 聲、開始讀書響 3 聲（`playBeep()`）

### 讀書科目與圓餅圖 `subjects.js`

- 科目由使用者在計時頁自己新增／刪除（`addSubject()`、`deleteSubject()`），下拉選單選這次讀哪一科
- 刪除科目**不會刪掉已記錄的時間**，圓餅圖仍會顯示該科目
- `renderStudyPie()`：加總**今天**每個科目的秒數，用 CSS 的 `conic-gradient` 畫圓餅（不用圖表套件）；右邊列出時間與百分比
  - 由 `timer.js` 的 `renderTimer()` 呼叫，所以完成一段讀書時間後會自動更新
  - 只算「完成」的讀書時段；讀到一半按重設不會記錄
- 顏色：`SUBJECT_COLORS`，依今天第一次出現的順序分配
- 版面：螢幕寬度 1300px 以上（電腦），圓餅圖卡片移到計時器左邊並放大；手機維持在頁面最下面（`style.css` 最後的 `@media (min-width: 1300px)`）

### 聲音 `music.js`

- 背景音樂：`BGM_FILE = 'music/bgm.mp3'`、預設音量 `BGM_VOLUME = 0.3`（使用者可在設定裡調，`setBgmVolume()`，存在 `bgmVolume`）
- 瀏覽器規定「使用者點過畫面才能出聲音」，所以音樂在**點語言按鈕時**才開始播（`startBgm()`），回到選語言畫面時停止（`stopBgm()`）
- `startBgm()` 同時啟動 **Web Audio** 的聲音引擎（`unlockBeep()`），之後行程提醒時間到才響得出來
- **背景音樂接到 Web Audio 的音量控制（GainNode）播放**（`routeBgm()`），Android、iPhone 都一樣：iPhone 不允許網頁用 `bgm.volume` 調音量，用 GainNode（`bgmGain`）調，兩邊音量一樣，設定裡的滑桿兩邊都有效。`<audio>` 本身設成 1，避免變成「滑桿音量 × 滑桿音量」。直接雙擊 `index.html`（`file://`）時不接（接了會沒聲音），改用 `bgm.volume`
- `navigator.audioSession.type = 'playback'`：讓 iPhone（約 iOS 16.4／17 以上）的提示音、白噪音不受側邊靜音開關影響，跟 Android 一樣；其他瀏覽器沒有這個功能，會自動略過
- 切到別的 App 時暫停，回來時繼續（回來時會叫醒聲音引擎）
- ♪ 按鈕只控制背景音樂，不影響提示音和白噪音；用文字符號 ♪ 而不是 emoji，Android 上才不會變灰色
- **提示音**用 Web Audio API 直接產生，不需要音樂檔：`BEEP_SOUNDS` 有 `beep`（嗶嗶）、`bell`（鈴聲）、`soft`（柔和）三種，`playTone()` 發出單音；`beepOn = false` 時 `playBeep()` 不響
- **讀書白噪音**：計時頁的勾選框「讀書時播放白噪音」，預設不勾
  - 有勾 ＋ 計時器在「讀書中」→ 播白噪音，**背景音樂自動暫停**
  - 休息、暫停、重設、取消勾選 → 白噪音停止，背景音樂恢復（如果 ♪ 是開的）
  - 白噪音播放期間按 ♪ 打開音樂，不會馬上播，等白噪音停止才播（避免兩個聲音疊在一起）
  - 聲音是**海浪聲**：播放 `music/ocean.mp3`（由 elevenlabs.io 免費方案生成，**依規定要標註來源**，計時頁勾選框下方已標註，報告也要寫）
  - 檔案頭尾已做交叉淡化（crossfade），可以無縫循環；用 Web Audio API 播放（`loadWaveBuffer()` 讀檔、`startWhiteNoise()` 播放）
  - 可調整：檔名 `NOISE_FILE`、預設音量 `NOISE_VOLUME`（使用者可在設定裡調，`setNoiseVolume()`）
  - 開始時 `NOISE_FADE_IN` 秒淡入、停止時 `NOISE_FADE_OUT` 秒淡出（用 GainNode）
  - 換成別的聲音：把新檔案改名成 `ocean.mp3` 覆蓋即可，但頭尾沒處理過的話，循環時接縫處可能會不順；並記得更新來源標註（`i18n.js` 的 `noiseCredit`）
  - 讀檔用 `fetch()`；直接雙擊 `index.html` 打開時瀏覽器不讓程式讀檔，會自動改用備用方式（`<audio>`，變數 `noiseFallback`）播放，一樣有聲音，但循環接縫可能沒那麼順。正式使用建議用 Live Server 或 GitHub Pages
  - 開關判斷寫在 `updateWhiteNoise()`，由 `timer.js` 的 `renderTimer()` 每次呼叫

### 離線功能 `sw.js`

- **service worker**：瀏覽器在背景執行的小程式，可以攔截 app 對檔案的請求
- 第一次打開時，把 `FILES` 清單裡的檔案全部存到手機（Cache Storage）
- 之後每次要檔案：**先從網路抓最新版並更新備份；沒網路才用備份**，所以重新上傳後大家有網路時就會拿到新版
- **例外：音樂檔（`music/`）先用備份，沒有備份才上網抓**（`musicResponse()`）。原因：連著校園 Wi-Fi 但還沒登入、或訊號很弱時，網路請求會卡住，背景音樂一直等不到檔案
- 音樂用 `<audio>` 播放時瀏覽器會用 Range 請求（只要檔案的一段），由 `sliceRange()` 從備份切出那一段
- 在 `main.js` 最後註冊；只有 https（GitHub Pages）或 Live Server 有效，直接雙擊 `index.html` 打開時會自動略過
- **新增檔案（js、圖片、音樂）時，要把路徑加進 `sw.js` 的 `FILES`**，不然離線時會少那個檔案
- 想強制大家重新下載全部檔案：替 `CACHE_NAME` 換一個新的 `clh-v` 版本名稱

### 提醒 `reminders.js`

- `startReminders()`：選完語言時由 `main.js` 呼叫；跳出今日提醒（`showOpenReminders()`），並開始每 30 秒檢查一次（`REMIND_CHECK_MS`）
- 提醒時間 = 行程開始時間 − `remind` 分鐘；整天的行程以早上 8:00（`ALL_DAY_TIME`）來算
- 已提醒過的存在 `remindedKeys`，改了行程的日期、時間或提醒設定會重新提醒
- 從背景回到 app 時馬上檢查一次；app 在背景或關掉時不會提醒（沒有手機通知、沒有推播伺服器）

### 今日摘要 `today.js`

- `renderTodaySummary()`：回到選單時（`showTab('menu')`）重新計算今天到期的待辦、今天的行程、今天的花費
- 每一類最多列 2 筆名稱（`TODAY_SHOW_MAX`），其他用「等」帶過

### 設定 `settings.js`

- 標題列齒輪打開；有背景音樂音量、白噪音音量兩個滑桿（0～100%，存成 0～1）
- 背景音樂滑桿 → `setBgmVolume()`；白噪音滑桿 → `setNoiseVolume()`（都在 `music.js`），拉的時候馬上生效
- 點視窗外面的暗色區域或「關閉」都會關掉

### 動畫 `ui.js`

- `animateNew(listId, id)`：新增後讓新的一筆淡入（列表項目要有 `data-id`）
- `fadeOutThen(el, fn)`：先淡出 0.2 秒再執行刪除
- `playPageAnimation()`：換頁動畫（`page-forward` 從右滑入、`page-back` 從左滑回、`page-fade` 淡入）
- `initSplashAnimation()`：開場動畫，第一次完整播放、之後短淡入
- 手機開了「減少動態效果」時 `<body>` 加上 `no-anim`，CSS 取消所有動畫
- 動畫只用 `transform`、`opacity`，每個 0.2～0.5 秒，播放時可以直接操作

### 共用工具 `utils.js`

| 函式 | 用途 |
|---|---|
| `dateToString(d)` | Date → `'YYYY-MM-DD'`（用本地時間） |
| `makeId(list)` | 產生不會跟 list 裡重複的 id |
| `weekdayName(dateStr)` | 日期 → 星期幾（依目前語言） |
| `shortDateText(dateStr)` | 日期 → `11/21（六）` 或 `11/21 (Sat)` |

---

## 6. 中英文切換（i18n）

所有畫面上的文字都放在 `i18n.js` 的 `I18N` 字典，**中文（`zh`）和英文（`en`）兩邊都要有同一個 key**。

### HTML 裡的固定文字

```html
<h2 data-i18n="todoHeading">待辦事項</h2>
<input data-i18n-placeholder="todoPlaceholder">
```

選語言時 `applyLanguage()` 會自動把這些換成對應語言。

### JS 裡產生的文字

```js
t('todoEmpty')                                  // 一般文字
tf('deadlinePrefix', { date: d, left: text })   // 有變數的文字，字典裡寫成 '截止 {date}（{left}）'
catLabel('餐費')                                 // 記帳分類，英文版顯示 Food
```

### 新增一段文字的步驟

1. `i18n.js` 的 `zh: { ... }` 裡加一行，例如 `myText: '我的文字',`
2. `en: { ... }` 裡**同一個 key** 加英文，例如 `myText: 'My text',`
3. HTML 用 `data-i18n="myText"`，或 JS 用 `t('myText')`

**只加中文沒加英文，英文版會顯示 `undefined`。**

---

## 7. 修改前必讀

### ❌ 不要改（改了使用者的舊資料會「看不到」）

- `storage.js` 的 `STORAGE_PREFIX = 'clh_'`
- 各模組 `save()` / `load()` 用的存檔名稱（`'todos'`、`'events'`、`'expenses'`...）
- 資料欄位名稱（例如把 `status` 改成 `state`）

如果真的要改資料格式，要像 `initTodo()` 那樣**寫一段轉換舊資料的程式**。

### ✅ 寫程式的規則

| 規則 | 原因 |
|---|---|
| 使用者輸入的文字用 `textContent` 顯示，**不要用 `innerHTML`** | 防止使用者輸入 HTML 程式碼搞壞畫面（XSS 攻擊） |
| 新增資料的 id 用 `makeId(陣列)`，不要直接用 `Date.now()` | 同一毫秒新增兩筆會 id 重複，刪一筆會刪到兩筆 |
| 日期用 `dateToString()`，不要用 `toISOString()` | `toISOString()` 是 UTC 時間，台灣早上 8 點前會變成前一天 |
| 刪除前用 `confirm()` 確認 | 避免誤刪 |
| 改完資料要 `save()` 再 `renderXxx()` | 確保存檔和畫面一致 |
| 新文字中英文都要加 | 見第 6 節 |

### 修改流程建議

1. 改之前先備份整個資料夾（或用 Git）
2. 一次只改一個地方，改完立刻在瀏覽器測
3. 打開 F12 Console，確認沒有紅字
4. 中文版、英文版都要測

---

## 8. 常見修改範例

### 範例 1：記帳新增分類「油費」（改 3 個地方）

**① `expense.js` 分類清單**
```js
const EXPENSE_CATEGORIES = ['餐費', '交通', '油費', '文具', '娛樂', '其他'];
```

**② `expense.js` 分類顏色**
```js
const CATEGORY_COLORS = {
  '餐費': '#e8833a',
  '交通': '#3b6ea5',
  '油費': '#f0ad4e',     // 新增
  ...
};
```

**③ `i18n.js` 兩邊的 `categories` 都要加**
```js
// zh
categories: { '餐費': '餐費', '交通': '交通', '油費': '油費', ... }
// en
categories: { '餐費': 'Food', '交通': 'Transport', '油費': 'Gas', ... }
```

### 範例 2：改計時器預設時間

改 `timer.js` 最上面的 `DEFAULT_TIMER = { studySec: 25 * 60, breakSec: 5 * 60, breakOn: true }`（時間單位是秒）。
注意：已經改過設定的使用者會沿用他自己存的值，不受預設值影響。

### 範例 3：換背景音樂

把新的 mp3 改名成 `bgm.mp3`，覆蓋 `music/bgm.mp3`。程式不用改。
建議檔案 3 MB 以內（手機打開才不會等太久），並確認音樂可以合法使用。

### 範例 4：改顏色

| 要改的東西 | 位置 |
|---|---|
| 主色（標題列、按鈕的藍色 `#3b6ea5`） | `style.css` 搜尋 `#3b6ea5`；`manifest.json` 的 `theme_color`；`index.html` 的 `theme-color` |
| App 名稱 | `index.html` 的 `<title>`、兩個 `<h1>`、`apple-mobile-web-app-title`；`manifest.json` 的 `name`、`short_name`（手機要刪掉圖示重新加到主畫面才會更新） |
| 待辦三種狀態顏色 | `style.css` 搜尋 `todo`、`urgent`、`done` |
| 記帳分類顏色 | `expense.js` 的 `CATEGORY_COLORS` |

### 範例 5：新增一個功能模組（例如「課表」）

1. **`index.html` 選單**加一個按鈕：
   ```html
   <button class="menu-btn" data-tab="tab-schedule">
     <span class="menu-title" data-i18n="menuSchedule">課表</span>
     <span class="menu-sub" data-i18n="menuScheduleSub">Schedule</span>
   </button>
   ```
2. **`index.html`** 在其他 `<section class="tab-panel">` 旁邊加功能頁：
   ```html
   <section id="tab-schedule" class="tab-panel" hidden>
     <h2 data-i18n="scheduleHeading">課表</h2>
     <!-- 這個功能的畫面 -->
   </section>
   ```
   `data-tab` 和 `section` 的 `id` 要一樣。
3. **新增 `js/schedule.js`**，照第 4 節的模式寫 `initSchedule()`、`renderSchedule()` 等。存檔名稱取一個新的，例如 `save('schedule', ...)`。
4. **`index.html`** 在 `main.js` **前面**加 `<script src="js/schedule.js"></script>`
5. **`main.js`**：
   - 最下面加 `initSchedule();`
   - 點語言按鈕的程式裡，跟 `renderTodo();` 等放在一起，加 `renderSchedule();`（切換語言時重畫）
6. **`i18n.js`** 中英文都加上用到的文字（`menuSchedule`、`menuScheduleSub`、`scheduleHeading`...）
7. **`sw.js`** 的 `FILES` 加上 `'js/schedule.js'`（離線時才有這個檔案）
8. 需要的話在 `style.css` 加樣式

返回按鈕和畫面切換不用改，`showTab()` 會自動處理。

---

## 9. 上傳到 GitHub Pages

讓手機可以用網址打開，並「加到主畫面」。

1. GitHub 建立 **Public** repo，例如 `campus-helper`
2. Add file → Upload files，把 `campus-helper` **資料夾裡面的東西**拖進去（`index.html` 要在最外層），Commit changes
3. Settings → Pages → Source 選 **Deploy from a branch** → Branch 選 **main**、**/ (root)** → Save
4. 等 1～3 分鐘，網址是 `https://帳號.github.io/campus-helper/`
5. 手機：Android 用 Chrome 選單「加到主畫面」；iPhone 用 Safari「分享 → 加入主畫面」

更新程式：重新上傳改過的檔案（同名會覆蓋）→ Commit → 等 1～3 分鐘。

**網址定下來後不要改 repo 名稱或帳號**，網址變了，使用者手機上的資料會看不到。

---

## 10. 已知限制

| 限制 | 說明 |
|---|---|
| 資料只存在單一裝置 | 換手機、換瀏覽器、清除瀏覽器資料，資料就不見；不同人之間不共用 |
| 存檔空間約 5 MB | 照片已壓縮，但放很多張還是會滿，滿了會跳提示 |
| 備註是明文 | 沒有加密，不要存真的帳號密碼 |
| 第一次打開需要網路 | 第一次打開時才會把檔案存到手機，之後沒網路也能用 |
| iPhone 主畫面版和 Safari 版資料分開 | 加到主畫面後固定從圖示打開 |
| 計時器切到背景會自動暫停 | 手機鎖螢幕或切 App 時自動暫停，回來按開始繼續 |
| 行程提醒只在 app 開著時有效 | app 在背景或關掉時不會提醒（沒有手機通知、沒有推播伺服器）；回到 app 會馬上檢查 |
| iPhone 靜音開關 | iOS 約 16.4／17 以上提示音、白噪音不受靜音開關影響；更舊的 iOS 打開靜音開關時沒聲音 |
| 主畫面圖示名稱會被截斷 | 名稱太長，手機桌面只顯示前面幾個字（例如「University…」） |
| 往下拉不回彈 | iOS 16 以下仍會回彈（只影響手感） |
| 背景音樂要點過畫面才能播 | 瀏覽器規定，無法改 |
| 記帳每日直條圖的日期字很小 | 手機上 1～31 擠在一起，較難閱讀 |

---

## 11. 名詞解釋

| 名詞 | 意思 |
|---|---|
| LocalStorage | 瀏覽器內建的小型存檔空間，只能存文字，關掉瀏覽器資料還在 |
| render | 依照資料把畫面重新畫出來 |
| i18n | internationalization（國際化）的縮寫，指多語言支援 |
| FSM | Finite State Machine，有限狀態機：用「狀態」和「事件」描述程式行為 |
| data URL | 把圖片轉成一長串文字，才能存進 LocalStorage |
| Web Audio API | 瀏覽器內建的聲音功能，可以用程式直接產生聲音 |
| GainNode | Web Audio 裡控制音量的元件，用來調背景音樂、白噪音的大小聲和淡入淡出 |
| service worker | 瀏覽器在背景執行的小程式，可以攔截檔案請求，用來做離線功能 |
| manifest | 給手機看的 app 設定檔（名稱、圖示、顏色） |
| GitHub Pages | GitHub 的免費網頁空間 |
| XSS | 惡意程式碼透過使用者輸入塞進網頁的攻擊方式 |
| Live Server | VS Code 擴充功能，開一個本機網頁伺服器，存檔自動重新整理 |
