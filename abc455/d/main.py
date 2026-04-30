import numpy as np

def main():
    n, q = map(int, input().split())
    m = [list(map(int, input().split())) for _ in range(q)]
    # print(m)

    # [Create List of Size N](https://www.geeksforgeeks.org/python/how-to-create-a-python-list-of-size-n/)
    num = np.arange(1,n+1, dtype=np.uint8) # カードid（不変）
    pos = np.arange(1,n+1, dtype=np.uint8) # そのカードの位置
    sup = np.zeros(n, dtype=np.uint8)  # そのカードの上にいるカードの番号
    # 論理的にはinfだけでもいけるはず
    inf = np.zeros(n, dtype=np.uint8)  # そのカードの下にいるカードの番号

    print(f"{pos=}")
    print(f"{sup=}")
    print(f"{inf=}")
    for ci, pi in m: # q回操作
        print("---")
        print(ci,pi)

        # hmm...
        # 各カードについて，自分の下を見ていってc_iがいるか確認（for回すの非効率...; ベクトル演算でうまいことできない？）
        # ->c_iの上にいるカードのリストを作る
        # ->リスト内のカードのposをまとめてP_iへ移動
        # ->p_iのtopを定義: P_2の最上部が3なら3
        # ->sup[top-1] = c_1
        # ->inf[ci-1] = top

        # posの更新
        sup_ci = np.zeros(n).astype(bool) # ciの上にいるカードのリスト
        for i in range(1,n+1): # 各回でn個のカードをそれぞれ操作
            check = i
            # print(f"Checking C_{check}")
            while True:
                if (check == ci) or (inf[check-1] == ci): # 自身がC_iもしくは自分の下にC_iがいたら
                    sup_ci[i-1] = True
                    break
                elif inf[check-1] == 0: # 自分の下にカードがなければ終了
                    # print("下にカードなし")
                    break
                else:
                    check = inf[check-1] # 次のループで下にあるカードをCheck
                # print(f"Move to Next Iteration: C_{inf[check-1]}")

        # sup, infの更新
        # print(f"pos == pi?: {pos == pi}")
        # print(f"sup == 0?: {sup == 0}")
        top = num[(pos == pi) & (sup == 0)] # P_iの最上段


        # print(f"{sup=}")
        # print(f"{ci=}")
        sup[sup==ci] = 0 # C_iの下のカードのsupは0
        if top.size==1:
            top = top.item()
            sup[top-1] = ci # 最上段がいればその上にC_iを置く
        else:
            top = 0        
        # print(f"P_{pi}の最上段は{top}")

        inf[ci-1] = top # C_1の下はtop

        # posの更新は最後
        # print(f"{sup_ci=}")
        pos[sup_ci] = pi
        
        print(f"{pos=}")
        print(f"{sup=}")
        print(f"{inf=}")
        
        
    # [Python | Count of elements matching particular condition](https://www.geeksforgeeks.org/python/python-count-of-elements-matching-particular-condition/)
    for i in range(1,n+1):
        res = sum(map(lambda po: po == i, pos))
        print(res)
        
if __name__ == "__main__":
    main()