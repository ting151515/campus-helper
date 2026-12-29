// 聲音：背景音樂 + 計時器提示音
// 背景音樂：點語言按鈕後開始播，回到選語言畫面時停止，標題列 ♪ 按鈕可開關（會記住）
// 提示音：用 Web Audio API 直接產生聲音，不需要音樂檔
// 白噪音音量在「設定」裡調整（settings.js），會記住
// 背景音樂沒有音量滑桿和淡入淡出：iPhone 不允許網頁調整 <audio> 的音量，Android／iPhone 都能用的功能才保留

// ---------- 背景音樂 ----------
const BGM_FILE = 'music/bgm.mp3';   // 要換音樂，把檔案換掉或改這裡的檔名
const BGM_VOLUME = 0.3;             // 預設音量 0 ~ 1，0.3 = 30%（使用者可以在設定裡調）

const bgm = new Audio(BGM_FILE);
bgm.loop = true;                    // 播完自動從頭再播
bgm.volume = BGM_VOLUME;
let bgmVolume = BGM_VOLUME;   // 使用者設定的背景音樂音量（存在 LocalStorage）
let bgmGain = null;           // 背景音樂的音量控制（GainNode），接到 Web Audio 後才有

// 背景音樂接到 Web Audio 的音量控制（GainNode）播放，Android、iPhone 都用這個方式
// 原因：iPhone 不允許網頁用 bgm.volume 調音量（固定 100%），改用 GainNode 調，兩邊的音量和設定裡的滑桿才會一樣
let bgmRouted = false;   // 是不是已經接到 Web Audio 了（只能接一次）

function routeBgm() {
  if (bgmRouted || audioCtx === null) {
    return;   // 已經接過；或聲音引擎還沒啟動
  }
  // 直接雙擊 index.html（file:// 開頭）時，接到 Web Audio 會變成沒有聲音（瀏覽器的安全限制），所以不接
  if (location.protocol !== 'http:' && location.protocol !== 'https:') {
    return;
  }
  try {
    const source = audioCtx.createMediaElementSource(bgm);   // 把 <audio> 的聲音拿進 Web Audio
    const gain = audioCtx.createGain();
    gain.gain.value = bgmVolume;                              // 使用者設定的音量（預設 30%）
    source.connect(gain);
    gain.connect(audioCtx.destination);
    bgmGain = gain;
    bgm.volume = 1;   // 音量改由 GainNode 控制；<audio> 本身放到最大，不然 Android 會變成 30% × 30%
    bgmRouted = true;
  } catch (err) {
    // 接不上就維持原本的播放方式（用 bgm.volume 調音量）
  }
}

// iPhone：提示音、白噪音、行程提醒聲用 Web Audio API 產生，iPhone 預設會被「靜音開關」關掉（背景音樂不會）
// 設成 'playback'（跟音樂播放器一樣），靜音開關打開時也有聲音，跟 Android 一致
// iOS 17 以上才有 navigator.audioSession；Android、電腦沒有這個功能，會直接略過，不影響
if (navigator.audioSession) {
  try {
    navigator.audioSession.type = 'playback';
  } catch (err) {
    // 設定失敗就維持原本的行為
  }
}

let musicOn = true;      // 使用者有沒有開音樂（存在 LocalStorage）
let bgmActive = false;   // 目前是不是在 app 裡面（選完語言後 = true，回到選語言畫面 = false）
let noiseOn = false;     // 使用者有沒有勾「讀書時播放白噪音」（存在 LocalStorage）
let noisePlaying = false;   // 白噪音現在是不是正在播
let noiseSource = null;  // 正在播的白噪音（停止時要用）

function initMusic() {
  musicOn = load('musicOn', true);
  bgmVolume = load('bgmVolume', BGM_VOLUME);
  bgm.volume = bgmVolume;   // 還沒接到 Web Audio 前（或 file:// 打開時）用這個音量
  noiseVolume = load('noiseVolume', NOISE_VOLUME);
  beepSound = load('beepSound', 'beep');
  beepOn = load('beepOn', true);   // 預設開啟

  // 提示音選單、試聽（計時器頁面）
  const beepSelect = document.getElementById('timer-beep');
  beepSelect.value = beepSound;
  beepSelect.addEventListener('change', function () {
    beepSound = beepSelect.value;
    save('beepSound', beepSound);
  });
  document.getElementById('timer-beep-test').addEventListener('click', function () {
    unlockBeep();
    playBeep(2);
  });
  // 提示音開關：取消勾選 → 計時器換階段、行程提醒都不響（提醒視窗照樣會跳出來）
  const beepBox = document.getElementById('timer-beep-on');
  beepBox.checked = beepOn;
  beepBox.addEventListener('change', function () {
    beepOn = beepBox.checked;
    save('beepOn', beepOn);
    renderBeepSwitch();
  });
  renderBeepSwitch();
  document.getElementById('music-btn').addEventListener('click', toggleMusic);

  noiseOn = load('whiteNoiseOn', false);   // 白噪音預設關閉
  const noiseBox = document.getElementById('timer-noise');
  noiseBox.checked = noiseOn;
  noiseBox.addEventListener('change', toggleWhiteNoise);

  // 切到別的 App 或關螢幕時暫停，回來時再繼續
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      bgm.pause();
    } else if (bgmActive && musicOn) {
      // 回到 app：手機的聲音引擎在背景時可能被暫停，要叫醒，接在上面的背景音樂才有聲音
      if (audioCtx !== null && audioCtx.state !== 'running') {
        audioCtx.resume().catch(function () {});
      }
      playBgm();
    }
  });

  renderMusicBtn();
}

// 播放。play() 被瀏覽器擋住時不讓程式出錯（例如還沒點過畫面）
// 白噪音正在播的時候不播背景音樂，避免兩個聲音疊在一起
function playBgm() {
  if (noisePlaying) {
    return;
  }
  bgm.play().catch(function () {});
}

// 暫停（onDone：停完之後要做的事，例如回到開頭）
function pauseBgm(onDone) {
  bgm.pause();
  if (onDone) {
    onDone();
  }
}

// 設定裡拉背景音樂音量滑桿時呼叫（0 ~ 1）
function setBgmVolume(v) {
  bgmVolume = v;
  save('bgmVolume', bgmVolume);
  if (bgmGain !== null) {
    bgmGain.gain.setValueAtTime(bgmVolume, audioCtx.currentTime);   // 接到 Web Audio：調 GainNode（Android、iPhone 都有效）
  } else {
    bgm.volume = bgmVolume;   // 沒接（直接雙擊 index.html 打開）：調 <audio> 的音量
  }
}

function setNoiseVolume(v) {
  noiseVolume = v;
  save('noiseVolume', noiseVolume);
  if (noiseGain !== null) {
    noiseGain.gain.cancelScheduledValues(audioCtx.currentTime);   // 取消還沒跑完的淡入，直接用新音量
    noiseGain.gain.setValueAtTime(noiseVolume, audioCtx.currentTime);
  }
  if (noiseFallback !== null) {
    noiseFallback.volume = noiseVolume;
  }
}

// 選完語言、進入 app 時呼叫（點按鈕 = 使用者點擊，瀏覽器才允許播放）
function startBgm() {
  bgmActive = true;
  unlockBeep();          // 啟動聲音引擎（這時是使用者點擊，手機才允許）
  routeBgm();            // 背景音樂接到 Web Audio 的音量控制（Android、iPhone 都一樣）
  if (musicOn) {
    playBgm();
  }
  renderMusicBtn();
}

// 回到選語言畫面時呼叫：停止並回到開頭
function stopBgm() {
  bgmActive = false;
  pauseBgm(function () {
    bgm.currentTime = 0;
  });
}

// 🎵 按鈕：開 ↔ 關
function toggleMusic() {
  musicOn = !musicOn;
  save('musicOn', musicOn);
  if (musicOn) {
    playBgm();
  } else {
    pauseBgm(null);
  }
  renderMusicBtn();
}

function renderMusicBtn() {
  const btn = document.getElementById('music-btn');
  // 用文字符號 ♪，不用 emoji 🎵：Android 有些手機的 emoji 是灰色的，在藍色標題列上看不清楚
  // 關閉時同一個符號加刪除線、變淡（CSS 的 .music-btn.off）
  btn.textContent = '♪';
  btn.title = musicOn ? t('musicOn') : t('musicOff');
  btn.classList.toggle('off', !musicOn);
}

// ---------- 讀書白噪音（海浪聲） ----------
// 播放 music/ocean.mp3（由 elevenlabs.io 生成，頭尾已處理成可以無縫循環）
// 用 Web Audio API 播放，不用 <audio>：循環時不會有空白，而且休息結束自動回到讀書時也能播（手機的限制）
// 規則：使用者有勾 + 計時器在「讀書中」→ 播白噪音、背景音樂暫停
//       其他情況（休息、暫停、重設、取消勾選）→ 停止白噪音、背景音樂恢復（如果有開）

const NOISE_FILE = 'music/ocean.mp3';   // 要換聲音，把檔案換掉或改這裡的檔名
const NOISE_VOLUME = 0.6;               // 海浪聲預設音量 0 ~ 1（使用者可以在設定裡調）
const NOISE_FADE_IN = 1.5;              // 白噪音淡入秒數
const NOISE_FADE_OUT = 0.6;             // 白噪音淡出秒數
const NOISE_TRIM = 0.05;                // 循環時頭尾各略過 0.05 秒（mp3 檔頭尾可能有一小段空白，略過才不會斷一下）

let waveBuffer = null;     // 讀進來的海浪聲，第一次播放時讀取，之後重複使用
let waveLoading = false;   // 是不是正在讀取檔案（避免重複讀）
let noiseFallback = null;  // 備用播放器：讀不到檔案時（例如直接雙擊 index.html 打開）改用 <audio> 播放
let noiseVolume = NOISE_VOLUME;   // 使用者設定的白噪音音量
let noiseGain = null;      // 白噪音的音量控制（淡入淡出、調音量用）

// 勾選框：開 ↔ 關
function toggleWhiteNoise() {
  noiseOn = document.getElementById('timer-noise').checked;
  save('whiteNoiseOn', noiseOn);
  unlockBeep();          // 勾選也是使用者點擊，順便啟動聲音引擎
  updateWhiteNoise();
}

// 依照「有沒有勾」和「計時器狀態」決定播或停（timer.js 的 renderTimer() 每次都會呼叫）
function updateWhiteNoise() {
  if (noiseOn && timerState === STUDY) {   // timerState、STUDY 定義在 timer.js
    startWhiteNoise();
  } else {
    stopWhiteNoise();
  }
}

function startWhiteNoise() {
  if (noisePlaying) {
    return;   // 已經在播
  }

  // 備用方式：用 <audio> 播放（循環接縫可能沒那麼順，但一定有聲音）
  if (noiseFallback !== null) {
    noiseFallback.volume = noiseVolume;
    noiseFallback.play().catch(function () {});
    noisePlaying = true;
    pauseBgm(null);   // 白噪音開始 → 背景音樂暫停
    return;
  }

  if (audioCtx === null) {
    return;   // 聲音引擎還沒啟動（還沒按過「開始」）
  }

  if (waveBuffer === null) {
    loadWaveBuffer();   // 還沒讀過檔案：先讀，讀完會再呼叫 updateWhiteNoise() 開始播
    return;
  }

  noiseSource = audioCtx.createBufferSource();
  noiseSource.buffer = waveBuffer;
  noiseSource.loop = true;   // 播完從頭再播
  noiseSource.loopStart = NOISE_TRIM;
  noiseSource.loopEnd = waveBuffer.duration - NOISE_TRIM;

  // 淡入：音量從 0 慢慢變大到設定的音量
  noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  noiseGain.gain.linearRampToValueAtTime(noiseVolume, audioCtx.currentTime + NOISE_FADE_IN);

  noiseSource.connect(noiseGain);
  noiseGain.connect(audioCtx.destination);
  noiseSource.start(0, NOISE_TRIM);

  noisePlaying = true;
  pauseBgm(null);   // 白噪音開始 → 背景音樂暫停
}

// 讀取海浪聲檔案（只讀一次）
// 注意：要用 Live Server 或放上網路才讀得到；直接雙擊 index.html 打開會讀取失敗（瀏覽器的安全限制）
function loadWaveBuffer() {
  if (waveLoading) {
    return;
  }
  waveLoading = true;

  fetch(NOISE_FILE)
    .then(function (response) {
      return response.arrayBuffer();
    })
    .then(function (data) {
      // decodeAudioData：把 mp3 解碼成可以播放的聲音資料
      // 用「callback」寫法，舊版 iPhone Safari 也支援
      return new Promise(function (resolve, reject) {
        audioCtx.decodeAudioData(data, resolve, reject);
      });
    })
    .then(function (buffer) {
      waveBuffer = buffer;
      waveLoading = false;
      updateWhiteNoise();   // 讀完了，如果還在讀書中就開始播
    })
    .catch(function () {
      // 讀取失敗（通常是直接雙擊 index.html 打開，瀏覽器不讓程式讀檔）→ 改用備用播放器
      waveLoading = false;
      noiseFallback = new Audio(NOISE_FILE);
      noiseFallback.loop = true;
      noiseFallback.volume = noiseVolume;
      updateWhiteNoise();   // 如果還在讀書中就用備用方式開始播
    });
}

function stopWhiteNoise() {
  if (!noisePlaying) {
    return;
  }
  if (noiseFallback !== null) {
    noiseFallback.pause();
  } else {
    // 淡出：音量慢慢變 0，淡出完才真的停止
    const now = audioCtx.currentTime;
    noiseGain.gain.cancelScheduledValues(now);
    noiseGain.gain.setValueAtTime(noiseGain.gain.value, now);
    noiseGain.gain.linearRampToValueAtTime(0.0001, now + NOISE_FADE_OUT);
    noiseSource.stop(now + NOISE_FADE_OUT);
    noiseSource = null;
    noiseGain = null;
  }
  noisePlaying = false;

  // 白噪音停止 → 背景音樂恢復（使用者有開音樂、在 app 裡面、畫面沒被切走）
  if (bgmActive && musicOn && !document.hidden) {
    playBgm();
  }
}

// ---------- 計時器提示音 ----------
let audioCtx = null;   // Web Audio 的「聲音引擎」，第一次按「開始」時建立

// 在按「開始」時呼叫：手機規定聲音引擎要在使用者點擊時啟動，之後計時結束才能自己發聲
function unlockBeep() {
  const AC = window.AudioContext || window.webkitAudioContext;   // 舊版 Safari 用 webkit 開頭的名字
  if (!AC) {
    return;   // 瀏覽器不支援就不響，不影響計時
  }
  if (audioCtx === null) {
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// 提示音的三種聲音：type = 波形、freqs = 每一聲依序用的音高（Hz）、length = 每聲長度（秒）、gap = 間隔（秒）
const BEEP_SOUNDS = {
  beep: { type: 'sine', freqs: [880], length: 0.25, gap: 0.35, volume: 0.4 },          // 原本的「嗶」
  bell: { type: 'triangle', freqs: [1320, 990], length: 0.6, gap: 0.45, volume: 0.45 }, // 高低兩個音交替，像門鈴
  soft: { type: 'sine', freqs: [523, 659], length: 0.5, gap: 0.55, volume: 0.3 }        // 比較低、比較小聲
};

let beepSound = 'beep';   // 使用者選的提示音（存在 LocalStorage）
let beepOn = true;        // 提示音開關（存在 LocalStorage）

// 提示音關掉時：聲音選單和「試聽」變淡、不能按
function renderBeepSwitch() {
  document.getElementById('timer-beep').disabled = !beepOn;
  document.getElementById('timer-beep-test').disabled = !beepOn;
  document.getElementById('timer-beep-row').classList.toggle('off', !beepOn);
}

// 響 times 聲提示音（用使用者選的聲音）；提示音關掉時不響
function playBeep(times) {
  if (audioCtx === null || !beepOn) {
    return;
  }
  const sound = BEEP_SOUNDS[beepSound] || BEEP_SOUNDS.beep;
  const now = audioCtx.currentTime;
  for (let i = 0; i < times; i++) {
    const start = now + i * sound.gap;
    const freq = sound.freqs[i % sound.freqs.length];
    playTone(sound.type, freq, start, sound.length, sound.volume);
  }
}

// 響一個音：波形 type、音高 freq、從 start 開始、長 length 秒、音量 volume
function playTone(type, freq, start, length, volume) {
  const osc = audioCtx.createOscillator();   // 產生固定音高的聲音
  const gain = audioCtx.createGain();        // 控制音量
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);    // 很快變大聲
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);  // 再慢慢變小，避免「啪」聲
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}
