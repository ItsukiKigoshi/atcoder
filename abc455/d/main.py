import numpy as np
def main():
    n, q = map(int, input().split())
    m = np.array([list(map(int, input().split())) for _ in range(q)])
    print(m)
    
    # 効率化の最善手の1つはベクトル計算に落とし込むこと

    # Array Creation (https://numpy.org/doc/stable/user/basics.creation.html)
    # 直接求めるなら，C_iの場所とその上に何枚カードがあるか(自分含む)を管理すればいい
    init = np.vstack((np.arange(n),np.ones(n)))
    print(f"{init=}") # これを一発で出す方法ないかな
    
    # 位置
    # e.g. 操作(2 3)では
    # 前:    C_2はinit[0, 2]
    # 後:    C_2は3 - 1
    # init[0, 2] = 3 - 1

    # 上にあるカード
    # e.g. 操作(2 3)では
    # 前: C_2の上にはinit[1, 2], C_3の上にはinit[1, 3]
    # 後：
    # init[1, init[0, 2]] -= init[1,2] 元いた場所から消す
    # init[1, 3] += init[1,2] 新しい場所に置く

if __name__ == "__main__":
    main()
