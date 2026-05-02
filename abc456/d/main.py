def main():
    s = input()
    n = 0
    for idx in range(len(s)-1):
        x=0
        for i in range(len(s)-idx-1):
            if s[idx]!=s[idx+i]:
                x+=1
        n+=x
    print(n+len(s) % 998244353)

if __name__ == "__main__":
    main()
