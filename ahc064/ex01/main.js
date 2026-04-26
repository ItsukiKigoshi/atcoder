import * as fs from "fs";

const input = fs.readFileSync(0, "utf8").split(/\s+/);
let idx = 0;
const R = parseInt(input[idx++]);
const departure = Array.from({ length: R }, () => []);
for (let i = 0; i < R; i++) {
  for (let j = 0; j < 10; j++) departure[i].push(parseInt(input[idx++]));
}

const waiting = Array.from({ length: R }, () => []);
const history = [];

const MAX_DEP = 15;
const MAX_WAIT = 20;

function findCar(id) {
  for (let i = 0; i < R; i++) {
    const p = departure[i].indexOf(id);
    if (p !== -1) return { type: 'dep', line: i, pos: p };
  }
  for (let j = 0; j < R; j++) {
    const p = waiting[j].indexOf(id);
    if (p !== -1) return { type: 'wait', line: j, pos: p };
  }
  return null;
}

/**
 * 複数の移動候補から、交差制約 (i1 < i2 => j1 < j2) を満たす
 * 最大の組み合わせを選択して実行する
 */
function addParallelTurn(candidates) {
  if (candidates.length === 0) return false;

  // iの昇順、次にjの昇順でソート
  candidates.sort((a, b) => a.i - b.i || a.j - b.j);

  const selected = [];
  let lastJ = -1;
  const usedI = new Set();
  const usedJ = new Set();

  for (const m of candidates) {
    // 交差制約チェック: iが増える時jも増えなければならない
    // 同じ線(i or j)は1ターンに1回
    if (m.j > lastJ && !usedI.has(m.i) && !usedJ.has(m.j)) {
      selected.push(m);
      lastJ = m.j;
      usedI.add(m.i);
      usedJ.add(m.j);
    }
  }

  if (selected.length > 0) {
    // 実際の配列操作
    for (const m of selected) {
      if (m.type === 0) {
        const count = Math.min(m.k, departure[m.i].length);
        const cars = departure[m.i].splice(departure[m.i].length - count);
        waiting[m.j].unshift(...cars);
      } else {
        const count = Math.min(m.k, waiting[m.j].length);
        const cars = waiting[m.j].splice(0, count);
        departure[m.i].push(...cars);
      }
    }
    history.push(selected);
    return true;
  }
  return false;
}

// 1. 初期退避 (10両ずつ)
for (let step = 0; step < 10; step++) {
  const turn = [];
  for (let i = 0; i < R; i++) {
    if (departure[i].length > 0) {
      turn.push({ type: 0, i: i, j: i, k: 1 });
    }
  }
  addParallelTurn(turn);
}

// 2. ID 0から順に並べる
for (let targetID = 0; targetID < R * 10; targetID++) {
  const targetDepLine = Math.floor(targetID / 10);
  
  while (true) {
    const loc = findCar(targetID);
    
    // 正しい位置に配置済みかチェック
    if (loc.type === 'dep' && loc.line === targetDepLine) {
      if (departure[loc.line].indexOf(targetID) === targetID % 10) {
        break; 
      }
    }

    const currentTurnCandidates = [];

    // 候補1: 他の待避線の先頭で、今すぐ戻せる車をすべてリストアップ
    for (let j = 0; j < R; j++) {
      if (waiting[j].length > 0) {
        const topCar = waiting[j][0];
        const tLine = Math.floor(topCar / 10);
        const ePos = topCar % 10;
        if (departure[tLine].length === ePos && departure[tLine].length < MAX_DEP) {
          currentTurnCandidates.push({ type: 1, i: tLine, j: j, k: 1 });
        }
      }
    }

    // 候補2: ターゲット車両自体の移動
    if (loc.type === 'wait') {
      if (loc.pos === 0) {
        // 先頭なら目的地へ戻す候補に追加
        if (departure[targetDepLine].length < MAX_DEP) {
          // すでに候補1で追加されている可能性があるので重複チェック
          if (!currentTurnCandidates.some(c => c.type === 1 && c.j === loc.line)) {
            currentTurnCandidates.push({ type: 1, i: targetDepLine, j: loc.line, k: 1 });
          }
        }
      }
    }

    // 並列実行を試みる
    if (currentTurnCandidates.length > 0) {
      const moved = addParallelTurn(currentTurnCandidates);
      if (moved) {
        // ターゲットを移動できたか、あるいは状況が変わったので再度チェック
        continue;
      }
    }

    // --- 並列挿入ができなかった（またはターゲットが奥にある）場合の個別処理 ---

    if (loc.type === 'wait' && loc.pos > 0) {
      // 邪魔な車をどかす (1台ずつ確実に)
      const currentWaitLine = loc.line;
      let tempDepLine = -1;
      for (let i = 0; i < R; i++) {
        if (i !== targetDepLine && departure[i].length < MAX_DEP) {
          tempDepLine = i;
          break;
        }
      }
      
      if (tempDepLine !== -1) {
        addParallelTurn([{ type: 1, i: tempDepLine, j: currentWaitLine, k: 1 }]);
        // どかした車をすぐ別の待避線へ戻す
        for (let nextJ = 0; nextJ < R; nextJ++) {
          if (nextJ !== currentWaitLine && waiting[nextJ].length < MAX_WAIT) {
            addParallelTurn([{ type: 0, i: tempDepLine, j: nextJ, k: 1 }]);
            break;
          }
        }
      }
    } else if (loc.type === 'dep' && (loc.line !== targetDepLine || departure[loc.line].indexOf(targetID) !== targetID % 10)) {
      // 出発線に一時退避しているターゲットを待避線に戻す
      for (let nextJ = 0; nextJ < R; nextJ++) {
        if (waiting[nextJ].length < MAX_WAIT) {
          addParallelTurn([{ type: 0, i: loc.line, j: nextJ, k: 1 }]);
          break;
        }
      }
    } else if (loc.type === 'wait' && loc.pos === 0 && departure[targetDepLine].length >= MAX_DEP) {
      // 目的地が満杯の場合の処理
      for (let nextJ = 0; nextJ < R; nextJ++) {
        if (waiting[nextJ].length < MAX_WAIT) {
          addParallelTurn([{ type: 0, i: targetDepLine, j: nextJ, k: 1 }]);
          break;
        }
      }
    } else {
      // 何もできない場合は無限ループ回避
      break;
    }
    
    if (history.length > 3995) break;
  }
  if (history.length > 3995) break;
}

// 出力
process.stdout.write(history.length + "\n");
for (const turn of history) {
  process.stdout.write(turn.length + "\n");
  for (const m of turn) {
    process.stdout.write(`${m.type} ${m.i} ${m.j} ${m.k}\n`);
  }
}