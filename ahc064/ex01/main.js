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
  for (const m of moves) {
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
  history.push(moves);
}

/**
 * [条件]
 * 待避線の先頭に「次に出発線に入れるべき車両」があるかチェックし、あれば戻す
 * 戻せた場合は true を返す
 */
function tryOpportunisticInsert() {
  let moved = false;
  // 全待避線をチェック
  for (let j = 0; j < R; j++) {
    if (waiting[j].length > 0) {
      const topCar = waiting[j][0];
      const targetLine = Math.floor(topCar / 10);
      const expectedPos = topCar % 10;
      
      // その出発線の現在の台数が、この車両の入れるべき位置と一致するか
      if (departure[targetLine].length === expectedPos) {
        if (departure[targetLine].length < MAX_DEP) {
          addTurn([{ type: 1, i: targetLine, j: j, k: 1 }]);
          moved = true;
          // 1ターンに1回の原則を守るためここで戻る（並列化はあえてしない）
          return true;
        }
      }
    }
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
  addTurn(turn);
}

// 2. ID 0から順に並べる
for (let targetID = 0; targetID < R * 10; targetID++) {
  const targetDepLine = Math.floor(targetID / 10);
  
  while (true) {
    // 割り込み処理：もし他にすぐ入れられる車があれば入れる
    if (tryOpportunisticInsert()) continue;

    const loc = findCar(targetID);
    
    // 正しい位置に配置済みかチェック
    if (loc.type === 'dep' && loc.line === targetDepLine) {
      if (departure[loc.line].indexOf(targetID) === targetID % 10) {
        break; 
      }
    }

    if (loc.type === 'wait') {
      if (loc.pos === 0) {
        // 先頭にいるなら目的地へ
        if (departure[targetDepLine].length < MAX_DEP) {
          addTurn([{ type: 1, i: targetDepLine, j: loc.line, k: 1 }]);
          // breakせずに、次のIDチェックへ進むためにループを抜ける
          break;
        } else {
          // 目的地がいっぱいなら1台逃がす
          for (let nextJ = 0; nextJ < R; nextJ++) {
            if (waiting[nextJ].length < MAX_WAIT) {
              addTurn([{ type: 0, i: targetDepLine, j: nextJ, k: 1 }]);
              break;
            }
          }
        }
      } else {
        // 邪魔な車をどかす
        const currentWaitLine = loc.line;
        let tempDepLine = -1;
        // 目的地以外の出発線を探す
        for(let i=0; i<R; i++) {
          if(i !== targetDepLine && departure[i].length < MAX_DEP) {
            tempDepLine = i;
            break;
          }
        }
        
        if (tempDepLine !== -1) {
          addTurn([{ type: 1, i: tempDepLine, j: currentWaitLine, k: 1 }]);
          // どかした車はすぐ待避線へ戻す（この方針が確実）
          for (let nextJ = 0; nextJ < R; nextJ++) {
            if (nextJ !== currentWaitLine && waiting[nextJ].length < MAX_WAIT) {
              addTurn([{ type: 0, i: tempDepLine, j: nextJ, k: 1 }]);
              break;
            }
          }
        }
      }
    } else {
      // 出発線に一時退避している車を待避線に戻す
      let movedToWait = false;
      for (let nextJ = 0; nextJ < R; nextJ++) {
        if (waiting[nextJ].length < MAX_WAIT) {
          addTurn([{ type: 0, i: loc.line, j: nextJ, k: 1 }]);
          movedToWait = true;
          break;
        }
      }
      if(!movedToWait) break; // 詰まり防止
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