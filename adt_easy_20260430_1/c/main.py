import numpy as np
def main():
    n = int(input())
    t = list(map(int, input().split()))

    # https://www.geeksforgeeks.org/python/python-convert-a-list-to-dictionary/
    t_dict = {index: value for index, value in enumerate(t)}
    
    # https://docs.python.org/3/howto/sorting.html
    # https://www.geeksforgeeks.org/python/python-sort-a-dictionary/
    t_dict = dict(sorted(t_dict.items(), key=lambda item: item[1]))
    # print(t_dict)

    # https://www.geeksforgeeks.org/python/python-dictionary-keys-method/
    # print(list(t_dict.keys())[:3])

    top = np.array(list(t_dict.keys())[:3])+1
    print(*top)
    
if __name__ == "__main__":
    main()
