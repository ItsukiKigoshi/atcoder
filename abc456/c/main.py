# TLE辛い
# 同じコードでもC++やならTLE出ない？
# 2重（O(n^2)?）ループ避けられるか？
def main():
    s = input()
    n = 0
    for idx in range(len(s)-1):
        for i in range(len(s)-idx-1):
            if s[idx+i]!=s[idx+i+1]:
                n+=1
            else:
                # 同じ文字が続けば終了
                break   
    print(n+len(s) % 998244353)

if __name__ == "__main__":
    main()
