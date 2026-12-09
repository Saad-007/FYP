// src/utils/taskVariants.js
// Builds easy / medium / hard versions from the existing zoneData tasks.
// zoneData.js is never modified; a new object is returned.
//
// easy   : fewer items, hint shown automatically
// medium : the task exactly as written
// hard   : all items (+ optional task.hardExtra), no hint, bonus time target

// Soft target only: being slower lowers the score a little, it never fails the child.
const HARD_SECONDS = { sort: 45, find: 20, select: 25, match: 30, condition: 30, order: 30 };

// Which array holds the choices for each task type.
const LIST_KEY = { sort: 'items', find: 'grid', select: 'items', match: 'pairs', condition: 'rules' };

/** Keep the first `limit` entries that pass `test`, plus all that don't. Order is preserved. */
function limitWhere(list, test, limit) {
  let kept = 0;
  return list.filter((x) => !test(x) || kept++ < limit);
}

function makeEasy(task) {
  switch (task.type) {
    case 'sort': {
      // 2 bins: 2 items each. 3 bins: 1 item each.
      const perBin = task.bins.length > 2 ? 1 : 2;
      const seen = {};
      const items = task.items.filter((i) => {
        seen[i.type] = (seen[i.type] || 0) + 1;
        return seen[i.type] <= perBin;
      });
      return { ...task, items };
    }
    case 'find':
      return { ...task, grid: limitWhere(task.grid, (c) => !c.isTarget, 2) };
    case 'select':
      return { ...task, items: limitWhere(task.items, (o) => !task.correctIds.includes(o.id), 2) };
    case 'match':
      return { ...task, pairs: task.pairs.slice(0, Math.max(2, task.pairs.length - 1)) };
    case 'condition':
      return { ...task, rules: task.rules.slice(0, Math.max(2, task.rules.length - 1)) };
    case 'order': {
      // Drop the last step; the remaining order is still correct.
      const targetOrder = task.targetOrder.slice(0, Math.max(3, task.targetOrder.length - 1));
      return { ...task, targetOrder, blocks: task.blocks.filter((b) => targetOrder.includes(b.id)) };
    }
    case 'draw':
      return { ...task, targetDrawings: task.targetDrawings.slice(0, 1) };
    default:
      return task;
  }
}

function makeHard(task) {
  const key = LIST_KEY[task.type];
  const list = key && task.hardExtra ? { [key]: [...task[key], ...task.hardExtra] } : {};
  return { ...task, ...list, targetSeconds: HARD_SECONDS[task.type] };
}

export function buildTaskVariant(task, tier = 'medium') {
  const base = tier === 'easy' ? makeEasy(task) : tier === 'hard' ? makeHard(task) : task;
  return { ...base, tier, showHints: tier === 'easy', hideHint: tier === 'hard' };
}
