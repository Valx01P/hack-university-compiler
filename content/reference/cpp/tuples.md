# Tuples and Pairs

`std::pair` holds two values (`.first`, `.second`) and `std::tuple` holds any fixed number. Both are fixed size and can mix types. Unpack either one with structured bindings (C++17): `auto [a, b] = p;`.

### Pair

```cpp
#include <utility>
#include <string>

std::pair<std::string, int> p = {"ana", 31};
auto q = std::make_pair("bo", 25);   // type deduced
std::pair r("cy", 40);               // the types are deduced from the arguments (C++17)

std::cout << p.first << '\n';    // ana
std::cout << p.second << '\n';   // 31
p.second = 32;                   // members are writable
```

### Tuple

```cpp
#include <print>
#include <tuple>

std::tuple<std::string, int, double> t = {"ana", 31, 1.68};
auto u = std::make_tuple(1, 'x', true);

std::cout << std::get<0>(t) << '\n';     // ana
std::get<2>(t) = 1.70;                   // write by index
std::cout << std::get<int>(t) << '\n';   // 31, by type, only if the type appears once (C++14)
std::cout << std::tuple_size_v<decltype(t)> << '\n';   // 3 (C++17)
std::println("{} {}", t, u);             // ("ana", 31, 1.7) (1, 'x', true), a whole tuple or pair (C++23)
```

### Unpack

```cpp harness
#include <bits/stdc++.h>
using namespace std;

int main() {
    std::pair<std::string, int> p = {"ana", 31};
    std::tuple<std::string, int, double> t = {"ana", 31, 1.68};
    {{code}}
    a2 = 32;
    std::cout << name << ' ' << age << ' ' << p.second << '\n';
    std::cout << who << ' ' << years << ' ' << height << '\n';
}
```

```cpp
auto [name, age] = p;                 // structured bindings: new names, copies (C++17)
auto& [n2, a2] = p;                   // references, edits change p
auto [who, years, height] = t;

std::string first;                    // before C++17: declare, then std::tie (C++11)
int second;
std::tie(first, second) = p;
std::cout << first << ' ' << second << '\n';   // ana 31
```

More on `std::tie` is in Multiple Assignment. Returning several values from a function is in Functions.

### Use it in a loop

```cpp
#include <iostream>
#include <map>
#include <vector>

std::vector<std::pair<std::string, int>> scores = {{"ana", 90}, {"bo", 75}};
scores.push_back({"cy", 82});
scores.emplace_back("dee", 60);

for (const auto& [name, score] : scores) {   // (C++17)
    std::cout << name << ' ' << score << '\n';
}

// Looping a std::map gives you pairs too
std::map<std::string, int> ages = {{"ana", 31}, {"bo", 25}};
for (const auto& kv : ages) {         // before C++17: .first and .second
    std::cout << kv.first << '=' << kv.second << '\n';
}
```

### Compare and sort

Pairs and tuples compare element by element, left to right. That makes sorting by several keys easy.

```cpp harness
#include <bits/stdc++.h>
using namespace std;

int main() {
    std::vector<std::pair<std::string, int>> scores = {{"ana", 90}, {"bo", 75}, {"cy", 82}, {"dee", 60}};
    {{code}}
    std::cout << '\n';
    for (const auto& [name, score] : scores) std::cout << name << ' ' << score << '\n';
}
```

```cpp
#include <algorithm>

std::cout << std::boolalpha;
std::pair<int, int> a = {1, 5}, b = {1, 7};
std::cout << (a < b) << '\n';    // true (first equal, then 5 < 7)
std::cout << (a == b) << '\n';   // false

std::vector<std::pair<int, std::string>> v = {{2, "b"}, {1, "z"}, {2, "a"}};
std::sort(v.begin(), v.end());
for (const auto& [k, s] : v) std::cout << k << s << ' ';   // 1z 2a 2b

// sort by score descending, then name ascending
std::sort(scores.begin(), scores.end(), [](const auto& x, const auto& y) {   // auto parameters (C++14)
    return std::make_tuple(-x.second, x.first) < std::make_tuple(-y.second, y.first);
});
```

| Call | Does |
|---|---|
| `std::make_pair(a, b)` | build a pair |
| `std::make_tuple(a, b, c)` | build a tuple |
| `std::get<i>(t)` | element `i` (a compile-time number) |
| `auto [x, y] = t` | unpack into new variables (C++17) |
| `std::tie(x, y) = t` | unpack into existing variables |
| `std::tuple_size_v<T>` | number of elements (C++17) |

### Gotchas

- The index in `std::get<i>` must be a constant. You can't loop over a tuple with a normal `for` and `std::get<i>`.
- `auto [a, b] = p` copies. Write `auto& [a, b]` to change the original.
- `std::make_pair("bo", 25)` makes a `pair<const char*, int>`, not a `std::string`. Spell out the type when that matters.
- For more than three fields, a small `struct` with named members reads better than `std::get<3>`.
