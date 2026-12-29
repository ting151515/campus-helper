// 共用：動畫（開場、換頁、新增／刪除項目）
// 原則：
//   1. 時間短：每個動畫 0.2 ~ 0.4 秒（CSS 裡設定）
//   2. 不擋操作：動畫播放時可以直接點、直接輸入
//   3. 手機開了系統的「減少動態效果」會自動關閉
//   4. 只用 transform（移動、縮放）和 opacity（透明度），交給 GPU 處理，舊手機也順
// 關閉動畫的做法：<body> 加上 class="no-anim"，CSS 會把所有動畫取消

// 系統的「減少動態效果」設定（iPhone：設定 → 輔助使用 → 動作；Android：移除動畫）
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function initAnimation() {
  applyAnimSetting();
  // 使用者在 app 開著時改了系統設定，也跟著更新
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', applyAnimSetting);
  }
}

// 現在要不要播動畫：系統沒有要求減少動態效果才播
function animationsEnabled() {
  return !reduceMotion.matches;
}

function applyAnimSetting() {
  document.body.classList.toggle('no-anim', !animationsEnabled());
}

// 新增項目：在列表 listId 裡找到 data-id = id 的那一筆，讓它淡入
// （各模組新增完、重畫畫面之後呼叫；整個列表重畫，只有新的那一筆有動畫）
function animateNew(listId, id) {
  if (!animationsEnabled()) {
    return;
  }
  const el = document.querySelector('#' + listId + ' [data-id="' + id + '"]');
  if (el === null) {
    return;   // 例如新增的記帳不在目前選的月份，畫面上沒有這一筆
  }
  playAnimation(el, 'item-new');
}

// 刪除項目：先讓 el 淡出（0.2 秒），再執行 fn（真正刪除、重畫畫面）
// 動畫關閉時直接執行 fn
function fadeOutThen(el, fn) {
  if (!el || !animationsEnabled()) {
    fn();
    return;
  }
  el.classList.add('item-leave');
  setTimeout(fn, 200);
}

// 換頁：讓 el 播放 className 這個動畫（page-forward：從右邊滑進來；page-back：從左邊滑回來；page-fade：淡入）
function playPageAnimation(el, className) {
  if (!animationsEnabled()) {
    return;
  }
  ['page-forward', 'page-back', 'page-fade'].forEach(function (c) {
    el.classList.remove(c);
  });
  playAnimation(el, className);
}

// 加上 class 播動畫，播完自動拿掉（下次才能再播一次）
function playAnimation(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;   // 讀一次寬度，讓瀏覽器重新開始動畫（同一個 class 連續加兩次才會再播）
  el.classList.add(className);
  el.addEventListener('animationend', function () {
    el.classList.remove(className);
  }, { once: true });
}

// ---------- 開場動畫 ----------
// 第一次打開：圖示和標題淡入往上浮，接著出現語言按鈕（約 0.9 秒）
// 之後打開：只有很短的淡入（0.25 秒）
// 點一下畫面（按鈕以外的地方）可以直接跳過
function initSplashAnimation() {
  const splash = document.getElementById('splash');
  if (!animationsEnabled()) {
    return;
  }
  splash.classList.add(load('introSeen', false) ? 'intro-short' : 'intro-full');
  save('introSeen', true);

  splash.addEventListener('click', skipSplashAnimation);
  // 動畫播完就拿掉 class，之後按返回回到這個畫面時不會再播
  setTimeout(skipSplashAnimation, 1200);
}

function skipSplashAnimation() {
  const splash = document.getElementById('splash');
  splash.classList.remove('intro-full', 'intro-short');
}
