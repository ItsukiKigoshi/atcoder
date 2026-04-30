import numpy as np
def main():
    n, q = map(int, input().split())
    m = np.array([list(map(int, input().split())) for _ in range(q)])
    print(m)
    
    # 効率化の最善手の1つはベクトル計算に落とし込むこと

    # 上下にあるカードの番号だけ管理すればいけるか？
    # Array Creation (https://numpy.org/doc/stable/user/basics.creation.html)
    s = np.vstack(
                    (
                        np.arange(n), # カード番号(不変)
                        np.arange(n), # カードC_iの位置
                        np.zeros(n),  # カードC_iの上にいるカードの番号
                        np.zeros(n) # カードC_iの下にいるカードの番号
                    )
                ) 
    # print(f"{s=}") # これを一発で出す方法ないかな

    # 操作 (2, 3)で
    # 位置: 自分の下を探って2-1がいれば位置3-1へ移動
    # for i in range(n):
    #     check = i     
    #     while True:
    #         if s[3,check] == 2 - 1:
    #             s[1,i] = 3 - 1
    #             break
    #         elif s[3,check] == 0:
    #             break
    #         else:
    #             check = s[3,i] # 次のループで下にあるカードをCheck
    #             continue
    # 上下:
    # 位置3-1の先頭の上にカード2-1
    #    s[s[1,:]==3-1 and s[2,:]==0][2,:] = 2-1
    # カード2-1の下に位置3-1の先頭
    #    s[3,2-1] = s[s[1,:]==3-1 and s[2,:]==0][0,:]
    for p in range(q): # q回操作
        print(s)
        
        # 位置の更新
        for i in range(n): # 各回でn個のカードをそれぞれ操作
            check = i  
            print(f"{check=}")
            while True:
                if s[3,check] == m[p,0] - 1:
                    s[1,i] = m[p,1]
                    break
                elif s[3,check] == 0:
                    break
                else:
                    check = s[3,i] # 次のループで下にあるカードをCheck
                    continue
                    
        # カードの上下関係の更新
        # s[s[1,:]==m[p,1]-1 and s[2,:]==0][2,...] = m[p,0]-1
        # s[3,m[1,p]-1] = s[s[1,...]==m[1,p]-1 and s[2,:]==0][0,:]
    for i in range(n):
        print(sum(s[s[1,:]==i]))
        
    
if __name__ == "__main__":
    main()
