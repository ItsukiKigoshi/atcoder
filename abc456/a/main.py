def main():
    x = int(input())
    flag = 0
    
    for i in range(1,7):
        for j in range(1,7):
            for k in range(1,7):
                if i+j+k==x:
                    flag+=1
                    break
    print(f"{'Yes' if flag >0 else 'No'}")
            


if __name__ == "__main__":
    main()
