from itertools import permutations

import math
def main():
    a1 = list(map(int, input().split()))
    a2 = list(map(int, input().split()))
    a3 = list(map(int, input().split()))

    p = {
        'a1':{},
        'a2':{},
        'a3':{}
    }

    for i in [4,5,6]:
        p['a1'][i] = a1.count(i)
        p['a2'][i] = a2.count(i)
        p['a3'][i] = a3.count(i)

    ps=[]
    for perm in permutations((4,5,6)):
        ps.append(p["a1"][perm[0]] * p["a2"][perm[1]] * p["a3"][perm[2]])
    print(math.prod(ps))
    
    
if __name__ == "__main__":
    main()
