import numpy as np
def main():
    n, q = map(int, input().split())
    m = np.array([list(map(int, input().split())) for _ in range(q)])
    print(m)
    
    # 効率化の最善手の1つはベクトル計算に落とし込むこと

    # Array Creation (https://numpy.org/doc/stable/user/basics.creation.html)
    init = np.ones(n)
    print(f"{init=}") # これを一発で出す方法ないかな
    

if __name__ == "__main__":
    main()
