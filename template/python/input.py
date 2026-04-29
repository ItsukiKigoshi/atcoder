# Base

# 単一の整数を受け取る
n = int(input())

# 単一の文字列を受け取る
s = input()

# 複数の整数を1行で受け取る
a, b = map(int, input().split())

# 複数の文字列を1行で受け取る
s, t = input().split()

# List

# 1行の整数をリストで受け取る
# "1 2 3 4 5"
a = list(map(int, input().split()))

# N行の整数をリストにまとめて受け取る
# "1 \n 2 \n 3 \n 4 \n 5"
n = int(input())
a = [int(input()) for _ in range(n)]

# N行の文字列をリストで受け取る
# "apple \n peach \n raspberry"
n = int(input())
s = [input() for _ in range(n)]

# H×Wのグリッド（整数）
h, w = map(int, input().split())
grid = [list(map(int, input().split())) for i in range(h)]

# H×Wのグリッド（文字列）
h, w = map(int, input().split())
grid = [input() for _ in range(h)]