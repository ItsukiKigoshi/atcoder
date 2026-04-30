def main():
    n = int(input())
    a = list(map(int, input().split()))

    # https://www.geeksforgeeks.org/python/python-program-to-print-odd-numbers-in-a-list/
    res = [i for i in a if i % 2 == 0]
    # https://stackoverflow.com/questions/27174180/printing-lists-in-python-without-spaces
    print(*res)

if __name__ == "__main__":
    main()
