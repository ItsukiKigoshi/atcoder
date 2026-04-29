import operator

def main():
    N, K = map(int,input().split())
    A = list(map(int, input().split()))
    
    # 同じ数字を足した和が大きい順にK種類の数字を0に置き換える操作
    # 気持ち: 各数字が[3が2個, 4が6個]みたいに種類別に分かれていたら嬉しい
    # ある! [Count Occurrences of an Element in a List in Python](https://www.geeksforgeeks.org/python/python-count-occurrences-element-list/)
    # [Unique Values](https://www.geeksforgeeks.org/python/python-get-unique-values-list/)
    # [DictiosaryのSort](https://www.geeksforgeeks.org/python/python-sort-a-dictionary/)
    # [順番にK個の要素を取り出す](https://www.geeksforgeeks.org/python/python-get-first-n-keyvalue-pairs-in-given-dictionary/)
    # [Replace Values in list](https://www.geeksforgeeks.org/python/how-to-replace-values-in-a-list-in-python/)
        # [Listにその要素があるか調べる](https://www.geeksforgeeks.org/python/check-if-element-exists-in-list-in-python/)
    # らを組み合わせればもう完成
    
    # PythonでPandasもNumpyもMatplotlibも使わないのってなんか不思議
    
    sum_dict = dict.fromkeys(A)
    # print(list(dict.fromkeys(A)))
    for num in list(dict.fromkeys(A)):
        # print(f"{num} x{A.count(num)}")
        sum_dict[num] = num*A.count(num) # 各数字の合計を辞書に収める
    # print(sum_dict)
    
    ordered_sum_dict = {k: v for k, v in sorted(sum_dict.items(), key=lambda item: (item[1], item[0]), reverse=True)}
    num_to_replace =  list(ordered_sum_dict.keys())[:K]
    # print(num_to_replace)
    A = list(map(lambda x: 0 if x in num_to_replace else x, A))
    # print(A)
    print(sum(A))

if __name__ == "__main__":
    main()