# Looping Over Arrays

Use the range-based `for (int x : v)` when you only need the values, and an index loop when you need the position too. Both work on `std::vector`, `std::array`, and plain C arrays.

### Index loop

```cpp
#include <iostream>
#include <string>
#include <vector>

std::vector<int> v = {4, 7, 1, 9};
for (std::size_t i = 0; i < v.size(); i++) {
    std::cout << i << ':' << v[i] << ' ';     // 0:4 1:7 2:1 3:9
}
std::cout << '\n';
for (auto i = 0uz; i < v.size(); i++) { }     // 0uz is a std::size_t literal (C++23)
for (auto i = std::ssize(v) - 1; i >= 0; i--) std::cout << v[i] << ' ';   // 9 1 7 4, std::ssize is signed (C++20)
```

### Range-based loop

```cpp harness
#include <bits/stdc++.h>

int main() {
    std::vector<int> v = {4, 7, 1, 9};
    {{code}}
    std::cout << '\n';
    return 0;
}
```

```cpp
for (int x : v) {
    std::cout << x << ' ';                    // 4 7 1 9
}
std::cout << '\n';

for (int& x : v) {
    x += 1;                                   // changes v itself
}
for (int x : v) std::cout << x << ' ';        // 5 8 2 10

std::vector<std::string> names = {"ann", "bo"};
for (const std::string& n : names) { }        // const& skips copying each string
```

### while loop

```cpp harness
#include <bits/stdc++.h>

int main() {
    std::vector<int> v = {4, 7, 1, 9};
    {{code}}
    std::cout << '\n';
    return 0;
}
```

```cpp
std::size_t i = 0;
while (i < v.size()) {
    std::cout << v[i] << ' ';                 // 4 7 1 9
    i++;
}
```

### Iterators

```cpp harness
#include <bits/stdc++.h>

int main() {
    std::vector<int> v = {4, 7, 1, 9};
    {{code}}
    std::cout << '\n';
    return 0;
}
```

```cpp
for (auto it = v.begin(); it != v.end(); ++it) {
    std::cout << *it << ' ';                  // 4 7 1 9
}
```

### Index and value, two vectors, backwards

`std::views::enumerate` gives the index with each value. Before C++23, keep a counter or use the index loop.

```cpp harness
#include <bits/stdc++.h>

int main() {
    std::vector<int> v = {4, 7, 1, 9};
    {{code}}
    std::cout << '\n';
    return 0;
}
```

```cpp
#include <ranges>

for (auto [i, x] : std::views::enumerate(v)) {
    std::cout << i << '=' << x << ' ';        // 0=4 1=7 2=1 3=9 (C++23)
}
std::cout << '\n';
std::vector<std::string> names = {"ann", "bo", "cy", "dee"};
for (auto [name, x] : std::views::zip(names, v)) {
    std::cout << name << '=' << x << ' ';     // ann=4 bo=7 cy=1 dee=9, two vectors in step (C++23)
}
std::cout << '\n';
for (int x : std::views::reverse(v)) std::cout << x << ' ';   // 9 1 7 4, backwards (C++20)
std::cout << '\n';

int idx = 0;                                  // a counter beside the loop (C++98)
for (int x : v) {
    std::cout << idx << '=' << x << ' ';      // 0=4 1=7 2=1 3=9
    idx++;
}
```


### C arrays

```cpp
#include <iterator>   // std::size

int arr[] = {2, 4, 6};
for (int x : arr) {
    std::cout << x << ' ';                    // 2 4 6
}
for (std::size_t j = 0; j < std::size(arr); j++) {   // std::size (C++17)
    std::cout << arr[j] << ' ';               // 2 4 6
}
```

### Sum, max, count in one pass

```cpp
std::vector<int> v = {4, 7, 1, 9};
int sum = 0, best = v[0], evens = 0;
for (int x : v) {
    sum += x;
    if (x > best) best = x;
    if (x % 2 == 0) evens++;
}
std::cout << sum << ' ' << best << ' ' << evens << '\n';   // 21 9 1
```

### Filter into a new vector

```cpp harness
#include <bits/stdc++.h>

int main() {
    std::vector<int> v = {4, 7, 1, 9};
    {{code}}
    std::cout << '\n';
    return 0;
}
```

```cpp
std::vector<int> big;
for (int x : v) {
    if (x > 3) big.push_back(x);
}
for (int x : big) std::cout << x << ' ';      // 4 7 9
auto kept = v | std::views::filter([](int x) { return x > 3; }) | std::ranges::to<std::vector>();   // as a pipeline (C++23)
std::cout << '\n' << kept.size() << '\n';     // 3
```

### Print with separators

```cpp harness
#include <bits/stdc++.h>

int main() {
    std::vector<int> v = {4, 7, 1, 9};
    {{code}}
    std::cout << '\n';
    return 0;
}
```

```cpp
#include <print>

std::println("{}", v);                        // [4, 7, 1, 9] (C++23)
std::println("{:n}", v);                      // 4, 7, 1, 9
for (std::size_t k = 0; k < v.size(); k++) {  // by hand (C++98)
    if (k > 0) std::cout << ", ";
    std::cout << v[k];                        // 4, 7, 1, 9
}
```

### Find the first match

```cpp harness
#include <bits/stdc++.h>

int main() {
    std::vector<int> v = {4, 7, 1, 9};
    {{code}}
    return 0;
}
```

```cpp
int pos = -1;
for (int k = 0; k < (int)v.size(); k++) {
    if (v[k] == 1) {
        pos = k;
        break;
    }
}
std::cout << "pos is " << pos << '\n';   // pos is 2
auto it = std::ranges::find(v, 1);       // from <algorithm> (C++20), v.end() when missing
std::cout << "pos is " << it - v.begin() << '\n';   // pos is 2
```

### Remove while looping

```cpp
std::vector<int> e = {1, 2, 3, 4, 5, 6};
std::erase_if(e, [](int x) { return x % 2 == 0; });   // one call (C++20)
for (int x : e) std::cout << x << ' ';        // 1 3 5
std::cout << '\n';

std::vector<int> w = {1, 2, 3, 4, 5, 6};      // by hand (C++98)
for (std::size_t k = 0; k < w.size(); ) {
    if (w[k] % 2 == 0) {
        w.erase(w.begin() + k);               // do not advance after erase
    } else {
        k++;
    }
}
for (int x : w) std::cout << x << ' ';        // 1 3 5
```

The one call before C++20, the erase-remove idiom, is in Standard Library.

| Loop | Use when |
|---|---|
| `for (int x : v)` | read each value |
| `for (int& x : v)` | change each value |
| `for (const auto& x : v)` | read big items (strings, vectors) |
| `for (std::size_t i = 0; i < v.size(); i++)` | you need the index |
| `for (auto [i, x] : std::views::enumerate(v))` | index and value (C++23) |
| `for (auto [a, b] : std::views::zip(v, w))` | two containers in step (C++23) |
| `while (i < v.size())` | the step varies or you stop early |

### Gotchas

- `for (int x : v) x = 0;` changes copies. Write `int& x` to change `v`.
- Erasing or `push_back` inside a range-based loop breaks it. Use an index loop or `std::erase_if`.
- A C array passed to a function decays to a pointer, so range-for and `std::size` no longer work there. Take a `std::span<int>` (C++20) or pass a `std::vector`.
