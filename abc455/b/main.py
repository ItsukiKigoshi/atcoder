def main():
    H, W = map(int, input().split())
    grid = [input() for i in range(H)]
    
    symmetry = 0
    
    # Numpy配列を使えばもっとスマートに書けたりする？
    # きったねえコードだけどこれが自分の実力だと思うと清々する
    for h1 in range(H):
        for h2 in range(h1, H):
            # print(f"==h1, h2: {h1, h2}==")
            for w1 in range(W):
                for w2 in range(w1, W):
                    # print(f"w1, w2: {w1, w2}")
                    false_count = 0
                    for i in range(h1,h2+1):
                        for j in range(w1,w2+1):
                            # print(grid[i][j], grid[h1+h2-i][w1+w2-j])
                            # print(grid[i][j] == grid[h1+h2-i][w1+w2-j])
                            if grid[i][j] != grid[h1+h2-i][w1+w2-j]:
                                false_count += 1
                    if false_count == 0:
                        symmetry+=1
                        # print("+1")

    print(symmetry)
    
if __name__ == "__main__":
    main()
