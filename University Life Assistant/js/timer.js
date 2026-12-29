// Module C：讀書計時器
// 設定格式：{ studySec, breakSec, breakOn }（時間用「秒」存，才能精準到秒；breakOn = 讀完要不要休息）
// 讀書紀錄格式：{ date, seconds, subject }（subject：科目名稱，'' = 未分類；舊紀錄沒有 subject 欄位，也當成未分類）
// 舊版資料用「分鐘」存（設定 { studyMin, breakMin }、紀錄 { date, minutes }），打開時會自動轉成秒（見 convertOldTimerData）

const DEFAULT_TIMER = { studySec: 25 * 60, breakSec: 5 * 60, breakOn: true };
let timerSettings = { studySec: DEFAULT_TIMER.studySec, breakSec: DEFAULT_TIMER.breakSec, breakOn: true };
let studySessions = [];

// ---------- FSM 狀態 ----------
const IDLE = 'IDLE';
const STUDY = 'STUDY';
const BREAK = 'BREAK';
const PAUSED = 'PAUSED';

let timerState = IDLE;   // 目前狀態
let pausedFrom = null;   // 從哪個狀態暫停（STUDY 或 BREAK）
let endTime = 0;         // 目前這段結束的時間點（毫秒）
let remainingMs = 0;     // 剩餘時間（毫秒）
let tickId = null;       // setInterval 的編號，停止計時要用
let timerInputsValid = true;   // 讀書／休息時間的輸入框格式對不對（不對時不能按開始）

// ---------- 初始化 ----------
function initTimer() {
  timerSettings = load('timerSettings', DEFAULT_TIMER);
  studySessions = load('studySessions', []);
  convertOldTimerData();

  fillTimerInputs();

  document.getElementById('timer-start').addEventListener('click', timerStart);
  document.getElementById('timer-pause').addEventListener('click', timerPause);
  document.getElementById('timer-reset').addEventListener('click', timerReset);
  ['timer-study-min', 'timer-study-sec', 'timer-break-min', 'timer-break-sec', 'timer-break-on'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', timerSaveSettings);
  });

  // 切到別的 App、回主畫面或關螢幕時：正在計時就自動暫停（跟 app 內切頁一樣）
  // timerPause() 只在「讀書中／休息中」才會暫停；暫停後白噪音也會停（renderTimer → updateWhiteNoise）
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      timerPause();
    }
  });

  remainingMs = timerSettings.studySec * 1000;
  renderTimer();
}

// 舊版資料（分鐘）→ 新版（秒）。只會轉一次：轉完存回去，下次打開就已經是新格式
function convertOldTimerData() {
  if (timerSettings.studySec === undefined) {
    timerSettings = {
      studySec: (timerSettings.studyMin || 25) * 60,
      breakSec: (timerSettings.breakMin || 5) * 60,
      breakOn: true
    };
    save('timerSettings', timerSettings);
  }
  if (timerSettings.breakOn === undefined) {
    timerSettings.breakOn = true;
  }

  let changed = false;
  studySessions.forEach(function (s) {
    if (s.seconds === undefined) {
      s.seconds = (s.minutes || 0) * 60;
      delete s.minutes;
      changed = true;
    }
  });
  if (changed) {
    save('studySessions', studySessions);
  }
}

// 把目前設定填進輸入框（分、秒分開）
function fillTimerInputs() {
  document.getElementById('timer-study-min').value = Math.floor(timerSettings.studySec / 60);
  document.getElementById('timer-study-sec').value = timerSettings.studySec % 60;
  document.getElementById('timer-break-min').value = Math.floor(timerSettings.breakSec / 60);
  document.getElementById('timer-break-sec').value = timerSettings.breakSec % 60;
  document.getElementById('timer-break-on').checked = timerSettings.breakOn;
}

// ---------- 1 Hz clock ----------
function startTicking() {
  if (tickId === null) {
    tickId = setInterval(tick, 1000);
  }
}

function stopTicking() {
  if (tickId !== null) {
    clearInterval(tickId);
    tickId = null;
  }
}

// ---------- 按鈕：開始 ----------
function timerStart() {
  unlockBeep();   // 啟動提示音的聲音引擎（手機規定要在使用者點擊時啟動）
  if (timerState === IDLE) {
    timerState = STUDY;
    endTime = Date.now() + timerSettings.studySec * 1000;
    remainingMs = endTime - Date.now();
    startTicking();
  } else if (timerState === PAUSED) {
    timerState = pausedFrom;
    pausedFrom = null;
    endTime = Date.now() + remainingMs;
    startTicking();
  }
  renderTimer();
}

// ---------- 按鈕：暫停 ----------
function timerPause() {
  if (timerState === STUDY || timerState === BREAK) {
    remainingMs = endTime - Date.now();
    pausedFrom = timerState;
    timerState = PAUSED;
    stopTicking();
  }
  renderTimer();
}

// ---------- 按鈕：重設 ----------
function timerReset() {
  stopTicking();
  timerState = IDLE;
  pausedFrom = null;
  remainingMs = timerSettings.studySec * 1000;
  renderTimer();
}

// ---------- 每秒執行一次 ----------
function tick() {
  remainingMs = endTime - Date.now();
  const stateBefore = timerState;   // 記下這次檢查前的狀態，用來判斷有沒有換階段

  while (remainingMs <= 0 && (timerState === STUDY || timerState === BREAK)) {
    if (timerState === STUDY) {
      recordSession(timerSettings.studySec);
      if (timerSettings.breakOn) {
        timerState = BREAK;
        endTime = endTime + timerSettings.breakSec * 1000;
      } else {
        // 不休息：讀書時間到就停止，回到「準備開始」
        timerState = IDLE;
        stopTicking();
        endTime = Date.now() + timerSettings.studySec * 1000;   // 讓下面算出的 remainingMs = 一整段讀書時間
      }
    } else {
      timerState = STUDY;
      endTime = endTime + timerSettings.studySec * 1000;
    }
    remainingMs = endTime - Date.now();
  }

  // 換階段時響提示音：讀書結束（開始休息或停止）響 2 聲，休息結束（開始讀書）響 3 聲
  if (timerState !== stateBefore) {
    playBeep(timerState === STUDY ? 3 : 2);
  }

  renderTimer();
}

// ---------- 設定讀書／休息時間 ----------
// 分、秒兩個輸入框 → 總秒數；格式不對回傳 -1（空白當成 0）
function readSeconds(minId, secId) {
  const minText = document.getElementById(minId).value.trim();
  const secText = document.getElementById(secId).value.trim();
  const min = (minText === '') ? 0 : Number(minText);
  const sec = (secText === '') ? 0 : Number(secText);
  if (!Number.isInteger(min) || !Number.isInteger(sec) || min < 0 || sec < 0 || sec > 59) {
    return -1;
  }
  return min * 60 + sec;
}

function timerSaveSettings() {
  const studySec = readSeconds('timer-study-min', 'timer-study-sec');
  const breakSec = readSeconds('timer-break-min', 'timer-break-sec');
  const breakOn = document.getElementById('timer-break-on').checked;

  // 讀書：1 秒 ～ 120 分鐘；休息：1 秒 ～ 60 分鐘（休息關掉時不檢查休息時間）
  const studyOk = (studySec >= 1 && studySec <= 120 * 60);
  const breakOk = !breakOn || (breakSec >= 1 && breakSec <= 60 * 60);
  // 格式不對：不跳視窗、不改回去（使用者可能還在改，例如先把分改成 0、再填秒），
  // 只顯示紅字提示，並且先不能按「開始」，改對了才存
  timerInputsValid = studyOk && breakOk;
  if (!timerInputsValid) {
    renderTimer();
    return;
  }

  timerSettings = {
    studySec: studySec,
    breakSec: (breakSec >= 1) ? breakSec : timerSettings.breakSec,   // 休息關掉又填 0 時，保留原本的休息時間
    breakOn: breakOn
  };
  save('timerSettings', timerSettings);
  fillTimerInputs();   // 例如輸入 1 分 05 秒會整理成 1、5

  if (timerState === IDLE) {
    remainingMs = studySec * 1000;
  }
  renderTimer();
}

// ---------- 讀書紀錄 ----------
function recordSession(seconds) {
  studySessions.push({ date: dateToString(new Date()), seconds: seconds, subject: currentSubject });   // currentSubject 定義在 subjects.js
  save('studySessions', studySessions);
}

// 本週一的日期（一週從星期一開始）
function mondayString() {
  const d = new Date();
  const weekday = d.getDay();               // 0 = 星期日, 1 = 星期一, ..., 6 = 星期六
  const diff = (weekday === 0) ? 6 : weekday - 1;
  d.setDate(d.getDate() - diff);
  return dateToString(d);
}

// 加總 fromDate ~ toDate（含）之間的讀書秒數
function sumSeconds(fromDate, toDate) {
  let total = 0;
  studySessions.forEach(function (s) {
    if (s.date >= fromDate && s.date <= toDate) {
      total = total + s.seconds;
    }
  });
  return total;
}

// 秒數 → 顯示文字：例 1530 → '25 分 30 秒'、1500 → '25 分鐘'、30 → '30 秒'
function durationText(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  if (sec === 0) {
    return tf('durMin', { m: min });
  }
  if (min === 0) {
    return tf('durSec', { s: sec });
  }
  return tf('durMinSec', { m: min, s: sec });
}

// ---------- 畫面更新 ----------
function renderTimer() {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');
  document.getElementById('timer-display').textContent = mm + ':' + ss;

  let phaseText = t('phaseIdle');
  if (timerState === STUDY) {
    phaseText = t('phaseStudy');
  } else if (timerState === BREAK) {
    phaseText = t('phaseBreak');
  } else if (timerState === PAUSED) {
    phaseText = (pausedFrom === STUDY) ? t('phaseStudyPaused') : t('phaseBreakPaused');
  }
  document.getElementById('timer-phase').textContent = phaseText;

  const running = (timerState === STUDY || timerState === BREAK);
  document.getElementById('timer-start').disabled = running || !timerInputsValid;
  document.getElementById('timer-time-error').hidden = timerInputsValid;
  document.getElementById('timer-pause').disabled = !running;
  // 計時中（含暫停）不能改設定
  ['timer-study-min', 'timer-study-sec', 'timer-break-min', 'timer-break-sec', 'timer-break-on'].forEach(function (id) {
    document.getElementById(id).disabled = (timerState !== IDLE);
  });
  // 休息關掉時，休息時間的輸入框變淡、不能填（不勾 = 讀書時間到就停止）
  const breakChecked = document.getElementById('timer-break-on').checked;   // 看勾選框本身（還沒存檔的勾選也要馬上反應）
  document.getElementById('timer-break-field').classList.toggle('off', !breakChecked);
  if (!breakChecked) {
    document.getElementById('timer-break-min').disabled = true;
    document.getElementById('timer-break-sec').disabled = true;
  }

  updateWhiteNoise();   // 讀書中 → 播白噪音（如果使用者有開）；其他狀態 → 停止

  const today = dateToString(new Date());
  document.getElementById('timer-today').textContent = durationText(sumSeconds(today, today));
  document.getElementById('timer-week').textContent = durationText(sumSeconds(mondayString(), today));

  renderStudyPie();   // 今日科目圓餅圖（subjects.js）
}
