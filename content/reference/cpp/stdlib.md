# Standard Library

Beyond `vector`, `map`, and `set`, the standard library gives you ready-made stacks, queues, heaps, and a big set of algorithms. Since C++20 the `std::ranges` versions take the container itself. The older ones, which most existing code uses, take a pair of iterators (`v.begin(), v.end()`). Include the header for each one. `std::optional` is in Infinity, NaN, and nullptr.

### Stack, queue, deque

```cpp
#include <stack>
#include <queue>
#include <deque>

std::stack<int> st;
st.push(1); st.push(2);
std::cout << st.top() << '\n';    // 2, last in
st.pop();                         // removes it, returns nothing

std::queue<int> q;
q.push(1); q.push(2);
std::cout << q.front() << '\n';   // 1, first in
std::cout << q.back() << '\n';    // 2
q.pop();

std::deque<int> d = {2, 3};
d.push_front(1);                         // add at the front
d.push_back(4);                          // add at the back
d.pop_front();                           // remove the front
std::cout << d[0] << '\n';               // 2, random access like a vector
for (int x : d) std::cout << x << ' ';   // 2 3 4
```

### Priority queue (heap)

```cpp
#include <iostream>
#include <queue>
#include <vector>
#include <functional>

std::priority_queue<int> maxHeap;          // largest on top
for (int x : {5, 1, 8}) maxHeap.push(x);
std::cout << maxHeap.top() << '\n';        // 8

std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
for (int x : {5, 1, 8}) minHeap.push(x);
while (!minHeap.empty()) {
    std::cout << minHeap.top() << ' ';     // 1 5 8
    minHeap.pop();
}
```

### Algorithms

```cpp
#include <algorithm>
#include <functional>
#include <vector>

std::vector<int> v = {4, 1, 3, 1, 5};

std::sort(v.begin(), v.end());                      // smallest first
std::sort(v.begin(), v.end(), std::greater<int>()); // largest first
std::reverse(v.begin(), v.end());                   // flip the order
for (int x : v) std::cout << x << ' ';              // 1 1 3 4 5
std::cout << '\n';

int ones = std::count(v.begin(), v.end(), 1);
std::cout << ones << '\n';                          // 2

auto it = std::find(v.begin(), v.end(), 3);
if (it != v.end()) {
    int index = it - v.begin();
    std::cout << index << '\n';                     // 2
}

bool anyEven = std::any_of(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
std::cout << std::boolalpha << anyEven << '\n';     // true

auto lb = std::lower_bound(v.begin(), v.end(), 2);  // v is sorted: first element >= 2
int pos = lb - v.begin();
std::cout << pos << '\n';                           // 2, where 2 would go
```

Sum, min, and max of a range (`std::accumulate`, `std::max_element`) are in Built-in Functions.

### Ranges algorithms and views (C++20)

Every algorithm above has a `std::ranges` twin that takes the container. A view is a lazy step you chain with `|`, and nothing runs until you loop over it.

```cpp
#include <algorithm>
#include <functional>
#include <ranges>
#include <string>
#include <vector>

std::vector<int> v = {4, 1, 3, 1, 5};
std::ranges::sort(v);                                       // no begin() and end()
std::cout << std::ranges::count(v, 1) << ' ' << std::ranges::max(v) << '\n';   // 2 5
std::cout << std::boolalpha << std::ranges::any_of(v, [](int x) { return x > 4; }) << '\n';   // true
std::cout << std::ranges::find(v, 3) - v.begin() << '\n';   // 2, the index of 3

std::vector<std::string> words = {"kiwi", "fig", "banana"};
std::ranges::sort(words, {}, &std::string::size);           // by a key, here the length: a projection
for (const auto& w : words) std::cout << w << ' ';          // fig kiwi banana
std::cout << '\n';

auto evenSquares = v | std::views::filter([](int x) { return x % 2 == 0; })
                     | std::views::transform([](int x) { return x * x; });
for (int x : evenSquares) std::cout << x << ' ';            // 16
std::cout << '\n';
for (int x : v | std::views::drop(1) | std::views::take(3)) std::cout << x << ' ';   // 1 3 4
std::cout << '\n';
auto doubled = v | std::views::transform([](int x) { return x * 2; }) | std::ranges::to<std::vector>();   // (C++23)
std::cout << doubled.size() << ' ' << doubled.back() << '\n';                        // 5 10
std::cout << std::ranges::fold_left(v, 0, std::plus<>()) << '\n';                    // 14, the sum (C++23)
```

| Call | Does |
|---|---|
| `std::sort(b, e, cmp)` | sort, optional comparator |
| `std::stable_sort(b, e, cmp)` | sort, equal items keep their order |
| `std::reverse(b, e)` | reverse in place |
| `std::find(b, e, x)` / `std::find_if(b, e, f)` | iterator to the first match, or `e` |
| `std::count(b, e, x)` / `std::count_if(b, e, f)` | how many match |
| `std::iota(b, e, start)` | fill with start, start+1, ... (`<numeric>`) |
| `std::fill(b, e, x)` | set every element to `x` |
| `std::binary_search(b, e, x)` | true if `x` is in a sorted range |
| `std::lower_bound(b, e, x)` | first element >= `x` in a sorted range |
| `std::all_of` / `std::any_of` / `std::none_of` | test a predicate on every element |
| `std::next_permutation(b, e)` | next ordering, false after the last one |
| `std::ranges::sort(v)`, `std::ranges::find(v, x)`, ... | the same algorithms on a whole container (C++20) |
| `std::views::filter(f)` / `std::views::transform(f)` | lazy filter / map, chained with `\|` (C++20) |
| `std::ranges::to<std::vector>()` | collect a view into a container (C++23) |
| `std::erase(v, x)` / `std::erase_if(v, f)` | remove every match from a container (C++20) |

### Remove duplicates and filter

```cpp harness
#include <bits/stdc++.h>
using namespace std;

template <typename T>
void show(const std::vector<T>& xs) {
    for (const auto& x : xs) std::cout << x << ' ';
    std::cout << '\n';
}

int main() {
    {{code}}
}
```

```cpp
std::vector<int> v = {3, 1, 3, 2, 1, 6};
std::sort(v.begin(), v.end());                       // puts repeats side by side
v.erase(std::unique(v.begin(), v.end()), v.end());
for (int x : v) std::cout << x << ' ';               // 1 2 3 6
std::cout << '\n';

std::erase_if(v, [](int x) { return x > 5; });       // drop every match (C++20)
for (int x : v) std::cout << x << ' ';               // 1 2 3
std::cout << '\n';

// before C++20, the erase-remove idiom: drop every even number
v.erase(std::remove_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; }),
        v.end());
for (int x : v) std::cout << x << ' ';               // 1 3
```

### Transform

```cpp harness
#include <bits/stdc++.h>
using namespace std;

template <typename T>
void show(const std::vector<T>& xs) {
    for (const auto& x : xs) std::cout << x << ' ';
    std::cout << '\n';
}

int main() {
    {{code}}
}
```

```cpp
std::vector<int> v = {1, 2, 3};
std::vector<int> sq(v.size());
std::transform(v.begin(), v.end(), sq.begin(), [](int x) { return x * x; });
for (int x : sq) std::cout << x << ' ';   // 1 4 9
```

### Random numbers

```cpp
#include <random>

std::mt19937 rng(42);                          // fixed seed, same numbers every run
std::uniform_int_distribution<int> die(1, 6);  // inclusive range
for (int i = 0; i < 3; i++) {
    std::cout << die(rng) << ' ';
}
std::uniform_real_distribution<double> unit(0.0, 1.0);
double r = unit(rng);
// std::mt19937 rng(std::random_device{}()); for different numbers each run
```

### Timing code

```cpp
#include <chrono>

auto start = std::chrono::steady_clock::now();
// ... work ...
auto end = std::chrono::steady_clock::now();
auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(end - start).count();
std::cout << ms << " ms\n";   // the time it took, varies by run
```

### Gotchas

- `pop()` on a stack, queue, or heap returns nothing. Read `top()` or `front()` first.
- `std::remove` and `std::unique` don't shrink the vector. Pair them with `erase`, or call `std::erase_if` (C++20).
- `std::lower_bound` and `std::binary_search` need a sorted range. On unsorted data they give wrong answers silently.
- `std::priority_queue` is a max-heap by default. Use `std::greater<int>` for a min-heap.
