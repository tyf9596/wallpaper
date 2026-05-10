// 婚礼壁纸 · 多城市 + 转场版
//
// 架构：
//   - idleVid（底层）：当前城市的 idle 循环
//   - actionVid（上层）：触发时播一个动作 / 城市间转场视频，淡入淡出
//
// 状态：
//   STATE.actionType ∈ { null, 'regular', 'transition' }
//     - regular：普通动作（如 hug、lean_lookback），播完回当前 idle
//     - transition：城市切换视频（如 hague_to_hongkong），播完替换 idle src 到新城市

const STATE = {
  config: null,
  currentSceneId: null,
  scene: null,
  idleVid: null,
  actionVid: null,
  worldHomeBtn: null,
  timer: null,
  inAction: false,
  actionType: null,
  currentAction: null,
  pendingTargetSceneId: null,  // 仅 transition 用
  nextActionAt: 0,
};

const $ = sel => document.querySelector(sel);

async function init() {
  const params = new URLSearchParams(location.search);
  if (params.get('debug') === '1') document.body.classList.add('debug');

  STATE.config = await fetch('scenes/scenes.json').then(r => r.json());
  STATE.currentSceneId = STATE.config.default;
  STATE.scene  = STATE.config.scenes[STATE.currentSceneId];

  STATE.idleVid   = $('#idleVid');
  STATE.actionVid = $('#actionVid');
  STATE.worldHomeBtn = $('#worldHomeBtn');

  STATE.idleVid.src = STATE.scene.idle;
  STATE.actionVid.addEventListener('ended', handleActionEnded);
  STATE.worldHomeBtn.addEventListener('click', onWorldHomeClick);

  await waitReady(STATE.idleVid);
  STATE.idleVid.play().catch(() => {});

  warmCaches();

  document.addEventListener('click', () => {
    STATE.idleVid.play().catch(() => {});
  }, { once: true });

  scheduleNextAction();
  updateWorldHomeButton();

  if (document.body.classList.contains('debug')) buildDevPanel();
}

// ─────────────────────────────────────────────────
//  World / Home 按钮
// ─────────────────────────────────────────────────

function onWorldHomeClick() {
  if (STATE.inAction) return;
  const homeId = STATE.config.homeSceneId || 'hague';

  if (STATE.currentSceneId === homeId) {
    // 在 home，点击 → 随机切到一个非 home 城市
    const others = Object.keys(STATE.config.scenes).filter(id => id !== homeId);
    if (others.length === 0) return;
    const pick = others[Math.floor(Math.random() * others.length)];
    switchCity(pick);
  } else {
    // 不在 home，点击 → 回 home
    switchCity(homeId);
  }
}

function updateWorldHomeButton() {
  if (!STATE.worldHomeBtn) return;
  const homeId = STATE.config.homeSceneId || 'hague';
  const isAtHome = STATE.currentSceneId === homeId;
  // 用 emoji 简化（也可以换成 SVG 图标）
  STATE.worldHomeBtn.dataset.icon = isAtHome ? '🌍' : '🏠';
  STATE.worldHomeBtn.title = isAtHome ? '出门看看…' : '回家';
  // 转场期间禁用
  STATE.worldHomeBtn.classList.toggle('disabled', STATE.inAction);
}

function waitReady(vid) {
  return new Promise(res => {
    if (vid.readyState >= 2) return res();
    vid.addEventListener('canplay', res, { once: true });
    vid.addEventListener('error', res, { once: true });
  });
}

function warmCaches() {
  // 预取所有 idle / action / transition 视频，让浏览器缓存
  const urls = new Set();
  Object.values(STATE.config.scenes).forEach(s => {
    urls.add(s.idle);
    Object.values(s.actions || {}).forEach(a => urls.add(a.video));
  });
  Object.values(STATE.config.transitions || {}).forEach(v => urls.add(v));
  urls.forEach(u => fetch(u, { cache: 'force-cache' }).catch(() => {}));
}

// ─────────────────────────────────────────────────
//  普通动作触发
// ─────────────────────────────────────────────────

async function startAction(forceName = null) {
  if (STATE.inAction) return;

  const actions = STATE.scene.actions || {};
  const actionName = forceName || pickAction(actions);
  const action = actions[actionName];
  if (!action) return;

  STATE.inAction = true;
  STATE.actionType = 'regular';
  STATE.currentAction = actionName;

  STATE.actionVid.src = action.video;
  STATE.actionVid.currentTime = 0;
  await waitReady(STATE.actionVid);

  STATE.actionVid.play().catch(() => {});
  STATE.actionVid.classList.add('show');
  updateDevStatus();
  updateWorldHomeButton();
}

function pickAction(actions) {
  const entries = Object.entries(actions);
  if (entries.length === 0) return null;
  const total = entries.reduce((s, [, a]) => s + (a.weight || 1), 0);
  let r = Math.random() * total;
  for (const [name, a] of entries) {
    r -= (a.weight || 1);
    if (r < 0) return name;
  }
  return entries[0][0];
}

// ─────────────────────────────────────────────────
//  城市切换（transition 视频）
// ─────────────────────────────────────────────────

async function switchCity(targetId) {
  if (STATE.inAction) return;
  if (targetId === STATE.currentSceneId) return;
  if (!STATE.config.scenes[targetId]) {
    console.warn('Unknown scene:', targetId);
    return;
  }

  const fromId = STATE.currentSceneId;
  const key = `${fromId}->${targetId}`;
  const transitionVideo = (STATE.config.transitions || {})[key];

  if (!transitionVideo) {
    console.warn(`No transition video for ${key}, swapping directly`);
    swapIdleSceneNow(targetId);
    return;
  }

  STATE.inAction = true;
  STATE.actionType = 'transition';
  STATE.currentAction = key;
  STATE.pendingTargetSceneId = targetId;

  STATE.actionVid.src = transitionVideo;
  STATE.actionVid.currentTime = 0;
  await waitReady(STATE.actionVid);

  STATE.actionVid.play().catch(() => {});
  STATE.actionVid.classList.add('show');
  updateDevStatus();
  updateWorldHomeButton();
}

function swapIdleSceneNow(targetId) {
  STATE.currentSceneId = targetId;
  STATE.scene = STATE.config.scenes[targetId];
  STATE.idleVid.src = STATE.scene.idle;
  STATE.idleVid.play().catch(() => {});
  updateDevStatus();
  updateWorldHomeButton();
}

// ─────────────────────────────────────────────────
//  公共 ended handler
// ─────────────────────────────────────────────────

function handleActionEnded() {
  if (STATE.actionType === 'transition' && STATE.pendingTargetSceneId) {
    // 转场视频播完，把 idle 换到新城市，actionVid 淡出后就能无缝看到
    swapIdleSceneNow(STATE.pendingTargetSceneId);
    STATE.pendingTargetSceneId = null;
  }

  STATE.actionVid.classList.remove('show');
  setTimeout(() => {
    STATE.actionVid.pause();
    STATE.actionVid.currentTime = 0;
    STATE.inAction = false;
    STATE.actionType = null;
    STATE.currentAction = null;
    scheduleNextAction();
    updateDevStatus();
    updateWorldHomeButton();
  }, 450);
}

// ─────────────────────────────────────────────────
//  随机调度
// ─────────────────────────────────────────────────

function scheduleNextAction() {
  clearTimeout(STATE.timer);
  const sched = STATE.config.actionSchedule;
  const wait = randInt(sched.minIntervalSec, sched.maxIntervalSec) * 1000;
  STATE.nextActionAt = Date.now() + wait;
  STATE.timer = setTimeout(() => startAction(), wait);
  updateDevStatus();
  updateWorldHomeButton();
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ─────────────────────────────────────────────────
//  dev 面板
// ─────────────────────────────────────────────────

function buildDevPanel() {
  const panel = $('#devPanel');
  const sceneIds = Object.keys(STATE.config.scenes);

  panel.innerHTML = `
    <div><strong>城市</strong></div>
    <div id="cityBtns"></div>
    <div style="margin-top:8px"><strong>当前城市动作</strong></div>
    <div id="actionBtns"></div>
    <div style="margin-top:8px"><button id="btnReset">重置定时器</button></div>
    <div class="status" id="devStatus"></div>
    <div style="margin-top:6px;opacity:.5;font-size:10px">?debug=1 进入此模式</div>
  `;

  panel.addEventListener('click', e => {
    const t = e.target;
    if (t.dataset.scene) {
      switchCity(t.dataset.scene);
    } else if (t.dataset.action) {
      clearTimeout(STATE.timer);
      startAction(t.dataset.action);
    } else if (t.id === 'btnReset') {
      scheduleNextAction();
    }
  });

  setInterval(() => {
    renderCityButtons();
    renderActionButtons();
    updateDevStatus();
  }, 500);
}

function renderCityButtons() {
  const wrap = $('#cityBtns');
  if (!wrap) return;
  const sceneIds = Object.keys(STATE.config.scenes);
  wrap.innerHTML = sceneIds.map(id => {
    const cls = id === STATE.currentSceneId ? 'primary' : '';
    return `<button class="${cls}" data-scene="${id}">${id}</button>`;
  }).join('');
}

function renderActionButtons() {
  const wrap = $('#actionBtns');
  if (!wrap) return;
  const actions = Object.keys(STATE.scene.actions || {});
  wrap.innerHTML = actions.map(n =>
    `<button data-action="${n}">${n}</button>`
  ).join('') || '<span style="opacity:.5">— 无动作 —</span>';
}

function updateDevStatus() {
  const el = $('#devStatus');
  if (!el) return;
  const remainSec = Math.max(0, Math.round((STATE.nextActionAt - Date.now()) / 1000));
  const mm = String(Math.floor(remainSec / 60)).padStart(2, '0');
  const ss = String(remainSec % 60).padStart(2, '0');
  let stateStr = 'idle 循环中';
  if (STATE.inAction) {
    stateStr = STATE.actionType === 'transition'
      ? `🌐 转场: ${STATE.currentAction}`
      : `▶️ 动作: ${STATE.currentAction}`;
  }
  el.innerHTML = `
    <div class="row"><span>当前城市</span><span>${STATE.currentSceneId}</span></div>
    <div class="row"><span>状态</span><span>${stateStr}</span></div>
    <div class="row"><span>下次触发</span><span>${STATE.inAction ? '—' : `${mm}:${ss}`}</span></div>
  `;
}

init();
