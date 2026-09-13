import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { pathToFileURL } from 'url';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const code = readFileSync(path.join(__dirname, '../js/model.js'), 'utf8');
const sandbox = { console };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);
const M = sandbox.TenGardenModel;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(M.makeTenComplement(0) === 10, '0+10');
assert(M.makeTenComplement(5) === 5, '5+5');
assert(M.makeTenComplement(7) === 3, '7+3');
assert(M.makeTenComplement(10) === 0, '10+0');
assert(M.applyAdd(9, 10) === 10, 'clamp add');
assert(M.applyAdd(10, 10) === 10, 'no overflow');
assert(M.applyRemove(0) === 0, 'no negative');
assert(M.storyResult('add', 7, 3) === 10, 'add story');
assert(M.storyResult('sub', 9, 4) === 5, 'sub story');
assert(M.isExact(5, 5), 'exact');
const slots = M.slotsFromCount(7, 4);
assert(slots.length === 10, '10 slots');
assert(slots.filter(s => s.filled).length === 7, '7 filled');
assert(slots.filter(s => s.fixed).length === 4, '4 fixed');
// no duplicate slot indices
assert(new Set(slots.map(s => s.index)).size === 10, 'unique indices');
console.log('All model tests passed');
