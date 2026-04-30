def main():
    s = list(input())
    t = list(input())

    # https://www.geeksforgeeks.org/python/capitalize-each-string-in-a-list-of-strings-in-python/
    s_cap =  [word.capitalize() for word in s]
    # print(f"{s_cap=}")
    # print(all(t_let in s_cap for t_let in t))

    # https://www.geeksforgeeks.org/python/python-check-if-one-list-is-subset-of-other/
    # tの各文字がs_capの中にあるか，tの2文字目までがs_capにあってかつその後ろにX
    if all(t_let in s_cap for t_let in t):
        print('Yes')
    elif all(t_let in s_cap for t_let in t[:2]) and t[2] == 'X':
        print('Yes')
    else:
        print('No')        
        

if __name__ == "__main__":
    main()
