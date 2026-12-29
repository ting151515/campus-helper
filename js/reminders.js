// 提醒：行程快開始、待辦快到期
// 1. 打開 app（選完語言）時：跳出「今日提醒」，列出
//      - 已經到了提醒時間、還沒開始的行程（新增行程時有選「提醒」的）
//      - 今天還沒開始的其他行程
//      - 今天到期、明天到期的待辦（還沒完成的）
// 2. app 開著時：每 30 秒檢查一次行程的提醒時間，時間到就跳出提醒、響提示音
// 沒有手機通知：iPhone 只有加到主畫面、iOS 16.4 以上才支援，Android／iPhone 不一致，所以不做
// 限制：app 在背景或關掉時不會提醒；回到 app 時會馬上檢查一次，錯過但還沒開始的行程會跳出來

const REMIND_CHECK_MS = 30 * 1000;   // 多久檢查一次（毫秒）
const ALL_DAY_TIME = '08:00';        // 整天的行程（沒填時間）當成早上 8 點開始來算提醒時間

let remindedKeys = [];        // 已經提醒過的行程（存在 LocalStorage，重新打開 app 不會再提醒一次）
let remindTimerId = null;     // setInterval 的編號
let openReminderShown = false;   // 這次打開 app 是不是已經跳過「今日提醒」

function initReminders() {
  remindedKeys = load('remindedKeys', []);
  document.getElementById('reminder-close').addEventListener('click', function () {
    document.getElementById('reminder-panel').hidden = true;
  });
  // 從背景回到 app 時馬上檢查一次（在背景時計時器可能被手機暫停）
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && remindTimerId !== null) {
      checkEventReminders();
    }
  });
}

// 選完語言、進入 app 時呼叫（main.js）
function startReminders() {
  if (!openReminderShown) {
    openReminderShown = true;
    showOpenReminders();
  }
  if (remindTimerId === null) {
    remindTimerId = setInterval(checkEventReminders, REMIND_CHECK_MS);
  }
}

// ---------- 時間計算 ----------
// 行程開始的時間點（Date）
function eventStart(e) {
  const d = e.date.split('-');
  const tm = (e.time === '' ? ALL_DAY_TIME : e.time).split(':');
  return new Date(Number(d[0]), Number(d[1]) - 1, Number(d[2]), Number(tm[0]), Number(tm[1]));
}

// 一個提醒的代號：行程、日期、時間、提前多久都一樣才算同一個提醒（改了時間就會重新提醒）
function remindKey(e) {
  return e.id + '@' + e.date + ' ' + e.time + '#' + e.remind;
}

// 找出「已經到提醒時間、但還沒開始、也還沒提醒過」的行程，標記成已提醒，回傳清單
function dueEventReminders() {
  const now = Date.now();
  const due = [];
  events.forEach(function (e) {   // events 定義在 calendar.js
    if (e.remind === undefined || e.remind < 0) {
      return;
    }
    const start = eventStart(e).getTime();
    const remindAt = start - e.remind * 60 * 1000;
    if (now >= remindAt && now < start && remindedKeys.indexOf(remindKey(e)) === -1) {
      due.push(e);
      remindedKeys.push(remindKey(e));
    }
  });
  if (due.length > 0) {
    remindedKeys = remindedKeys.slice(-200);   // 只留最近 200 筆，避免越存越多
    save('remindedKeys', remindedKeys);
  }
  return due;
}

// 提醒文字：例「14:00 小組討論（30 分鐘後開始）」
function eventReminderText(e) {
  const minutes = Math.max(1, Math.round((eventStart(e).getTime() - Date.now()) / 60000));
  let left = tf('startsInMin', { n: minutes });
  if (minutes >= 60 * 24) {
    left = tf('startsInDay', { n: Math.round(minutes / 60 / 24) });
  } else if (minutes >= 60) {
    left = tf('startsInHour', { n: Math.round(minutes / 60) });
  }
  const day = (e.date === dateToString(new Date())) ? '' : shortDateText(e.date) + ' ';
  return tf('reminderLine', { when: day + (e.time === '' ? t('allDay') : e.time), title: e.title, left: left });
}

// ---------- 打開 app 時的「今日提醒」 ----------
function showOpenReminders() {
  const today = dateToString(new Date());
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = dateToString(tomorrowDate);
  const now = Date.now();
  const items = [];   // { tag, text }

  // 1. 到了提醒時間的行程
  const due = dueEventReminders();
  due.forEach(function (e) {
    items.push({ tag: t('tagSoon'), text: eventReminderText(e) });
  });

  // 2. 今天其他還沒開始的行程（上面已經列過的不重複列）
  events.filter(function (e) {
    return e.date === today && due.indexOf(e) === -1 && (e.time === '' || eventStart(e).getTime() > now);
  }).sort(function (a, b) {
    return (a.time < b.time) ? -1 : (a.time > b.time ? 1 : 0);
  }).forEach(function (e) {
    items.push({ tag: t('tagToday'), text: (e.time === '' ? t('allDay') : e.time) + ' ' + e.title });
  });

  // 3. 今天、明天到期的待辦（todos 定義在 todo.js）
  todos.forEach(function (td) {
    if (td.status === 'done') {
      return;
    }
    if (td.deadline === today) {
      items.push({ tag: t('tagDueToday'), text: td.title });
    } else if (td.deadline === tomorrow) {
      items.push({ tag: t('tagDueTomorrow'), text: td.title });
    }
  });

  if (items.length > 0) {
    showReminderPanel(t('reminderTodayTitle'), items, true);
  }
}

// ---------- app 開著時，每 30 秒檢查一次 ----------
function checkEventReminders() {
  const due = dueEventReminders();
  if (due.length === 0) {
    return;
  }
  playBeep(2);   // music.js

  // 畫面上跳出提醒（原本已經開著就接在後面）
  const items = due.map(function (e) {
    return { tag: t('tagSoon'), text: eventReminderText(e) };
  });
  const panelOpen = !document.getElementById('reminder-panel').hidden;
  showReminderPanel(t('reminderTitle'), items, !panelOpen);
}

// 顯示提醒視窗；replace = true 時清掉原本的內容
function showReminderPanel(title, items, replace) {
  const list = document.getElementById('reminder-list');
  if (replace) {
    list.innerHTML = '';
    document.getElementById('reminder-title').textContent = title;
  }
  items.forEach(function (item) {
    const li = document.createElement('li');
    const tag = document.createElement('span');
    tag.className = 'reminder-tag';
    tag.textContent = item.tag;
    const text = document.createElement('span');
    text.textContent = item.text;   // 用 textContent，使用者輸入的文字不會被當成 HTML
    li.appendChild(tag);
    li.appendChild(text);
    list.appendChild(li);
  });
  document.getElementById('reminder-panel').hidden = false;
}
