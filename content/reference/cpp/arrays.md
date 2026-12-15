# Vectors and Arrays

Reach for `std::vector` from `<vector>`: a dynamic array that grows as you `push_back`. Fixed-size options are `std::array` from `<array>` and the plain C array `int a[5]`, whose size never changes.

### Create a vector

```cpp
#include <string>
#include <vector>

std::vector<int> empty;
std::cout << empty.size() << '\n';           // 0
std::vector<int> v = {3, 1, 4};
for (int x : v) std::cout << x << ' ';       // 3 1 4
std::cout << '\n';
std::vector<int> zeros(5);
for (int x : zeros) std::cout << x << ' ';   // 0 0 0 0 0
std::cout << '\n';
std::vector<int> sevens(3, 7);
for (int x : sevens) std::cout << x << ' ';  // 7 7 7
std::vector<std::string> names = {"ann", "bo"};
std::vector<int> copy = v;                   // a full, independent copy
```

### Add and remove

```cpp
std::vector<int> v = {3, 1, 4};
v.push_back(5);                         // adds to the end
v.insert(v.begin(), 9);                 // inserts at the front
v.insert(v.begin() + 2, 8);             // inserts at index 2
for (int x : v) std::cout << x << ' ';  // 9 3 8 1 4 5
std::cout << '\n';
v.pop_back();                           // removes the last
v.erase(v.begin());                     // removes the first
v.erase(v.begin() + 1);                 // removes index 1
for (int x : v) std::cout << x << ' ';  // 3 1 4
std::cout << '\n';
v.erase(v.begin(), v.begin() + 2);      // removes indexes 0 and 1
for (int x : v) std::cout << x << ' ';  // 4
std::cout << '\n';
v.clear();                              // removes everything
v.resize(3);                            // sets the length
for (int x : v) std::cout << x << ' ';  // 0 0 0
std::cout << '\n';

std::vector<int> w = {1, 2, 1, 5, 6};
std::erase(w, 1);                       // removes every 1 (C++20)
std::erase_if(w, [](int x) { return x > 5; });   // removes every match (C++20)
for (int x : w) std::cout << x << ' ';  // 2 5
```

### Access

```cpp
#include <iostream>

std::vector<int> v = {3, 1, 4};
std::cout << v[0] << '\n';                         // 3, no bounds check
std::cout << v.at(1) << '\n';                      // 1, throws std::out_of_range if bad
std::cout << v.front() << ' ' << v.back() << '\n'; // 3 4
std::cout << v.size() << ' ' << v.empty() << '\n'; // 3 0
v[2] = 10;
for (int x : v) std::cout << x << ' ';             // 3 1 10
```

### Sort and search

`std::ranges` algorithms (C++20) take the whole container. The older forms take a `begin()` and `end()` pair, which is what most existing code has.

```cpp
#include <algorithm>    // sort, find, count, reverse
#include <functional>   // std::greater

std::vector<int> r = {5, 2, 8, 2};
std::ranges::sort(r);                                    // (C++20)
for (int x : r) std::cout << x << ' ';                   // 2 2 5 8
std::cout << '\n';
std::ranges::sort(r, std::greater<int>());               // largest first
std::cout << r[0] << ' ' << std::ranges::count(r, 2) << '\n';       // 8 2
std::cout << std::ranges::find(r, 5) - r.begin() << '\n';           // 1, the index of 5
std::cout << std::boolalpha << std::ranges::contains(r, 9) << '\n'; // false (C++23)

std::vector<int> v = {5, 2, 8, 2};
std::sort(v.begin(), v.end());                           // the iterator forms (C++98)
for (int x : v) std::cout << x << ' ';                   // 2 2 5 8
std::cout << '\n';
std::sort(v.begin(), v.end(), std::greater<int>());
for (int x : v) std::cout << x << ' ';                   // 8 5 2 2
std::cout << '\n';
std::reverse(v.begin(), v.end());
for (int x : v) std::cout << x << ' ';                   // 2 2 5 8
std::cout << '\n';

auto it = std::find(v.begin(), v.end(), 5);
if (it != v.end()) {
    std::cout << "at index " << (it - v.begin()) << '\n';  // at index 2
}
std::cout << std::count(v.begin(), v.end(), 2) << '\n';  // 2
```

More algorithms (`unique`, `remove_if`, `transform`) are in Standard Library, and comparators are in Sorting and Comparators.

### Sum, min, max, fill, assign

```cpp
#include <algorithm>    // max_element, std::ranges::max, std::ranges::fold_left
#include <functional>   // std::plus
#include <numeric>      // accumulate, iota

std::vector<int> v = {4, 9, 2, 7};
std::cout << std::accumulate(v.begin(), v.end(), 0) << '\n';     // 22, the sum
std::cout << std::accumulate(v.begin(), v.end(), 0LL) << '\n';   // 22, summed in long long
std::cout << *std::max_element(v.begin(), v.end()) << '\n';      // 9
std::cout << std::ranges::max(v) << ' ' << std::ranges::min(v) << '\n';   // 9 2, the values themselves (C++20)
std::cout << std::ranges::fold_left(v, 0, std::plus<>()) << '\n';         // 22, the sum again (C++23)
std::cout << (std::min_element(v.begin(), v.end()) - v.begin()) << '\n';   // 2, the index of the min
std::fill(v.begin(), v.end(), -1);
for (int x : v) std::cout << x << ' ';                           // -1 -1 -1 -1
std::cout << '\n';
v.assign(3, 0);                                                  // replace it all with three 0s
v.resize(5, 7);                                                  // grow, the new slots are 7
for (int x : v) std::cout << x << ' ';                           // 0 0 0 7 7
std::cout << '\n';
std::vector<int> idx(4);
std::iota(idx.begin(), idx.end(), 0);
for (int x : idx) std::cout << x << ' ';                         // 0 1 2 3
```

### Use it in a loop

```cpp
std::vector<int> squares;
for (int i = 1; i <= 4; i++) {
    squares.push_back(i * i);
}
for (int s : squares) {
    std::cout << s << ' ';        // 1 4 9 16
}
```

### std::array and C arrays

```cpp
#include <array>
#include <iterator>   // std::size, std::begin, std::end

std::array<int, 3> arr = {1, 2, 3};             // size is part of the type
std::cout << arr.size() << '\n';                // 3
arr.fill(0);
for (int x : arr) std::cout << x << ' ';        // 0 0 0
std::cout << '\n';

int c[5] = {1, 2, 3};
for (int x : c) std::cout << x << ' ';          // 1 2 3 0 0, the rest are 0
std::cout << '\n';
int d[4] = {};                                  // all zeros
std::cout << std::size(c) << '\n';              // 5 (C++17)
std::cout << sizeof(c) / sizeof(c[0]) << '\n';  // 5, the old way
std::vector<int> fromC(std::begin(c), std::end(c));  // C array to vector
```

### std::span: one parameter for any array (C++20)

A `std::span` is a pointer and a length: a view of a vector, a `std::array`, or a C array that copies nothing.

```cpp
#include <span>

int total(std::span<const int> xs) {
    int sum = 0;
    for (int x : xs) sum += x;
    return sum;
}

std::vector<int> v = {4, 7, 1, 9};
int c[] = {2, 4, 6};
std::cout << total(v) << ' ' << total(c) << '\n';         // 21 12
std::cout << total(std::span(v).subspan(1, 2)) << '\n';   // 8, a slice: 2 items from index 1
std::span<int> all = v;
all[0] = 40;                                              // writes through to v
std::cout << v[0] << ' ' << all.size() << '\n';           // 40 4
```

| Call | Does |
|---|---|
| `v.push_back(x)` | add to the end |
| `v.emplace_back(args)` | build a new element in place at the end |
| `v.pop_back()` | remove the last (returns nothing) |
| `v.insert(v.begin() + i, x)` | insert at index `i` |
| `v.erase(v.begin() + i)` | remove index `i` |
| `std::erase(v, x)` / `std::erase_if(v, pred)` | remove every match (C++20) |
| `v.size()` / `v.empty()` | count / is it empty |
| `v.front()` / `v.back()` | first / last element |
| `v.clear()` / `v.resize(n)` | empty it / set its length |
| `v.reserve(n)` | make room for `n` without changing the size |
| `std::ssize(v)` | the size as a signed number (C++20) |
| `a == b` | same length and elements |

### Gotchas

- `v[i]` with a bad index is undefined behavior, not an error. Use `v.at(i)` when you want the check.
- `std::vector<int> v(5)` is five zeros, `std::vector<int> v{5}` is one element, 5.
- `v.size()` is unsigned, so `v.size() - 1` on an empty vector is a huge number, not -1. `std::ssize(v) - 1` (C++20) is -1.
- `std::cout << v` doesn't compile. Print the elements in a loop, or the whole vector with `std::println("{}", v)` (C++23).
