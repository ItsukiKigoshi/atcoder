def main():
    s = list(input().upper())
    t = list(input())

    # https://www.geeksforgeeks.org/python/python-check-if-one-list-is-subset-of-other/
    # TがSのsubsetであるか，tの2文字目までがs_capにあってかつその後ろにX
    if set(t) & set(s) == set(t):
        print('Yes')
    elif set(t[:2]) & set(s) == set(t[:2]) and t[2] == 'X':
        print('Yes')
    else:
        print('No')        
        

if __name__ == "__main__":
    main()
