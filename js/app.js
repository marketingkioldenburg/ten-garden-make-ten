(function () {
  const M = window.TenGardenModel;
  const state = {
    screen: 'start',
    scaffold: 'more',
    buildTargets: [0, 3, 5, 8, 10],
    buildIndex: 0,
    buildCount: 0,
    makeStarts: [0, 3, 5, 7, 10],
    makeIndex: 0,
    makeExtra: 0,
    stories: [
      { op: 'add', a: 2, b: 3, text: '2 bees sit on a flower. 3 more bees land. How many bees now?' },
      { op: 'add', a: 4, b: 4, text: '4 carrots grow. The gardener plants 4 more. How many carrots?' },
      { op: 'sub', a: 9, b: 4, text: '9 apples hang on a branch. 4 are picked. How many are left?' },
      { op: 'sub', a: 7, b: 2, text: '7 seeds are in a pouch. 2 fall out. How many seeds remain?' },
      { op: 'add', a: 1, b: 6, text: '1 watering can is full. 6 cups of water are added to a tub. How many cups in all if the can held 1 cup?' },
      { op: 'sub', a: 10, b: 5, text: '10 peas in a pod. 5 are eaten. How many peas are left?' },
      { op: 'add', a: 6, b: 3, text: 'Final challenge: 6 yellow flowers and 3 red flowers. How many flowers altogether?' },
    ],
    storyIndex: 0,
    storyCount: 0,
    sound: false,
    completed: { build: 0, maketen: 0, stories: 0 },
  };

  const $ = (id) => document.getElementById(id);

  function speak(text) {
    if (!state.sound || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  function save() {
    try {
      localStorage.setItem('ten-garden-v1', JSON.stringify({
        screen: state.screen,
        buildIndex: state.buildIndex,
        makeIndex: state.makeIndex,
        storyIndex: state.storyIndex,
        scaffold: state.scaffold,
        completed: state.completed,
        sound: state.sound,
      }));
    } catch (_) {}
  }

  function load() {
    try {
      const raw = localStorage.getItem('ten-garden-v1');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) return;
      const bounded = (value, max) => Number.isInteger(value) && value >= 0 && value <= max ? value : 0;
      const completed = data.completed && typeof data.completed === 'object' ? data.completed : {};
      Object.assign(state, {
        screen: ['start', 'build', 'maketen', 'stories', 'done'].includes(data.screen) ? data.screen : 'start',
        buildIndex: bounded(data.buildIndex, state.buildTargets.length - 1),
        makeIndex: bounded(data.makeIndex, state.makeStarts.length - 1),
        storyIndex: bounded(data.storyIndex, state.stories.length - 1),
        scaffold: data.scaffold === 'less' ? 'less' : 'more',
        completed: {
          build: bounded(completed.build, state.buildTargets.length),
          maketen: bounded(completed.maketen, state.makeStarts.length),
          stories: bounded(completed.stories, state.stories.length),
        },
        sound: data.sound === true,
      });
      const story = state.stories[state.storyIndex];
      state.storyCount = story.op === 'sub' ? story.a : 0;
    } catch (_) {}
  }

  function showScreen(name) {
    state.screen = name;
    ['start', 'build', 'maketen', 'stories', 'done'].forEach((s) => {
      const el = $('screen-' + s);
      if (!el) return;
      const on = s === name;
      el.hidden = !on;
      el.classList.toggle('active', on);
    });
    const prog = $('progress');
    if (name === 'start') {
      prog.hidden = true;
    } else {
      prog.hidden = false;
      prog.querySelectorAll('.step').forEach((btn) => {
        const go = btn.getAttribute('data-go');
        btn.classList.toggle('current', go === name || (name === 'done' && go === 'done'));
        btn.classList.toggle('done',
          (go === 'build' && state.completed.build >= state.buildTargets.length) ||
          (go === 'maketen' && state.completed.maketen >= state.makeStarts.length) ||
          (go === 'stories' && state.completed.stories >= state.stories.length)
        );
      });
    }
    if (name === 'build') renderBuild();
    if (name === 'maketen') renderMakeTen();
    if (name === 'stories') renderStory();
    if (name === 'done') renderDone();
    save();
  }

  function renderFrame(el, count, fixedCount) {
    el.innerHTML = '';
    const slots = M.slotsFromCount(count, fixedCount || 0);
    slots.forEach((s) => {
      const div = document.createElement('button');
      div.type = 'button';
      div.className = 'slot' + (s.filled ? ' filled' : '') + (s.fixed ? ' fixed' : '');
      div.setAttribute('aria-label', 'Slot ' + (s.index + 1) + (s.filled ? ', seed' : ', empty'));
      if (s.fixed) {
        div.setAttribute('aria-disabled', 'true');
      } else {
        div.addEventListener('click', () => {
          if (el.id === 'build-frame') {
            state.buildCount = s.filled ? M.applyRemove(state.buildCount) : M.applyAdd(state.buildCount, 10);
            renderBuild(false);
          } else if (el.id === 'maketen-frame') {
            const start = state.makeStarts[state.makeIndex];
            if (s.index < start) return;
            if (s.filled) state.makeExtra = M.applyRemove(state.makeExtra);
            else state.makeExtra = M.applyAdd(state.makeExtra, 10 - start);
            renderMakeTen(false);
          } else if (el.id === 'story-frame') {
            const story = state.stories[state.storyIndex];
            if (story.op === 'add') {
              if (s.filled) state.storyCount = M.applyRemove(state.storyCount);
              else state.storyCount = M.applyAdd(state.storyCount, 10);
            } else {
              // subtraction: start filled with a, remove down toward answer
              if (s.index >= story.a) return;
              const current = state.storyCount;
              if (s.filled && s.index === current - 1) state.storyCount = M.applyRemove(current);
              else if (!s.filled && s.index === current) state.storyCount = M.applyAdd(current, story.a);
              // simplify: just use add/remove buttons primarily; slot toggles remaining count
            }
            renderStory(false);
          }
        });
      }
      el.appendChild(div);
    });
  }

  function renderBuild(clearFeedback) {
    const target = state.buildTargets[state.buildIndex];
    $('build-target').textContent = String(target);
    $('build-prompt').textContent = state.scaffold === 'more'
      ? 'Put seeds so the frame shows ' + target + '. Count the empty spaces if you need help.'
      : 'Show ' + target + ' on the ten-frame.';
    renderFrame($('build-frame'), state.buildCount, 0);
    $('build-count').textContent = 'Seeds: ' + state.buildCount;
    if (clearFeedback !== false) $('build-feedback').textContent = '';
    $('build-next').hidden = true;
  }

  function renderMakeTen(clearFeedback) {
    const start = state.makeStarts[state.makeIndex];
    const need = M.makeTenComplement(start);
    $('maketen-eq').textContent = start + ' + ? = 10';
    $('maketen-prompt').textContent = state.scaffold === 'more'
      ? 'There are already ' + start + ' seeds. Add seeds until there are ten. You need ' + need + ' more if you count empty spaces.'
      : 'Finish the ten-frame. Starting number: ' + start + '.';
    renderFrame($('maketen-frame'), start + state.makeExtra, start);
    $('maketen-count').textContent = 'Added: ' + state.makeExtra + ' · Total: ' + (start + state.makeExtra);
    if (clearFeedback !== false) $('maketen-feedback').textContent = '';
    $('maketen-next').hidden = true;
  }

  function renderStory(clearFeedback) {
    const story = state.stories[state.storyIndex];
    $('story-text').textContent = story.text;
    const answer = M.storyResult(story.op, story.a, story.b);
    if (story.op === 'add') {
      $('story-eq').textContent = story.a + ' + ' + story.b + ' = ?';
      // show learner-built total
      renderFrame($('story-frame'), state.storyCount, 0);
    } else {
      $('story-eq').textContent = story.a + ' − ' + story.b + ' = ?';
      renderFrame($('story-frame'), state.storyCount, 0);
    }
    void answer;
    if (clearFeedback !== false) $('story-feedback').textContent = '';
    $('story-next').hidden = true;
  }

  function renderDone() {
    $('done-summary').innerHTML =
      '<li>Build quantities completed: ' + state.completed.build + ' / ' + state.buildTargets.length + '</li>' +
      '<li>Make-ten bonds completed: ' + state.completed.maketen + ' / ' + state.makeStarts.length + '</li>' +
      '<li>Stories completed: ' + state.completed.stories + ' / ' + state.stories.length + '</li>';
  }

  function setFeedback(id, ok, msg) {
    const el = $(id);
    el.textContent = msg;
    el.className = 'feedback ' + (ok ? 'ok' : 'bad');
    speak(msg);
  }

  $('btn-start').addEventListener('click', () => {
    state.buildIndex = 0; state.buildCount = 0;
    showScreen('build');
    speak('Build a quantity');
  });
  $('btn-replay').addEventListener('click', () => {
    state.buildIndex = 0; state.makeIndex = 0; state.storyIndex = 0;
    state.buildCount = 0; state.makeExtra = 0; state.storyCount = 0;
    state.completed = { build: 0, maketen: 0, stories: 0 };
    showScreen('build');
  });
  $('btn-reset-all').addEventListener('click', () => {
    try { localStorage.removeItem('ten-garden-v1'); } catch (_) {}
    location.reload();
  });
  $('btn-mute').addEventListener('click', () => {
    state.sound = !state.sound;
    $('btn-mute').textContent = state.sound ? 'Sound on' : 'Sound off';
    $('btn-mute').setAttribute('aria-pressed', String(state.sound));
    save();
  });

  document.querySelectorAll('input[name="scaffold"]').forEach((inp) => {
    inp.addEventListener('change', () => {
      if (inp.checked) {
        state.scaffold = inp.value;
        if (state.screen === 'build') renderBuild();
        if (state.screen === 'maketen') renderMakeTen();
        save();
      }
    });
  });

  $('progress').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-go]');
    if (!btn) return;
    showScreen(btn.getAttribute('data-go'));
  });

  $('build-add').addEventListener('click', () => { state.buildCount = M.applyAdd(state.buildCount, 10); renderBuild(false); });
  $('build-remove').addEventListener('click', () => { state.buildCount = M.applyRemove(state.buildCount); renderBuild(false); });
  $('build-reset').addEventListener('click', () => { state.buildCount = 0; renderBuild(); });
  $('build-hint').addEventListener('click', () => {
    const t = state.buildTargets[state.buildIndex];
    setFeedback('build-feedback', true, state.scaffold === 'more'
      ? 'Count empty spaces. You want ' + t + ' filled. Tip: fill the top row first (5), then the bottom.'
      : 'Aim for ' + t + ' seeds.');
  });
  $('build-check').addEventListener('click', () => {
    const t = state.buildTargets[state.buildIndex];
    if (M.isExact(state.buildCount, t)) {
      setFeedback('build-feedback', true, 'Yes! ' + t + ' seeds.');
      state.completed.build = Math.max(state.completed.build, state.buildIndex + 1);
      if (state.buildIndex < state.buildTargets.length - 1) {
        $('build-next').hidden = false;
      } else {
        setFeedback('build-feedback', true, 'All build challenges done. Continue to Make ten.');
        setTimeout(() => { state.makeIndex = 0; state.makeExtra = 0; showScreen('maketen'); }, 700);
      }
      save();
    } else {
      const diff = t - state.buildCount;
      setFeedback('build-feedback', false, diff > 0
        ? 'Not yet. You need ' + diff + ' more seed' + (diff === 1 ? '' : 's') + '.'
        : 'Too many. Remove ' + (-diff) + '.');
    }
  });
  $('build-next').addEventListener('click', () => {
    state.buildIndex += 1;
    state.buildCount = 0;
    renderBuild();
  });

  $('maketen-add').addEventListener('click', () => {
    const start = state.makeStarts[state.makeIndex];
    state.makeExtra = M.applyAdd(state.makeExtra, 10 - start);
    renderMakeTen(false);
  });
  $('maketen-remove').addEventListener('click', () => {
    state.makeExtra = M.applyRemove(state.makeExtra);
    renderMakeTen(false);
  });
  $('maketen-reset').addEventListener('click', () => { state.makeExtra = 0; renderMakeTen(); });
  $('maketen-hint').addEventListener('click', () => {
    const start = state.makeStarts[state.makeIndex];
    const need = M.makeTenComplement(start);
    setFeedback('maketen-feedback', true, 'Count empty slots. ' + start + ' + ' + need + ' = 10.');
  });
  $('maketen-check').addEventListener('click', () => {
    const start = state.makeStarts[state.makeIndex];
    const need = M.makeTenComplement(start);
    if (M.isExact(state.makeExtra, need)) {
      setFeedback('maketen-feedback', true, 'Perfect: ' + start + ' + ' + need + ' = 10.');
      state.completed.maketen = Math.max(state.completed.maketen, state.makeIndex + 1);
      if (state.makeIndex < state.makeStarts.length - 1) $('maketen-next').hidden = false;
      else {
        setFeedback('maketen-feedback', true, 'All make-ten bonds done. Continue to Stories.');
        setTimeout(() => {
          state.storyIndex = 0;
          const s0 = state.stories[0];
          state.storyCount = s0.op === 'sub' ? s0.a : 0;
          showScreen('stories');
        }, 700);
      }
      save();
    } else {
      setFeedback('maketen-feedback', false, 'Not ten yet. Total is ' + (start + state.makeExtra) + '.');
    }
  });
  $('maketen-next').addEventListener('click', () => {
    state.makeIndex += 1;
    state.makeExtra = 0;
    renderMakeTen();
  });

  $('story-add').addEventListener('click', () => {
    const story = state.stories[state.storyIndex];
    const max = story.op === 'sub' ? story.a : 10;
    state.storyCount = M.applyAdd(state.storyCount, max);
    renderStory(false);
  });
  $('story-remove').addEventListener('click', () => {
    state.storyCount = M.applyRemove(state.storyCount);
    renderStory(false);
  });
  $('story-reset').addEventListener('click', () => {
    const story = state.stories[state.storyIndex];
    state.storyCount = story.op === 'sub' ? story.a : 0;
    renderStory();
  });
  $('story-hint').addEventListener('click', () => {
    const story = state.stories[state.storyIndex];
    if (story.op === 'add') {
      setFeedback('story-feedback', true, 'Start with ' + story.a + ', then count on ' + story.b + ' more.');
    } else {
      setFeedback('story-feedback', true, 'Start with ' + story.a + ', then take away ' + story.b + '. Count what remains.');
    }
  });
  $('story-check').addEventListener('click', () => {
    const story = state.stories[state.storyIndex];
    const answer = M.storyResult(story.op, story.a, story.b);
    if (M.isExact(state.storyCount, answer)) {
      setFeedback('story-feedback', true, 'Yes: ' + answer + '.');
      state.completed.stories = Math.max(state.completed.stories, state.storyIndex + 1);
      if (state.storyIndex < state.stories.length - 1) $('story-next').hidden = false;
      else showScreen('done');
      save();
    } else {
      setFeedback('story-feedback', false, 'Not yet. Use the counters and try again.');
    }
  });
  $('story-next').addEventListener('click', () => {
    state.storyIndex += 1;
    const story = state.stories[state.storyIndex];
    state.storyCount = story.op === 'sub' ? story.a : 0;
    renderStory();
  });

  load();
  $('btn-mute').textContent = state.sound ? 'Sound on' : 'Sound off';
  $('btn-mute').setAttribute('aria-pressed', String(state.sound));
  document.querySelectorAll('input[name="scaffold"]').forEach((inp) => {
    inp.checked = inp.value === state.scaffold;
  });
  if (state.screen && state.screen !== 'start') showScreen(state.screen);
  else showScreen('start');
})();
