#include <bits/stdc++.h>
using namespace std;

int main() {
  int N;
  cin >> N;

  vector<int> vec(N);

  int sum = 0;
  for (int i = 0; i < N; i++) {
    cin >> vec.at(i);
    sum += vec.at(i);
  }

  int avg = 0;
  avg = sum / N;

  for (int i = 0; i < N; i++) {
    cout << std::abs(vec.at(i) - avg) << endl;
  }
}