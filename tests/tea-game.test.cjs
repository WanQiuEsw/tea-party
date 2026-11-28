const assert = require('node:assert/strict');
const { test } = require('node:test');
const { recipes, maxAttempts, dailyRecipe, matches, won, finished, remainingRecipes, readAttempts } = require('../tea-game.js');

test('daily dates cover every recipe per cycle and adjacent days differ', () => {
  assert.equal(recipes.length, 64);
  const dayMs = 86400000;
  const start = Date.UTC(2026, 0, 1);
  const day = ordinal => new Date(start + ordinal * dayMs).toISOString().slice(0, 10);
  const cycleStart = (recipes.length - (start / dayMs) % recipes.length) % recipes.length;
  let previous;
  for (let index = 0; index < 365; index++) {
    const recipe = dailyRecipe(day(index));
    assert.ok(recipes.includes(recipe));
    assert.equal(dailyRecipe(day(index)), recipe);
    assert.notEqual(recipe, previous);
    previous = recipe;
  }
  assert.equal(new Set(recipes.map((_, index) => dailyRecipe(day(cycleStart + index)))).size, recipes.length);
});

test('feedback supports solving every recipe within the trial limit', () => {
  for (const answer of recipes) {
    const attempts = [];
    let candidates = recipes;
    while (!finished(attempts, answer)) {
      const guesses = candidates.length === 1 ? candidates : recipes.filter(guess => !attempts.includes(guess));
      const next = guesses.map(guess => {
        const groups = [0, 0, 0, 0];
        for (const candidate of candidates) groups[matches(guess, candidate)]++;
        return { guess, largestGroup: Math.max(...groups) };
      }).sort((a, b) => a.largestGroup - b.largestGroup)[0].guess;
      attempts.push(next);
      candidates = remainingRecipes(attempts, answer);
      assert.ok(candidates.includes(answer));
    }
    assert.ok(won(attempts, answer));
    assert.deepEqual(candidates, [answer]);
  }
});

test('loss, wins and unfinished attempts survive storage round trips', () => {
  const answer = [0, 0, 0];
  const partial = recipes.slice(1, 3);
  const failed = recipes.slice(1, maxAttempts + 1);
  const solved = [...partial, answer];
  for (const attempts of [partial, failed, solved]) {
    assert.deepEqual(readAttempts(JSON.stringify(attempts), answer), attempts);
  }
  assert.equal(finished(partial, answer), false);
  assert.equal(finished(failed, answer), true);
  assert.equal(won(failed, answer), false);
  assert.equal(finished(solved, answer), true);
  assert.equal(won(solved, answer), true);
  for (const invalid of ['bad JSON', '{}', '[[1,2,4]]', '[[1,2]]', '[[0,0,1],[0,0,1]]', JSON.stringify([answer, ...partial]), JSON.stringify(recipes.slice(1, maxAttempts + 2))]) {
    assert.deepEqual(readAttempts(invalid, answer), []);
  }
});
