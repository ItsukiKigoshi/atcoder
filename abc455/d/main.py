import numpy as np

# 解けてない: 手元のテストは通るがAtCoderではREが出る

def main():
    n, q = map(int, input().split())
    m = [list(map(int, input().split())) for _ in range(q)]

    # [Create List of Size N](https://www.geeksforgeeks.org/python/how-to-create-a-python-list-of-size-n/)
    pos = np.arange(1,n+1, dtype=np.uint8) # そのカードの位置
    sup = np.zeros(n, dtype=np.uint8)  # そのカードの上にいるカードの番号
    # 論理的にはinfだけでもいけるはず
    inf = np.zeros(n, dtype=np.uint8)  # そのカードの下にいるカードの番号

    for ci, pi in m: # q回操作
        # hmm...
        # 各カードについて，自分の下を見ていってc_iがいるか確認（for回すの非効率...; ベクトル演算でうまいことできない？）
        # ->c_iの上にいるカードのリストを作る
        # ->リスト内のカードのposをまとめてpos[P_i]へ移動
        # !! P_iは常に最上部
        # ->C_iの下にあったカードの上は0
        # ->P_iの上にC_i
        # ->C_iの下にP_i

        # posの更新
        sup_ci = np.zeros(n).astype(bool) # ciの上にいるカードのリスト
        for i in range(1,n+1): # 各回でn個のカードをそれぞれ操作
            check = i
            while True:
                if (check == ci) or (inf[check-1] == ci): # 自身がC_iもしくは自分の下にC_iがいたら
                    sup_ci[i-1] = True
                    break
                elif inf[check-1] == 0: # 自分の下にカードがなければ終了
                    break
                else:
                    check = inf[check-1] # 次のループで下にあるカードをCheck
                    
        sup[sup==ci] = 0 # C_iの下のカードのsupは0
        sup[pi-1] = ci # P_iのsupはC_i
        inf[ci-1] = pi # C_iのinfはP_i
        pos[sup_ci] = pi # posの更新は最後
        
    # [Python | Count of elements matching particular condition](https://www.geeksforgeeks.org/python/python-count-of-elements-matching-particular-condition/)
    res = [sum(map(lambda po: po == i, pos)) for i in range(1,n+1)]
    # [How to Print without newline in Python?](https://www.geeksforgeeks.org/python/print-without-newline-python/)
    print(*res)
    
if __name__ == "__main__":
    main()