def main():
    b = int(input())
    a = 1
    # ここにa*aしてあげるだけで全然違う...
    # 左辺も指定できるなんて考えつかなかった....
    while a**a <= b:
        if a**a == b:
            print(a)
            break
        a += 1
    else: 
        print(-1)


if __name__ == "__main__":
    main()
