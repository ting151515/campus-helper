// 主選單上的「今日摘要」：一進選單就看到今天到期的待辦、今天的行程、今天花多少錢
// 每次回到選單都會重新計算（main.js 的 showTab('menu') 會呼叫 renderTodaySummary）
// 點某一列可以直接進入那個功能

const TODAY_SHOW_MAX = 2;   // 每一類最多列出幾筆名稱，其他用「等 N 項」帶過

function initTodaySummary() {
  document.querySelectorAll('#today-card .today-row').forEach(function (row) {
    row.addEventListener('click', function () {
      showTab(row.dataset.tab);   // main.js
    });
  });
}

function renderTodaySummary() {
  const today = dateToString(new Date());
  document.getElementById('today-date').textContent = tf('todayTitle', { date: shortDateText(today) });

  // 1. 今天到期、還沒完成的待辦（todos 在 todo.js）
  const dueTodos = todos.filter(function (td) {
    return td.deadline === today && td.status !== 'done';
  });
  document.getElementById('today-todo').textContent = summaryText(
    dueTodos.map(function (td) { return td.title; }),
    'todayTodoNone', 'todayTodoCount'
  );

  // 2. 今天的行程，照時間排（events 在 calendar.js）
  const todayEvents = events.filter(function (e) {
    return e.date === today;
  }).sort(function (a, b) {
    return (a.time < b.time) ? -1 : (a.time > b.time ? 1 : 0);
  });
  document.getElementById('today-event').textContent = summaryText(
    todayEvents.map(function (e) { return (e.time === '' ? t('allDay') : e.time) + ' ' + e.title; }),
    'todayEventNone', 'todayEventCount'
  );

  // 3. 今天花多少錢（expenses 在 expense.js）
  let spent = 0;
  expenses.forEach(function (e) {
    if (e.date === today) {
      spent = spent + e.amount;
    }
  });
  document.getElementById('today-expense').textContent = tf('todaySpent', { amt: spent.toLocaleString() });
}

// 名稱清單 → 一行文字：沒有 → noneKey；有 → 「N 項：A、B 等」
function summaryText(names, noneKey, countKey) {
  if (names.length === 0) {
    return t(noneKey);
  }
  let shown = names.slice(0, TODAY_SHOW_MAX).join(t('listSep'));
  if (names.length > TODAY_SHOW_MAX) {
    shown = shown + t('andMore');
  }
  return tf(countKey, { n: names.length, names: shown });
}
