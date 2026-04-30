# Made by Gemini
# こんな簡単なのに書けなくて悔しい
# Sの順番通りにTに入っていなければいけない？
def main():
    s = input().upper() # Sを最初から大文字にしておく: これ便利!
    t = input()
    
    # Tの何文字目まで見つかったかを記録するポインタ
    i = 0
    
    # Sを1文字ずつ見てT[i]と一致したらポインタを進める
    for char in s:
        if i < 3 and char == t[i]:
            i += 1
            
    # 判定
    # 1. 3文字すべて見つかった場合 (i == 3)
    # 2. 2文字目まで見つかり，かつTの3文字目が'X'の場合
    if i == 3 or (i == 2 and t[2] == 'X'):
        print('Yes')
    else:
        print('No')

if __name__ == "__main__":
    main()
