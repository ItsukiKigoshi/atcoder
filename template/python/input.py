# Base

# 単一の整数を受け取る
N = int(input())

# 単一の文字列を受け取る
S = input()

# 複数の整数を1行で受け取る
A, B, C = map(int, input().split())

# 複数の文字列を1行で受け取る
S, T = input().split()

# List

# 1行の整数をリストで受け取る
# "1 2 3 4 5"
A = list(map(int, input().split()))

# N行の整数をリストにまとめて受け取る
# "1 \n 2 \n 3 \n 4 \n 5"
N = int(input())
A = [int(input()) for i in range(N)]

# N行の文字列をリストで受け取る
# "apple \n peach \n raspberry"
N = int(input())
S = [input() for i in range(N)]

# H×Wのグリッド（整数）
H, W = map(int, input().split())
grid = [list(map(int, input().split())) for i in range(H)]

# H×Wのグリッド（文字列）
H, W = map(int, input().split())
grid = [input() for i in range(H)]