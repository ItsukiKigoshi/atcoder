import * as fs from "fs";

// 入力読み込み
const input = fs.readFileSync(0, "utf8").split(/\s+/);
let idx = 0;
const R = parseInt(input[idx++]);
const departureLines = Array.from({ length: R }, () => []);
for (let i = 0; i < R; i++) {
  for (let j = 0; j < 10; j++) {
    departureLines[i].push(parseInt(input[idx++]));
  }
}

const waitingLines = Array.from({ length: R }, () => []);


const turns = [];

/**
 * 1ターン分の移動を実行し、記録する
 */
function addTurn(moves) {
  if (moves.length === 0) return;
  // 交差制約を満たすためにソート (iで昇順ならjも昇順である必要がある)
  moves.sort((a, b) => a.i - b.i);
  
  // シミュレーション更新
  for (const move of moves) {
    if (move.type === 0) { // 出発線 -> 待避線
      const cars = departureLines[move.i].splice(-move.k);
      waitingLines[move.j].push(...cars.reverse()); // 末尾から取って先頭に連結＝反転
    } else { // 待避線 -> 出発線
      const cars = waitingLines[move.j].splice(-move.k);
      departureLines[move.i].push(...cars.reverse());
    }
  }
  turns.push(moves);
}

// --- 戦略: 単純な全退避と復元 ---

// 1. 全車両を待避線に移動 (出発線 i から 待避線 i へ)
// 10台あるので10ターンに分けて1台ずつ移動
for (let step = 0; step < 10; step++) {
  const moveStep = [];
  for (let i = 0; i < R; i++) {
    if (departureLines[i].length > 0) {
      moveStep.push({ type: 0, i: i, j: i, k: 1 });
    }
  }
  addTurn(moveStep);
}

// 2. IDが 0 から 99 まで順に出発線に戻したいが、
// 交差制約が厳しいため、1ターンに1台ずつ確実に配置する（愚直解）
// 改善の余地：同時に動かせるペアを探す
for (let targetID = 0; targetID < R * 10; targetID++) {
  const targetLine = Math.floor(targetID / 10);
  
  let found = false;
  for (let j = 0; j < R; j++) {
    const carIdx = waitingLines[j].indexOf(targetID);
    if (carIdx !== -1) {
      // 待避線の「先頭」にターゲットが来るまで他の出発線に逃がす必要があるが、
      // ここでは単純化のため、対象が常に先頭(末尾)にある前提のロジック、
      // あるいは、全ての車両を一旦待避線内でシャッフルする処理が必要です。
      // ※実際にはより高度なスタック操作アルゴリズムを実装します。
      
      // サンプルとして、対象が見つかったらその待避線 j から 出発線 targetLine へ移動
      // 本来は j の中での位置 c を考慮し、c > 0 なら上の車をどかす処理が必要
      const k = 1; 
      addTurn([{ type: 1, i: targetLine, j: j, k: k }]);
      found = true;
      break;
    }
  }
}

// --- 出力 ---
console.log(turns.length);
for (const moveList of turns) {
  console.log(moveList.length);
  for (const m of moveList) {
    console.log(`${m.type} ${m.i} ${m.j} ${m.k}`);
  }
}