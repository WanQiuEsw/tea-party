(function () {
  const { dayKey } = typeof module === 'undefined' ? globalThis.GameRules : require('./game-rules.js');
  const ingredients = [
    ['茉莉绿茶', '红茶', '乌龙茶', '抹茶'],
    ['鲜牛乳', '燕麦奶', '椰乳', '奶盖'],
    ['珍珠', '椰果', '布丁', '仙草'],
  ];
  const recipes = ingredients[0].flatMap((_, a) =>
    ingredients[1].flatMap((_, b) => ingredients[2].map((_, c) => [a, b, c])));
  const maxAttempts = 7;
  const matches = (guess, answer) => guess.filter((value, slot) => value === answer[slot]).length;
  const won = (attempts, answer) => Boolean(attempts.length && matches(attempts.at(-1), answer) === ingredients.length);
  const finished = (attempts, answer) => won(attempts, answer) || attempts.length === maxAttempts;

  const dayMs = 86400000;
  function dailyRecipe(day) {
    const ordinal = Date.parse(day) / dayMs;
    const size = recipes.length;
    const cycle = Math.floor(ordinal / size);
    const offset = (Math.imul(cycle, 23) >>> 0) % size;
    // An odd step visits all 64 recipes. The next cycle starts 23 places ahead.
    const step = 1 + 2 * ((Math.imul(cycle, 11) >>> 0) % (size / 2));
    const stride = step === size - 23 ? step + 2 : step;
    return recipes[(offset + (ordinal - cycle * size) * stride) % size];
  }

  function remainingRecipes(attempts, answer) {
    const scores = attempts.map(guess => matches(guess, answer));
    return recipes.filter(recipe => attempts.every((guess, index) => matches(guess, recipe) === scores[index]));
  }

  function readAttempts(raw, answer) {
    try {
      const attempts = JSON.parse(raw);
      if (!Array.isArray(attempts) || attempts.length > maxAttempts) return [];
      const seen = new Set();
      for (const [index, guess] of attempts.entries()) {
        if (!Array.isArray(guess) || guess.length !== ingredients.length ||
          !guess.every((value, slot) => Number.isInteger(value) && value >= 0 && value < ingredients[slot].length)) return [];
        const key = guess.join();
        if (seen.has(key) || (matches(guess, answer) === ingredients.length && index !== attempts.length - 1)) return [];
        seen.add(key);
      }
      return attempts;
    } catch {
      return [];
    }
  }

  if (typeof module !== 'undefined') {
    module.exports = { recipes, maxAttempts, dailyRecipe, matches, won, finished, remainingRecipes, readAttempts };
    return;
  }

  const get = id => document.getElementById(id);
  const dialog = get('tea-game');
  const form = get('tea-recipe-form');
  const submit = get('tea-game-submit');
  const dailyTab = get('tea-daily');
  const practiceTab = get('tea-practice');
  const log = get('tea-game-log');
  const status = get('tea-game-status');
  const saveWarning = get('tea-game-save-warning');
  const storagePrefix = 'tea-party:recipes:v1:';
  let day = '', practice = false;
  let dailyAttempts = [], practiceAttempts = [], practiceAnswer;

  for (const [slot, names] of ingredients.entries()) {
    const group = form.querySelectorAll('fieldset')[slot];
    names.forEach((name, value) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'ingredient-' + slot;
      input.value = value;
      input.required = true;
      const text = document.createElement('span');
      text.textContent = name;
      label.append(input, text);
      group.append(label);
    });
  }

  function loadDay(date) {
    try {
      return readAttempts(localStorage.getItem(storagePrefix + date), dailyRecipe(date));
    } catch {
      saveWarning.hidden = false;
      return [];
    }
  }

  function syncDay() {
    const today = dayKey();
    const changed = today !== day;
    if (changed) dailyAttempts = [];
    day = today;
    const saved = loadDay(day);
    const updated = saved.length > dailyAttempts.length;
    if (updated) dailyAttempts = saved;
    if (changed && !practice) form.reset();
    return changed || updated;
  }

  function newPractice() {
    const pool = recipes.filter(recipe => recipe !== practiceAnswer && recipe !== dailyRecipe(day));
    practiceAnswer = pool[Math.floor(Math.random() * pool.length)];
    practiceAttempts = [];
    form.reset();
  }

  function dailyStreak() {
    let count = 0;
    let date = day;
    let attempts = dailyAttempts;
    while (true) {
      if (won(attempts, dailyRecipe(date))) count++;
      else if (date !== day || attempts.length === maxAttempts) return count;
      date = new Date(Date.parse(date) - dayMs).toISOString().slice(0, 10);
      attempts = loadDay(date);
    }
  }

  const describe = recipe => recipe.map((value, slot) => ingredients[slot][value]).join(' · ');

  function updateSubmit() {
    submit.disabled = form.querySelectorAll('input:checked').length !== ingredients.length;
  }

  function render() {
    const answer = practice ? practiceAnswer : dailyRecipe(day);
    const attempts = practice ? practiceAttempts : dailyAttempts;
    const done = finished(attempts, answer);
    const score = attempts.length ? matches(attempts.at(-1), answer) : null;
    dailyTab.setAttribute('aria-pressed', String(!practice));
    practiceTab.setAttribute('aria-pressed', String(practice));
    get('tea-game-date').textContent = practice ? '自由练习' : day + ' · 北京时间';
    get('tea-game-streak').textContent = practice ? '随时开新一局' : '连续解出 ' + dailyStreak() + ' 天';
    get('tea-game-remaining').textContent = maxAttempts - attempts.length;
    get('tea-game-candidates').textContent = remainingRecipes(attempts, answer).length;
    const outcome = get('tea-game-outcome');
    outcome.hidden = !done;
    const title = get('tea-game-outcome-title');
    title.textContent = won(attempts, answer) ? '配方还原成功！' : '这杯茶的配方揭晓了';
    get('tea-game-answer').textContent = done ? describe(answer) : '';
    get('tea-game-next').textContent = practice ? '再调一杯' : '去练习';
    form.hidden = done;
    updateSubmit();
    status.classList.toggle('sr-only', done);
    status.textContent = done ? title.textContent + ' ' + describe(answer) :
      score === null ? '选好三种配料，试做第一杯。' : '第 ' + attempts.length + ' 杯有 ' + score + ' 种配料正确。';
    get('tea-game-empty').hidden = attempts.length > 0;
    log.replaceChildren(...attempts.map((guess, index) => {
      const item = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = (index + 1) + '. ' + describe(guess);
      const result = document.createElement('strong');
      result.textContent = matches(guess, answer) + ' / ' + ingredients.length + ' 正确';
      item.append(label, result);
      return item;
    }));
  }

  function setMode(nextPractice) {
    if (practice !== nextPractice) form.reset();
    practice = nextPractice;
    syncDay();
    if (practice && !practiceAnswer) newPractice();
    render();
  }

  get('open-tea-game').onclick = () => {
    setMode(false);
    dialog.showModal();
  };
  get('tea-game-close').onclick = () => dialog.close();
  dailyTab.onclick = () => setMode(false);
  practiceTab.onclick = () => setMode(true);
  get('tea-game-next').onclick = () => {
    if (practice) newPractice();
    setMode(true);
    (form.hidden ? get('tea-game-next') : form.querySelector('input')).focus();
  };
  form.onchange = updateSubmit;
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const data = new FormData(form);
    const guess = ingredients.map((_, slot) => Number(data.get('ingredient-' + slot)));
    const activeDay = day;
    const activePractice = practice;
    function submitGuess() {
      if (!dialog.open || activePractice !== practice) return;
      syncDay();
      if (!practice && day !== activeDay) {
        render();
        status.textContent = '新的每日挑战开始了，选好三种配料再试。';
        return;
      }
      const answer = practice ? practiceAnswer : dailyRecipe(day);
      const attempts = practice ? practiceAttempts : dailyAttempts;
      if (finished(attempts, answer)) {
        render();
        return;
      }
      if (attempts.some(previous => matches(previous, guess) === ingredients.length)) {
        render();
        status.textContent = '这杯已经试过了，换一种配料再试。';
        return;
      }
      attempts.push(guess);
      if (!practice) {
        try {
          localStorage.setItem(storagePrefix + day, JSON.stringify(attempts));
          saveWarning.hidden = true;
        } catch {
          saveWarning.hidden = false;
        }
      }
      render();
      if (finished(attempts, answer)) get('tea-game-next').focus();
    }
    if (!activePractice && navigator.locks) await navigator.locks.request(storagePrefix + activeDay, submitGuess);
    else submitGuess();
  };

  function refreshOpenDay() {
    if (dialog.open && syncDay() && !practice) render();
  }
  window.addEventListener('focus', refreshOpenDay);
  document.addEventListener('visibilitychange', refreshOpenDay);
  window.addEventListener('storage', event => {
    if (event.key?.startsWith(storagePrefix)) refreshOpenDay();
  });
})();
