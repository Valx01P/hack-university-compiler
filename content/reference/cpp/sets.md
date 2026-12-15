# Sets

A set holds each value once. `std::set` keeps values sorted (O(log n)), `std::unordered_set` is a hash set (O(1) average, no order). Adding a value that is already there does nothing.

### Create

```cpp
#include <set>
#include <unordered_set>
#include <string>
#include <vector>

std::set<int> s = {3, 1, 4, 1, 5};
for (int x : s) std::cout << x << ' ';      // 1 3 4 5
std::cout << '\n';
std::unordered_set<std::string> seen;
std::cout << seen.size() << '\n';           // 0, empty

std::vector<int> v = {2, 2, 7, 7, 9};
std::set<int> uniq(v.begin(), v.end());
for (int x : uniq) std::cout << x << ' ';   // 2 7 9
```

### Add and remove

```cpp harness
#include <bits/stdc++.h>
using namespace std;

int main() {
    std::set<int> s = {3, 1, 4, 1, 5};
    {{code}}
    std::cout << std::boolalpha << added << ' ' << s.size() << '\n';
}
```

```cpp
s.insert(9);
s.insert(3);                             // already there, no change
for (int x : s) std::cout << x << ' ';   // 1 3 4 5 9
std::cout << '\n';

auto [it, added] = s.insert(2);          // added is true if it was new (C++17)

s.erase(4);                              // by value, returns 1 if removed, 0 if not
std::erase_if(s, [](int x) { return x % 2 == 0; });   // every value that matches (C++20)
for (int x : s) std::cout << x << ' ';   // 1 3 5 9
std::cout << '\n';
s.clear();
```

### Check membership

```cpp
std::set<int> s = {1, 3, 5};
std::cout << std::boolalpha << s.contains(3) << '\n';   // true (C++20)
std::cout << s.count(3) << '\n';   // 1 if present, 0 if not, the test before C++20
if (s.find(4) == s.end()) { }      // not found
std::cout << s.size() << '\n';     // 3
```

### Loop

```cpp
#include <iostream>

std::set<std::string> tags = {"red", "blue", "green"};
for (const std::string& t : tags) {
    std::cout << t << ' ';
}
// blue green red   (sorted)
```

### Spot duplicates in a loop

```cpp
std::vector<int> nums = {4, 2, 4, 1, 2};
std::set<int> seen;
for (int n : nums) {
    if (!seen.insert(n).second) {   // .second is false when n was already in
        std::cout << "dup " << n << '\n';
    }
}
// dup 4
// dup 2
```

### Longest consecutive run with an unordered_set

Start counting only at a run's first number, the one whose `x - 1` is missing, so the whole loop is O(n).

```cpp
#include <algorithm>

std::vector<int> nums = {100, 4, 200, 1, 3, 2};
std::unordered_set<int> all(nums.begin(), nums.end());
int best = 0;
for (int x : all) {
    if (all.contains(x - 1)) continue;   // not the start of a run (contains is C++20)
    int len = 1;
    while (all.contains(x + len)) len++;
    best = std::max(best, len);
}
std::cout << best << '\n';            // 4, from 1 2 3 4
```

### Union, intersection, difference

These need sorted ranges, so use `std::set` (not `unordered_set`).

```cpp
#include <algorithm>
#include <iterator>

std::set<int> a = {1, 2, 3, 4};
std::set<int> b = {3, 4, 5};
std::set<int> out;

std::ranges::set_union(a, b, std::inserter(out, out.begin()));   // whole containers (C++20)
for (int x : out) std::cout << x << ' ';                  // 1 2 3 4 5
std::cout << '\n';
out.clear();
std::set_intersection(a.begin(), a.end(), b.begin(), b.end(),   // iterator pairs (C++98)
                      std::inserter(out, out.begin()));
for (int x : out) std::cout << x << ' ';                  // 3 4
std::cout << '\n';
out.clear();
std::set_difference(a.begin(), a.end(), b.begin(), b.end(),
                    std::inserter(out, out.begin()));
for (int x : out) std::cout << x << ' ';                  // 1 2
```

### Sorted set extras

```cpp
#include <print>

std::set<int> s = {10, 20, 30};
std::cout << *s.begin() << '\n';           // 10, smallest
std::cout << *s.rbegin() << '\n';          // 30, largest
std::cout << *s.lower_bound(15) << '\n';   // 20, first value >= 15
std::cout << *s.upper_bound(20) << '\n';   // 30, first value > 20

std::multiset<int> ms = {1, 1, 2};   // allows repeats
std::cout << ms.count(1) << '\n';    // 2
ms.erase(ms.find(1));                // removes one copy (erase(1) removes all)
std::println("{}", ms);              // {1, 2}, a whole set (C++23)
```

### flat_set (C++23)

`std::flat_set` is a sorted `std::vector` with the interface of `std::set`. That suits a set you fill once and read often, since an insert in the middle shifts every value after it.

```cpp
#include <flat_set>

std::flat_set<int> fs = {3, 1, 4, 1, 5};
fs.insert(2);
for (int x : fs) std::cout << x << ' ';                         // 1 2 3 4 5
std::cout << '\n' << std::boolalpha << fs.contains(4) << '\n';  // true
```

| Call | Does |
|---|---|
| `s.insert(x)` | add, returns `{iterator, bool added}` |
| `s.erase(x)` | remove by value |
| `s.contains(x)` | is it there (C++20) |
| `s.count(x)` | 1 or 0 (a count in a `multiset`) |
| `std::erase_if(s, pred)` | remove every value `pred` accepts (C++20) |
| `s.find(x)` | iterator, or `s.end()` |
| `s.size()` / `s.empty()` | how many / is it empty |
| `s.lower_bound(x)` | first element >= x (sorted sets only) |

### Gotchas

- You can't change an element in place (`*it = 5` won't compile). Erase it and insert the new value.
- `s.contains(x)` is C++20. Older code asks the same thing with `s.count(x)` or `s.find(x) != s.end()`.
- `std::unordered_set` loops in no useful order. Use `std::set` when you print the values.
- `std::set_union` and friends give wrong results on unsorted input, so they don't work on `unordered_set`.
