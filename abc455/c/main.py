# Replace Python Logic with Numpy
import numpy as np

def main():
    n, k = map(int,input().split())
    # Numpy Array Creation: https://numpy.org/doc/stable/user/basics.creation.html
    # [7, 2, 7, 2, 2, 9]
    a = np.array(list(map(int, input().split())))
    # print(a)
    
    # [Numpy np.unique() method-Python](https://www.geeksforgeeks.org/python/python-numpy-np-unique-method/)
    res, counts =  np.unique(a, return_counts=True)
    # print(res)
    # print(counts)
    sum = np.multiply(res, counts) # Broadcasting
    # print(sum)
    
    a_sum = np.transpose(np.vstack((res, sum)))
    # print(a_sum)
    
    # [How to Sort a NumPy Array by Column](https://www.statology.org/numpy-sort-array-by-column/)
    a_sorted = a_sum[a_sum[:, 1].argsort()[::-1]]
    # print(a_sorted)
    
    # [How to access a NumPy array by column](https://www.geeksforgeeks.org/python/how-to-access-a-numpy-array-by-column/)
    num_to_replace = a_sorted[:, 0][:k]
    # print(num_to_replace)
    
    a[np.isin(a, num_to_replace)] = 0
    
    print(np.sum(a))

if __name__ == "__main__":
    main()