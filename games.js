(() => {
  const dialog = document.getElementById('games-dialog');
  const board = document.getElementById('game-board');
  const actions = document.getElementById('game-actions');
  const message = document.getElementById('game-message');
  const tabs = [...document.querySelectorAll('[data-game]')];
  const definitions = {
    trail: {title:'初雪寻迹', chapter:'01 / THE FIRST SNOW', stage:0, instruction:'按顺序点击雪地里的脚印，沿着小路找到村民。开启声音，可以听见踩雪的声音。'},
    flakes: {title:'接住雪花', chapter:'02 / SNOWFALL', stage:1, instruction:'移动鼠标碰到雪花，或点击、触碰雪花，收集五种不同的雪花。'},
    snowman: {title:'堆雪人', chapter:'02 / SNOWFALL', stage:1, instruction:'滚出三个雪球，再选一条围巾、添上树枝，给村口堆一个雪人。'},
    lights: {title:'雪夜点灯', chapter:'02 / SNOWFALL', stage:1, instruction:'点击小屋的四扇窗户，为雪夜里的村庄点亮灯火。'},
    thaw: {title:'雪融寻春', chapter:'03 / THE THAW', stage:2, instruction:'点击雪堆，拨开还未融化的雪，找一找春天留下的礼物。'}
  };
  const initialState = {
    trail: () => ({steps:0}),
    flakes: () => ({caught:[]}),
    snowman: () => ({balls:0, scarf:'', arms:false}),
    lights: () => ({lit:[]}),
    thaw: () => ({found:[]})
  };
  const state = Object.fromEntries(Object.entries(initialState).map(([key,make]) => [key,make()]));
  const snowflakes = ['❄','❅','❆','✳','✻'];
  const spring = ['🌱','✿','💧','🌼'];
  const springNames = ['小草','野花','溪水','迎春花'];
  let game = 'trail';

  function selectGame(name) {
    game = name;
    const info = definitions[name];
    tabs.forEach(tab => tab.setAttribute('aria-pressed',String(tab.dataset.game === name)));
    document.getElementById('game-title').textContent = info.title;
    document.getElementById('game-chapter').textContent = info.chapter;
    document.getElementById('game-instruction').textContent = info.instruction;
    document.dispatchEvent(new CustomEvent('snow-game-stage',{detail:info.stage}));
    render();
  }
  function render() {
    const s = state[game];
    board.className = 'game-board';
    actions.innerHTML = '';
    if (game === 'trail') {
      const positions = [[13,67],[37,48],[61,64]];
      board.innerHTML = `<div class="trail-home" aria-hidden="true">⌂ <span>村民</span></div><div class="trail-walker" style="left:${[4,20,44,68][s.steps]}%" aria-hidden="true">🚶</div>` + positions.map(([x,y],i) =>
        `<button class="track ${i<s.steps?'done':''}" style="left:${x}%;top:${y}%" data-track="${i}" aria-label="脚印 ${i+1}${i<s.steps?'，已走过':''}" ${i!==s.steps?'disabled':''}>${i<s.steps?'✓':'👣'}</button>`
      ).join('');
      const stories = [
        '跟着脚印出发，去雪里的山村看看。',
        '脚下咯吱一响，雪地里留下了第一串脚印。',
        '炊烟从屋顶升起，前面传来了扫雪的声音。',
        '找到村民了！她说：“雪一下，回家的路就更亮了。”'
      ];
      message.textContent = stories[s.steps];
    } else if (game === 'flakes') {
      const positions = [[10,22],[29,46],[47,18],[66,44],[83,20]];
      board.innerHTML = positions.map(([x,y],i) => s.caught.includes(i) ? '' :
        `<button class="catch-flake" style="left:${x}%;top:${y}%;animation-delay:-${i*.45}s" data-flake="${i}" aria-label="收集第 ${i+1} 种雪花">${snowflakes[i]}</button>`
      ).join('') + `<div class="flake-album" aria-label="已收集 ${s.caught.length} 种雪花">${s.caught.map(i=>snowflakes[i]).join(' ')}</div>`;
      message.textContent = s.caught.length === 5 ? '五种雪花都收集到了，组成了属于你的冬日图鉴。' : `已经收集 ${s.caught.length} / 5 种雪花。`;
    } else if (game === 'snowman') {
      board.innerHTML = `<div class="snowman" aria-label="已滚出 ${s.balls} 个雪球">
        ${s.balls>=1?'<div class="snowball base"></div>':''}
        ${s.balls>=2?'<div class="snowball middle"></div>':''}
        ${s.balls>=3?'<div class="snowball head"></div><div class="snowface">••</div>':''}
        ${s.arms?'<div class="snow-arms"></div>':''}
        ${s.scarf?`<div class="scarf ${s.scarf}"></div>`:''}</div>
        <div class="snow-note">${s.balls===0?'从一团小雪开始':`雪球 ${s.balls} / 3`}</div>`;
      actions.innerHTML = `<button data-action="roll" ${s.balls===3?'disabled':''}>滚雪球 ${s.balls}/3</button>
        <button data-action="red" aria-pressed="${s.scarf==='red'}" ${s.balls<3?'disabled':''}>红围巾</button>
        <button data-action="blue" aria-pressed="${s.scarf==='blue'}" ${s.balls<3?'disabled':''}>蓝围巾</button>
        <button data-action="arms" aria-pressed="${s.arms}" ${s.balls<3||s.arms?'disabled':''}>添上树枝</button>`;
      message.textContent = s.balls===3 && s.scarf && s.arms ? '雪人堆好了！它会陪村庄一起度过这个冬天。' : s.balls<3 ? '慢慢滚，让雪球一点一点长大。' : '给雪人选一条围巾，再添上树枝。';
      document.dispatchEvent(new CustomEvent('snow-game-snowman',{detail:s.balls===3 && s.scarf && s.arms ? {scarf:s.scarf} : null}));
    } else if (game === 'lights') {
      board.classList.add('night-board');
      board.innerHTML = `<div class="game-house">${[0,1,2,3].map(i =>
        `<button class="window ${s.lit.includes(i)?'lit':''}" style="left:${9+i*22}%" data-window="${i}" aria-label="第 ${i+1} 扇窗户${s.lit.includes(i)?'，已点亮':'，点亮'}" ${s.lit.includes(i)?'disabled':''}></button>`
      ).join('')}</div>`;
      message.textContent = s.lit.length===4 ? '四扇窗都亮了，雪夜里的家也温暖起来。' : `已经点亮 ${s.lit.length} / 4 扇窗。`;
    } else {
      board.classList.add('thaw-board');
      const positions = [[12,64],[32,74],[55,60],[76,72]];
      board.innerHTML = positions.map(([x,y],i) =>
        `<button class="snow-patch ${s.found.includes(i)?'revealed':''}" style="left:${x}%;top:${y}%" data-patch="${i}" aria-label="${s.found.includes(i)?`发现${springNames[i]}`:`拨开第 ${i+1} 处雪堆`}" ${s.found.includes(i)?'disabled':''}>${s.found.includes(i)?spring[i]:'❄'}</button>`
      ).join('');
      message.textContent = s.found.length===4 ? '雪下藏着小草、野花和溪水，春天已经悄悄来了。' : `已经发现 ${s.found.length} / 4 份春天的礼物。`;
    }
  }
  function interact(target) {
    const s = state[game];
    const restoreFocus = document.activeElement === target;
    const action = target.dataset.action;
    if (target.matches('[data-track]')) {
      if (Number(target.dataset.track) !== s.steps) return;
      s.steps++;
      document.dispatchEvent(new Event('snow-game-step'));
    } else if (target.matches('[data-flake]')) {
      const index = Number(target.dataset.flake);
      if (s.caught.includes(index)) return;
      s.caught.push(index);
    } else if (target.matches('[data-action]')) {
      if (action === 'roll' && s.balls < 3) s.balls++;
      if ((action === 'red' || action === 'blue') && s.balls === 3) s.scarf = action;
      if (action === 'arms' && s.balls === 3) s.arms = true;
    } else if (target.matches('[data-window]')) {
      const index = Number(target.dataset.window);
      if (s.lit.includes(index)) return;
      s.lit.push(index);
    } else if (target.matches('[data-patch]')) {
      const index = Number(target.dataset.patch);
      if (s.found.includes(index)) return;
      s.found.push(index);
      document.dispatchEvent(new CustomEvent('snow-game-spring',{detail:index}));
    } else return;
    render();
    if (restoreFocus) {
      const selectedAction = action && actions.querySelector(`[data-action="${action}"]:not(:disabled)`);
      const next = selectedAction || board.querySelector('button:not(:disabled)') || actions.querySelector('button:not(:disabled)');
      (next || document.getElementById('reset-game')).focus();
    }
  }
  document.getElementById('open-games').addEventListener('click', () => {
    selectGame(game);
    dialog.showModal();
  });
  document.getElementById('close-games').addEventListener('click', () => dialog.close());
  const soundButton = document.getElementById('sound');
  const gameSound = document.getElementById('game-sound');
  gameSound.addEventListener('click', () => soundButton.click());
  new MutationObserver(() => {
    gameSound.textContent = soundButton.textContent;
    gameSound.setAttribute('aria-pressed',soundButton.getAttribute('aria-pressed'));
  }).observe(soundButton,{attributes:true,childList:true,subtree:true});
  document.getElementById('reset-game').addEventListener('click', () => {
    state[game] = initialState[game]();
    render();
  });
  tabs.forEach(tab => tab.addEventListener('click', () => selectGame(tab.dataset.game)));
  board.addEventListener('click', event => interact(event.target.closest('button') || board));
  board.addEventListener('pointerover', event => {
    const flake = event.target.closest('[data-flake]');
    if (event.pointerType === 'mouse' && flake) interact(flake);
  });
  actions.addEventListener('click', event => interact(event.target.closest('button') || actions));
})();
