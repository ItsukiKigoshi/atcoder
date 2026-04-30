import numpy as np

def main():
    n, q = map(int, input().split())
    m = [list(map(int, input().split())) for _ in range(q)]
    # print(m)

    # [Create List of Size N](https://www.geeksforgeeks.org/python/how-to-create-a-python-list-of-size-n/)
    num = np.arange(1,n+1, dtype=np.uint8) # カードid（不変）
    pos = np.arange(1,n+1, dtype=np.uint8) # そのカードの位置
    sup = np.zeros(n, dtype=np.uint8)  # そのカードの上にいるカードの番号
    inf = np.zeros(n, dtype=np.uint8)  # そのカードの下にいるカードの番号

    for ci, pi in m: # q回操作
        print("---")
        print(ci,pi)
        print(f"{pos=}")
        print(f"{sup=}")
        print(f"{inf=}")

        top = num[(pos == pi) & (sup == 0)].item() # P_iの最上段
        print(f"P_{pi}の最上段は{top}")
        
        print(f"pos == pi?: {pos == pi}")
        print(f"sup == 0?: {sup == 0}")
        
        for i in range(n): # 各回でn個のカードをそれぞれ操作


            # hmm...
            check = i
            print(f"{check=}")
            while True:
                sup_ci = [i] # ciの上にいるカードのリスト
                if i == ci: # 自身がC_iなら
                    break
                elif (sup[i] in sup_ci) or (inf[i] in sup_ci): # もしくは自分の下にC_iがいたら
                    sup_ci.append
                    sup[top-1] = ci  # P_iの最上段の上にC_i
                    pos[i] = pi # 自分の位置をP_iへ
                    break
                elif inf[check] == 0: # 自分の下にカードがなければ終了
                    print("下にカードなし")
                    break
                print(f"Move to Next Iteration: C_{inf[check]}")
                check = inf[check] # 次のループで下にあるカードをCheck
    # [Python | Count of elements matching particular condition](https://www.geeksforgeeks.org/python/python-count-of-elements-matching-particular-condition/)
    for i in range(n):
        res = sum(map(lambda po: po == i, pos))
        print(res)
        
    
if __name__ == "__main__":
    main()
