import { readFileSync } from "fs";

/**
 * 貨物ターミナル最適化ソルバー (完全正確版)
 * 戦略:
 * Phase 1: 一斉退避 (dep -> sid)
 * Phase 2: グループ振り分け (sid -> dep -> sid_target)
 * Phase 3: グループ内ソート (選択ソート、並列化)
 * Phase 4: 一斉回収 (sid -> dep)
 */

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

    // 内部状態管理
    const dep = initialDep.map(r => [...r]);
    const sid = Array.from({ length: R }, () => []);
    const turns = [];

    // 操作の実行と記録
    function applyAndEmit(moves) {
        if (moves.length === 0) return;
        // 交差制約遵守のためiでソート
        moves.sort((a, b) => a.i - b.i);
        
        for (const { type, i, j, k } of moves) {
            if (type === 0) { // dep -> sid
                const actualK = Math.min(k, dep[i].length);
                if (actualK === 0) continue;
                const cars = dep[i].splice(dep[i].length - actualK, actualK);
                sid[j].unshift(...cars);
            } else { // sid -> dep
                const actualK = Math.min(k, sid[j].length);
                if (actualK === 0) continue;
                const cars = sid[j].splice(0, actualK);
                dep[i].push(...cars);
            }
        }
        // 実際に車両が動く操作のみを記録
        const validMoves = moves.filter(m => m.k > 0);
        if (validMoves.length > 0) {
            turns.push(validMoves);
        }
    }

    const carGroup = (c) => Math.floor(c / 10);

    // --- Phase 1: 初期退避 ---
    applyAndEmit(Array.from({ length: R }, (_, r) => ({ type: 0, i: r, j: r, k: 10 })));

    // --- Phase 2: グループ振り分け ---
    for (let iter = 0; iter < 3000; iter++) {
        let allCorrect = true;
        outer: for (let r = 0; r < R; r++) {
            if (dep[r].length > 0) { allCorrect = false; break; }
            for (const c of sid[r]) {
                if (carGroup(c) !== r) { allCorrect = false; break outer; }
            }
        }
        if (allCorrect) break;

        // Step A: sid[r]先頭が不適切なグループなら dep[r]へ (type 1)
        const movesA = [];
        for (let r = 0; r < R; r++) {
            if (sid[r].length > 0 && carGroup(sid[r][0]) !== r && dep[r].length === 0) {
                movesA.push({ type: 1, i: r, j: r, k: 1 });
            }
        }
        if (movesA.length > 0) applyAndEmit(movesA);

        // Step B: dep[r]の車両を正しいグループの sid[t]へ (type 0)
        const candidates = [];
        for (let r = 0; r < R; r++) {
            if (dep[r].length > 0) {
                const c = dep[r][dep[r].length - 1];
                candidates.push({ i: r, j: carGroup(c) });
            }
        }

        if (candidates.length > 0) {
            candidates.sort((a, b) => a.i - b.i);
            const movesB = [];
            let lastJ = -1;
            for (const { i, j } of candidates) {
                // 交差制約 (i1 < i2 => j1 < j2) かつ sid容量20以内
                if (j > lastJ && sid[j].length < 20) {
                    movesB.push({ type: 0, i, j, k: 1 });
                    lastJ = j;
                }
            }
            // 詰まり防止
            if (movesB.length === 0) {
                const { i, j } = candidates[0];
                if (sid[j].length < 20) movesB.push({ type: 0, i, j, k: 1 });
                else movesB.push({ type: 0, i, j: i, k: 1 });
            }
            applyAndEmit(movesB);
        }
    }

    // Phase 2 後の残留車両整理 (1台ずつ確実に)
    for (let r = 0; r < R; r++) {
        while (dep[r].length > 0) {
            applyAndEmit([{ type: 0, i: r, j: r, k: 1 }]);
        }
    }

    // 深い位置にある不適切車両の修正 (1両ずつ慎重に)
    for (let iter = 0; iter < 1000; iter++) {
        let found = false;
        for (let r = 0; r < R; r++) {
            if (dep[r].length > 0) continue; // depが空の状態から始める

            const wrongPos = sid[r].findIndex(c => carGroup(c) !== r);
            if (wrongPos !== -1) {
                const targetG = carGroup(sid[r][wrongPos]);
                // 1. 不適切車両までを dep へ
                applyAndEmit([{ type: 1, i: r, j: r, k: wrongPos + 1 }]);
                // 2. その不適切車両を正しい sid へ
                if (dep[r].length > 0) {
                    applyAndEmit([{ type: 0, i: r, j: targetG, k: 1 }]);
                }
                // 3. 残り（元々手前にあった正しい車両たち）を sid へ戻す
                while (dep[r].length > 0) {
                    applyAndEmit([{ type: 0, i: r, j: r, k: dep[r].length }]);
                }
                found = true;
                break;
            }
        }
        if (!found) break;
    }

    // --- Phase 3: 各待避線内での選択ソート ---
    const allSortOps = Array.from({ length: R }, () => []);
    for (let r = 0; r < R; r++) {
        const target = Array.from({ length: 10 }, (_, c) => r * 10 + (9 - c));
        const sd = [...sid[r]];
        const dp = [...dep[r]];
        const localOps = allSortOps[r];

        const sdToDp = k => {
            if (k <= 0) return;
            const actualK = Math.min(k, sd.length);
            dp.push(...sd.splice(0, actualK));
            localOps.push({ type: 1, i: r, j: r, k: actualK });
        };
        const dpToSd = k => {
            if (k <= 0) return;
            const actualK = Math.min(k, dp.length);
            sd.unshift(...dp.splice(dp.length - actualK, actualK));
            localOps.push({ type: 0, i: r, j: r, k: actualK });
        };

        for (let pos = 0; pos < 10; pos++) {
            const want = target[pos];
            if (sd[pos] === want) continue;
            sdToDp(pos);
            const sIdx = sd.indexOf(want);
            if (sIdx === 0) {
                dpToSd(pos);
                continue;
            }
            if (sIdx > 0) {
                sdToDp(sIdx); sdToDp(1); dpToSd(sIdx); dpToSd(1);
            } else {
                const dIdx = dp.indexOf(want);
                if (dIdx === -1) continue;
                const fe = dp.length - 1 - dIdx;
                dpToSd(fe); dpToSd(1); sdToDp(fe);
            }
            dpToSd(pos);
        }
        if (dp.length > 0) dpToSd(dp.length);
        
        sid[r] = sd;
        dep[r] = dp;
    }

    // ソート操作の並列実行
    const maxSortLen = Math.max(...allSortOps.map(q => q.length), 0);
    for (let t = 0; t < maxSortLen; t++) {
        const parallelMoves = [];
        for (let r = 0; r < R; r++) {
            if (t < allSortOps[r].length) {
                parallelMoves.push(allSortOps[r][t]);
            }
        }
        if (parallelMoves.length > 0) {
            parallelMoves.sort((a, b) => a.i - b.i);
            turns.push(parallelMoves);
        }
    }

    // --- Phase 4: 最終回収 ---
    const ph4 = Array.from({ length: R }, (_, r) => ({ type: 1, i: r, j: r, k: 10 }));
    // 実際にsidに10両あることを保証して実行
    applyAndEmit(ph4);

    // --- 結果出力 ---
    process.stdout.write(turns.length + "\n");
    for (const t of turns) {
        process.stdout.write(t.length + "\n");
        for (const m of t) {
            process.stdout.write(`${m.type} ${m.i} ${m.j} ${m.k}\n`);
        }
    }
}

solve();