def main():
    s = input()
    # https://www.geeksforgeeks.org/python/python-count-strings-with-substring-string-list/
    count = sum(1 for i in s if "2" in i)
    # https://stackoverflow.com/questions/27174180/printing-lists-in-python-without-spaces
    print(*[2]*count, sep='')

if __name__ == "__main__":
    main()
