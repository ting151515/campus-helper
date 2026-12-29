// 設定（標題列的齒輪按鈕打開）
// 內容：背景音樂音量、白噪音音量
// 音量的實際作用在 music.js

function initSettings() {
  document.getElementById('settings-btn').addEventListener('click', openSettings);
  document.getElementById('settings-close').addEventListener('click', closeSettings);
  // 點視窗外面的暗色區域也會關閉
  document.getElementById('settings-panel').addEventListener('click', function (e) {
    if (e.target.id === 'settings-panel') {
      closeSettings();
    }
  });

  // 音量滑桿：0 ~ 100，存的時候換成 0 ~ 1
  const bgmSlider = document.getElementById('set-bgm-vol');
  bgmSlider.addEventListener('input', function () {
    setBgmVolume(Number(bgmSlider.value) / 100);   // music.js
    renderSettings();
  });
  const noiseSlider = document.getElementById('set-noise-vol');
  noiseSlider.addEventListener('input', function () {
    setNoiseVolume(Number(noiseSlider.value) / 100);   // music.js
    renderSettings();
  });

}

function openSettings() {
  renderSettings();
  document.getElementById('settings-panel').hidden = false;
}

function closeSettings() {
  document.getElementById('settings-panel').hidden = true;
}

// 把目前的設定值顯示在畫面上
function renderSettings() {
  const bgmPct = Math.round(bgmVolume * 100);       // bgmVolume、noiseVolume 在 music.js
  document.getElementById('set-bgm-vol').value = bgmPct;
  document.getElementById('set-bgm-vol-text').textContent = bgmPct + '%';
  const noisePct = Math.round(noiseVolume * 100);
  document.getElementById('set-noise-vol').value = noisePct;
  document.getElementById('set-noise-vol-text').textContent = noisePct + '%';
}
