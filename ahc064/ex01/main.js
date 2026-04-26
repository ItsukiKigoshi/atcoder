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

function addTurn(moves) {
  if (moves.length === 0) return;
  // シミュレーション実行
  for (const m of moves) {
    if (m.type === 0) {
      const cars = departure[m.i].splice(departure[m.i].length - m.k);
      waiting[m.j].unshift(...cars);
    } else {
      const cars = waiting[m.j].splice(0, m.k);
      departure[m.i].push(...cars);
    }
  }
  history.push(moves);
}

// 1. 全車両を待避線へ分散させて移動 (容量20に余裕を持たせる)
// 各出発線 i から 各待避線 i へ 10両ずつ移動
for (let step = 0; step < 10; step++) {
  const turn = [];
  for (let i = 0; i < R; i++) {
    if (departure[i].length > 0) {
      turn.push({ type: 0, i: i, j: i, k: 1 });
    }
  }
  addTurn(turn);
}

// 2. ID 0から順に並べる
for (let targetID = 0; targetID < R * 10; targetID++) {
  const targetDepLine = Math.floor(targetID / 10);
  
  while (true) {
    const loc = findCar(targetID);
    // すでに正しい出発線の正しい位置（末尾）にいれば次へ
    if (loc.type === 'dep' && loc.line === targetDepLine) {
      // ただし、既に奥に別の車がいる場合は移動継続が必要だが、
      // 0から順に入れているので末尾追加で問題ない
      break;
    }

    if (loc.type === 'wait') {
      if (loc.pos === 0) {
        // 先頭にいるなら目的地へ。ただし容量チェック
        if (departure[targetDepLine].length < MAX_DEP) {
          addTurn([{ type: 1, i: targetDepLine, j: loc.line, k: 1 }]);
          break;
        } else {
          // 目的地が満杯（一時退避のせい）なら、目的地から車を1台待避線へ逃がす
          for (let nextJ = 0; nextJ < R; nextJ++) {
            if (waiting[nextJ].length < MAX_WAIT) {
              addTurn([{ type: 0, i: targetDepLine, j: nextJ, k: 1 }]);
              break;
            }
          }
        }
      } else {
        // 邪魔な車をどかす。別の待避線へ送るために、一旦適当な出発線を経由
        const currentWaitLine = loc.line;
        const tempDepLine = (targetDepLine + 1) % R; 
        
        // 1. 邪魔な車(先頭)を出発線へ (容量注意)
        if (departure[tempDepLine].length < MAX_DEP) {
          addTurn([{ type: 1, i: tempDepLine, j: currentWaitLine, k: 1 }]);
          // 2. その車をすぐ別の待避線へ逃がす (容量に余裕がある場所を探す)
          for (let nextJ = 0; nextJ < R; nextJ++) {
            if (nextJ !== currentWaitLine && waiting[nextJ].length < MAX_WAIT) {
              addTurn([{ type: 0, i: tempDepLine, j: nextJ, k: 1 }]);
              break;
            }
          }
        } else {
          // 出発線がいっぱいなら、その出発線の車をどこかへ逃がす
          for (let nextJ = 0; nextJ < R; nextJ++) {
            if (waiting[nextJ].length < MAX_WAIT) {
              addTurn([{ type: 0, i: tempDepLine, j: nextJ, k: 1 }]);
              break;
            }
          }
        }
      }
    } else {
      // 出発線(退避中)にいる場合、待避線に戻す
      for (let nextJ = 0; nextJ < R; nextJ++) {
        if (waiting[nextJ].length < MAX_WAIT) {
          addTurn([{ type: 0, i: loc.line, j: nextJ, k: 1 }]);
          break;
        }
      }
    }
  }
}

// 出力
process.stdout.write(history.length + "\n");
for (const turn of history) {
  process.stdout.write(turn.length + "\n");
  for (const m of turn) {
    process.stdout.write(`${m.type} ${m.i} ${m.j} ${m.k}\n`);
  }
}