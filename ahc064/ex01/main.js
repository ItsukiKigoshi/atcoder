import { readFileSync } from "fs";

/**
 * 貨物ターミナル最適化ソルバー (完全バケツソート & 3スタック並列ソート版)
 * 戦略:
 * Phase 1: 片道バケツソート (dep -> sid のみで全車両を正しいグループへ)
 * Phase 2: 偶数・奇数行に分けた安全な並列ソート (隣の空き dep をバッファ活用)
 * Phase 3: 全行一斉回収
 */

class TerminalState {
    constructor(R, initialDep) {
        this.R = R;
        this.dep = initialDep.map(r => [...r]);
        this.sid = Array.from({ length: R }, () => []);
        this.turns = [];
    }

    applyTurn(moves) {
        if (moves.length === 0) return;
        
        // 実行ログとしての保存と実際の配列操作
        const executed = [];
        for (const m of moves) {
            let k = m.k;
            if (m.type === 0) { // dep -> sid
                k = Math.min(k, this.dep[m.i].length);
                if (k <= 0) continue;
                const cars = this.dep[m.i].splice(this.dep[m.i].length - k, k);
                this.sid[m.j].unshift(...cars);
            } else { // sid -> dep
                k = Math.min(k, this.sid[m.j].length);
                if (k <= 0) continue;
                const cars = this.sid[m.j].splice(0, k);
                this.dep[m.i].push(...cars);
            }
            executed.push({ type: m.type, i: m.i, j: m.j, k });
        }
        if (executed.length > 0) {
            this.turns.push(executed);
        }
    }

    output() {
        process.stdout.write(this.turns.length + "\n");
        for (const t of this.turns) {
            process.stdout.write(t.length + "\n");
            for (const m of t) {
                process.stdout.write(`${m.type} ${m.i} ${m.j} ${m.k}\n`);
            }
        }
    }
}

// 交差しない最大の組み合わせを選ぶ (最長増加部分列: LIS)
function getBestNonCrossing(candidates) {
    const n = candidates.length;
    if (n === 0) return [];
    const dp = new Array(n).fill(1);
    const prev = new Array(n).fill(-1);
    
    for (let i = 1; i < n; i++) {
        for (let p = 0; p < i; p++) {
            if (candidates[i].j > candidates[p].j) {
                if (dp[p] + 1 > dp[i]) {
                    dp[i] = dp[p] + 1;
                    prev[i] = p;
                }
            }
        }
    }
    
    let maxVal = -1;
    let maxIdx = -1;
    for (let i = 0; i < n; i++) {
        if (dp[i] > maxVal) {
            maxVal = dp[i];
            maxIdx = i;
        }
    }
    
    const result = [];
    let curr = maxIdx;
    while (curr !== -1) {
        result.push(candidates[curr]);
        curr = prev[curr];
    }
    result.reverse();
    return result;
}

function solve() {
    const input = readFileSync(0, "utf8").split(/\s+/);
    if (input.length === 0 || input[0] === "") return;

    let idx = 0;
    const R = parseInt(input[idx++]);
    if (isNaN(R)) return;

    const initialDep = [];
    for (let r = 0; r < R; r++) {
        const row = [];
        for (let c = 0; c < 10; c++) {
            row.push(parseInt(input[idx++]));
        }
        initialDep.push(row);
    }

    const state = new TerminalState(R, initialDep);

    // --- Phase 1: 完全片道バケツソート ---
    // すべての車両を「正しい待避線」へ送る。これで dep はすべて空になる。
    while (true) {
        let anyLeft = false;
        const candidates = [];
        for (let i = 0; i < R; i++) {
            if (state.dep[i].length > 0) {
                anyLeft = true;
                const c = state.dep[i][state.dep[i].length - 1];
                const g = Math.floor(c / 10);
                candidates.push({ i: i, j: g });
            }
        }
        if (!anyLeft) break;

        const bestMoves = getBestNonCrossing(candidates);
        const moves = bestMoves.map(c => ({ type: 0, i: c.i, j: c.j, k: 1 }));
        state.applyTurn(moves);
    }

    // --- Phase 2: 行ごとの並列ソート ---
    // 行 r のソートに、隣の空き出発線 (C_idx) をバッファとして借りて 3スタックソートを行う
    function doParallelSort(rows, getC_idx) {
        const allOps = {};
        for (const r of rows) {
            allOps[r] = [];
            const C_idx = getC_idx(r);
            
            // 論理シミュレーション用の配列
            const tempSid = [...state.sid[r]];
            const tempDepB = [...state.dep[r]]; // 完成品を積む用 (空)
            const tempDepC = [...state.dep[C_idx]]; // バッファ用 (空)

            const pushOp = (type, i, j, k) => {
                if (k <= 0) return;
                allOps[r].push({ type, i, j, k });
                if (type === 1) { // sid -> dep
                    const cars = tempSid.splice(0, k);
                    if (i === r) tempDepB.push(...cars);
                    else tempDepC.push(...cars);
                } else { // dep -> sid
                    const cars = (i === r) ? tempDepB.splice(tempDepB.length - k, k) : tempDepC.splice(tempDepC.length - k, k);
                    tempSid.unshift(...cars);
                }
            };

            for (let want = r * 10; want < r * 10 + 10; want++) {
                const idxA = tempSid.indexOf(want);
                if (idxA !== -1) {
                    if (idxA > 0) pushOp(1, C_idx, r, idxA); // 邪魔者を C_idx に退避
                    pushOp(1, r, r, 1); // want を B に確定
                } else {
                    const idxC = tempDepC.indexOf(want);
                    const jm = tempDepC.length - 1 - idxC;
                    if (jm > 0) pushOp(0, C_idx, r, jm); // C_idx の邪魔者を A に戻す
                    pushOp(0, C_idx, r, 1); // want を一旦 A に戻す
                    pushOp(1, r, r, 1); // want を B に確定
                }
            }
            // 完成品 (0..9) が B にできたので、一時的に A に退避して B を空に戻す
            pushOp(0, r, r, 10);
        }

        // ターンごとにマージして並列実行
        const maxLen = Math.max(...rows.map(r => allOps[r].length));
        for (let t = 0; t < maxLen; t++) {
            const turnMoves = [];
            for (const r of rows) {
                if (t < allOps[r].length) {
                    turnMoves.push(allOps[r][t]);
                }
            }
            // 交差制約チェック順序のためのソート（バグ防止）
            turnMoves.sort((a, b) => a.i - b.i);
            state.applyTurn(turnMoves);
        }
    }

    // Step 2-1: 偶数行のソート (奇数行の空き dep を借りる)
    doParallelSort([0, 2, 4, 6, 8], r => r + 1);
    
    // Step 2-2: 奇数行のソート (偶数行の空き dep を借りる)
    // 偶数行の完成品はすでに sid に退避されているため、偶数行の dep は空
    doParallelSort([1, 3, 5, 7, 9], r => r - 1);

    // --- Phase 3: 全行一斉回収 ---
    // すべての待避線に [9, 8, ..., 0] の順で完成品が並んでいるので、一斉に引き出す
    const finalMoves = [];
    for (let r = 0; r < R; r++) {
        finalMoves.push({ type: 1, i: r, j: r, k: 10 });
    }
    state.applyTurn(finalMoves);

    // 結果の出力
    state.output();
}

solve();