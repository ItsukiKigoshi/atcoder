import { spawnSync } from "child_process";
import { readFileSync, readdirSync } from "fs";
import { join } from "path";

// --- 設定 ---
const TEST_DIR = "./test"; // テストケースがあるディレクトリ
const TARGET_JS = "main.js"; // 実行するプログラム
const R = 10;
const MAX_TURNS = 4000;
const MAX_DEP = 15;
const MAX_WAIT = 20;

/**
 * 1つのテストケースの得点を計算
 */
function solveScore(inputStr, outputStr) {
  const input = inputStr.trim().split(/\s+/).map(Number);
  const output = outputStr.trim().split(/\n+/);
  
  // 初期配置
  let idx = 1; // Rは既知
  const departure = Array.from({ length: R }, () => []);
  for (let i = 0; i < R; i++) {
    for (let j = 0; j < 10; j++) departure[i].push(input[idx++]);
  }
  const waiting = Array.from({ length: R }, () => []);

  const lines = output.map(line => line.trim().split(/\s+/).map(Number));
  if (lines.length === 0) return 0;

  const totalTurns = lines[0][0];
  if (totalTurns > MAX_TURNS) return 0;

  let currentLine = 1;
  for (let t = 0; t < totalTurns; t++) {
    const numMoves = lines[currentLine++][0];
    const moves = [];
    for (let m = 0; m < numMoves; m++) {
      const [type, i, j, k] = lines[currentLine++];
      moves.push({ type, i, j, k });
    }

    // 交差制約チェック (i1 < i2 => j1 < j2)
    moves.sort((a, b) => a.i - b.i);
    for (let idx = 0; idx < moves.length - 1; idx++) {
      if (moves[idx].j >= moves[idx + 1].j) return 0; // 制約違反
    }

    // 移動実行
    for (const { type, i, j, k } of moves) {
      if (type === 0) { // Dep -> Wait
        if (departure[i].length < k) return 0;
        const cars = departure[i].splice(departure[i].length - k);
        waiting[j].unshift(...cars);
      } else { // Wait -> Dep
        if (waiting[j].length < k) return 0;
        const cars = waiting[j].splice(0, k);
        departure[i].push(...cars);
      }
      // 容量チェック
      if (departure[i].length > MAX_DEP || waiting[j].length > MAX_WAIT) return 0;
    }
  }

  // スコア計算
  let isPerfect = true;
  let currentScore = 0;
  for (let i = 0; i < R; i++) {
    for (let j = 0; j < 10; j++) {
      const targetV = i * 10 + j;
      const actualV = departure[i][j];
      if (actualV === targetV) {
        currentScore += 10; // 正しい線(1) + 正しい位置(9)
      } else if (Math.floor(actualV / 10) === i) {
        currentScore += 1;  // 正しい線のみ
        isPerfect = false;
      } else {
        isPerfect = false;
      }
    }
  }

  if (isPerfect) {
    return 100 * R + 4000 - totalTurns;
  }
  return currentScore;
}

// --- メイン実行部 ---
const files = readdirSync(TEST_DIR)
  .filter(f => f.endsWith(".txt"))
  .sort();

let totalScore = 0;
console.log(`Running tests for ${TARGET_JS}...\n`);
console.log("Case\tScore\tTurns");
console.log("---------------------------");

for (const file of files) {
  const inputPath = join(TEST_DIR, file);
  const inputData = readFileSync(inputPath, "utf8");

  const result = spawnSync("bun", [TARGET_JS], { input: inputData, encoding: "utf8" });

  if (result.error || result.status !== 0) {
    console.log(`${file}\tRE/Error\t-`);
    continue;
  }

  const score = solveScore(inputData, result.stdout);
  const turns = result.stdout.trim().split("\n")[0];
  
  totalScore += score;
  console.log(`${file}\t${score}\t${turns}`);
}

console.log("---------------------------");
console.log(`Total Score: ${totalScore}`);