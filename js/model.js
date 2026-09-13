(function (global) {
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function makeTenComplement(start) {
    return 10 - start;
  }

  function applyAdd(count, max) {
    return clamp(count + 1, 0, max);
  }

  function applyRemove(count) {
    return clamp(count - 1, 0, 10);
  }

  function storyResult(op, a, b) {
    if (op === 'add') return a + b;
    if (op === 'sub') return a - b;
    throw new Error('unknown op');
  }

  function isExact(count, target) {
    return count === target;
  }

  function slotsFromCount(count, fixedCount) {
    const slots = [];
    for (let i = 0; i < 10; i++) {
      const filled = i < count;
      const fixed = i < fixedCount;
      slots.push({ index: i, filled: filled, fixed: fixed && filled });
    }
    return slots;
  }

  global.TenGardenModel = {
    clamp,
    makeTenComplement,
    applyAdd,
    applyRemove,
    storyResult,
    isExact,
    slotsFromCount,
  };
})(typeof window !== 'undefined' ? window : globalThis);
