// 共用：畫面切換與初始化
// 畫面流程：開始畫面（選語言）→ 選單 → 功能頁
// 返回按鈕：功能頁 → 選單；選單 → 開始畫面（重新選語言）

let currentView = 'menu';   // 目前顯示的畫面：'menu' 或某個功能頁的 id

function showTab(tabId) {
  // 離開讀書計時器頁面時（按返回或切到其他頁），正在計時就自動暫停
  // timerPause() 只會在「讀書中／休息中」才暫停；暫停後白噪音會停、背景音樂恢復（renderTimer → updateWhiteNoise）
  if (currentView === 'tab-timer' && tabId !== 'tab-timer') {
    timerPause();
  }

  if (currentView === 'tab-places' && tabId !== 'tab-places') {
    placesView.leave();
  }
  if (currentView === 'tab-games' && tabId !== 'tab-games') gamesView.leave();
  const previousView = currentView;
  currentView = tabId;

  const panels = document.querySelectorAll('.tab-panel');
  panels.forEach(function (panel) {
    panel.hidden = (panel.id !== tabId);
  });

  document.getElementById('menu').hidden = (tabId !== 'menu');
  if (tabId === 'menu') {
    renderTodaySummary();   // 回到選單時重新計算今日摘要（today.js）
  }

  // 換頁動畫（ui.js）：選單 → 功能頁：從右邊滑進來；功能頁 → 選單：從左邊滑回來
  if (previousView !== tabId) {
    if (tabId === 'menu') {
      playPageAnimation(document.getElementById('menu'), previousView === '' ? 'page-fade' : 'page-back');   // 剛從開始畫面進來：淡入
    } else {
      playPageAnimation(document.getElementById(tabId), previousView === 'menu' ? 'page-forward' : 'page-fade');
    }
    window.scrollTo(0, 0);   // 換頁後從最上面開始看
  }
  // 地圖必須等到分頁有實際寬高後才建立。
  if (tabId === 'tab-places') placesView.enter();
  if (tabId === 'tab-games') gamesView.enter();
}

// 開始畫面：選擇語言 → 套用語言、重畫各模組 → 進入選單
document.querySelectorAll('.lang-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    currentLang = btn.dataset.lang;
    applyLanguage();
    renderCategoryOptions();
    renderTodo();
    renderCalendar();
    renderExpense();
    renderSubjects();   // 「未分類」要跟著換語言
    renderTimer();
    placesView.render();
    startBgm();   // 開始播背景音樂、啟動提示音的聲音引擎（這次點擊讓瀏覽器允許播放，行程提醒才響得出來）

    document.getElementById('splash').hidden = true;
    document.getElementById('app-header').hidden = false;
    skipSplashAnimation();
    currentView = '';   // 讓下面的 showTab('menu') 當成換頁，播選單的動畫
    showTab('menu');
    startReminders();   // 跳出今日提醒、開始檢查行程提醒（reminders.js）
  });
});

// 選單的功能按鈕：點了進入對應的功能
document.querySelectorAll('.menu-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    showTab(btn.dataset.tab);
  });
});

// 返回按鈕：在功能頁 → 回選單；在選單 → 回開始畫面重新選語言
document.getElementById('back-btn').addEventListener('click', function () {
  // 遊戲中先回選擇畫面，再按一次回主選單。
  if (currentView === 'tab-games' && gamesView.back()) return;
  if (currentView === 'menu') {
    document.getElementById('menu').hidden = true;
    document.getElementById('app-header').hidden = true;
    document.getElementById('splash').hidden = false;
    stopBgm();    // 回到選語言畫面：停止背景音樂
  } else {
    showTab('menu');
  }
});

initAnimation();        // ui.js：先看手機有沒有開「減少動態效果」，下面的開場動畫才知道要不要播
initSplashAnimation();
initTodo();
initCalendar();
initExpense();
initSubjects();
initTimer();
initMusic();
const placesView = initPlaces();
const gamesView = initGames();
initReminders();
initSettings();
initTodaySummary();

// 離線功能：啟動 service worker（sw.js），第一次打開時把所有檔案存到手機裡，之後沒網路也能打開
// 只有 https 網址（GitHub Pages）或 Live Server 才能用；直接雙擊 index.html 打開時會自動略過
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(function () {});
}
