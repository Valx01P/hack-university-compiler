# Maps

C++ has two maps. `std::map` keeps keys sorted (a balanced tree, O(log n)), and `std::unordered_map` is a hash table (O(1) average, no order). The one thing to know first: `m[key]` *inserts* a default value when the key is missing.

### Create

```cpp
#include <map>
#include <unordered_map>
#include <string>
#include <vector>

std::map<std::string, int> ages = {{"ana", 31}, {"bo", 25}};
std::unordered_map<std::string, int> counts;
std::cout << counts.size() << '\n';             // 0, empty
std::map<int, std::vector<std::string>> groups; // value can be any type
```

### Add and update

```cpp harness
#include <bits/stdc++.h>
using namespace std;

int main() {
    std::map<std::string, int> ages = {{"ana", 31}, {"bo", 25}};
    std::unordered_map<std::string, int> counts;
    {{code}}
    for (const auto& [k, v] : ages) std::cout << k << '=' << v << ' ';
    std::cout << '\n' << counts["x"] << '\n';
}
```

```cpp
ages["cy"] = 40;                 // insert or overwrite
ages.insert({"dee", 22});        // only inserts if the key is new
ages.emplace("eve", 28);         // same, builds the pair in place
ages.insert_or_assign("ana", 32); // insert or overwrite (C++17)
ages.try_emplace("bo", 99);      // key exists, so nothing happens (C++17)
counts["x"]++;                   // missing key starts at 0, now 1
```

### Access and check

```cpp harness
#include <bits/stdc++.h>
using namespace std;

int main() {
    std::map<std::string, int> ages = {{"ana", 32}, {"bo", 25}, {"cy", 40}, {"dee", 22}, {"eve", 28}};
    {{code}}
}
```

```cpp
#include <iostream>

std::cout << std::boolalpha;
std::cout << ages["ana"] << '\n';        // 32, but inserts 0 if "ana" is missing
std::cout << ages.at("bo") << '\n';      // 25, throws std::out_of_range if missing

std::cout << ages.contains("cy") << '\n';   // true, is the key there (C++20)
std::cout << ages.count("cy") << '\n';      // 1 if present, 0 if not, the test before C++20

auto it = ages.find("zed");              // look up without inserting
if (it != ages.end()) {
    std::cout << it->first << ' ' << it->second;
}

std::cout << ages.size() << '\n';        // 5
std::cout << ages.empty() << '\n';       // false
```

### Remove

```cpp harness
#include <bits/stdc++.h>
using namespace std;

int main() {
    std::map<std::string, int> ages = {{"ana", 32}, {"bo", 25}, {"cy", 40}, {"dee", 22}, {"eve", 28}};
    {{code}}
    std::cout << ages.size() << '\n';
}
```

```cpp
ages.erase("dee");   // by key, returns how many were removed (0 or 1)
ages.erase(ages.begin()); // by iterator
ages.clear();        // remove everything
```

### Loop

```cpp
#include <print>

std::map<std::string, int> stock = {{"pear", 3}, {"apple", 5}};

for (const auto& [name, qty] : stock) {   // structured bindings (C++17)
    std::cout << name << ": " << qty << '\n';
}
// apple: 5
// pear: 3      (std::map is sorted by key)

for (auto& [name, qty] : stock) qty *= 2; // auto& to modify values
std::println("{}", stock);                // {"apple": 10, "pear": 6}, the whole map (C++23)

for (const auto& kv : stock) {            // before C++17: each entry is a pair
    std::cout << kv.first << '=' << kv.second << ' ';   // apple=10 pear=6
}
```

### Count things in a loop

```cpp
std::string text = "banana";
std::map<char, int> freq;
for (char c : text) freq[c]++;
for (const auto& [c, n] : freq) std::cout << c << '=' << n << ' ';
// a=3 b=1 n=2
```

### Value to index in one pass: two sum

```cpp
std::vector<int> nums = {2, 7, 11, 15};
int target = 9;
std::unordered_map<int, int> indexOf;            // value -> index
for (int i = 0; i < static_cast<int>(nums.size()); i++) {
    auto it = indexOf.find(target - nums[i]);    // seen the partner already?
    if (it != indexOf.end()) {
        std::cout << it->second << ' ' << i << '\n';   // 0 1
        break;
    }
    indexOf[nums[i]] = i;
}
```

### Group by a key: anagrams

```cpp
#include <algorithm>

std::vector<std::string> words = {"eat", "tea", "tan", "ate", "nat", "bat"};
std::map<std::string, std::vector<std::string>> groups;   // sorted letters -> words
for (const auto& w : words) {
    std::string key = w;
    std::sort(key.begin(), key.end());
    groups[key].push_back(w);    // [] starts an empty vector the first time
}
for (const auto& [key, list] : groups) {
    std::cout << key << ':';
    for (const auto& w : list) std::cout << ' ' << w;
    std::cout << '\n';
}
// abt: bat
// aet: eat tea ate
// ant: tan nat
```

### Erase while looping

```cpp harness
#include <bits/stdc++.h>
using namespace std;

int main() {
    std::map<std::string, int> stock = {{"pear", 3}, {"apple", 5}};
    {{code}}
    for (const auto& [name, qty] : stock) std::cout << name << ": " << qty << '\n';
}
```

```cpp
std::erase_if(stock, [](const auto& entry) {   // remove every entry that matches (C++20)
    return entry.second < 5;
});

for (auto it = stock.begin(); it != stock.end(); ) {   // the loop it replaces (C++98)
    if (it->second < 5) it = stock.erase(it); // erase returns the next iterator
    else ++it;
}
```

### Sort by value

A map is always ordered by key. To order by value, copy the entries into a vector of pairs and sort that.

```cpp harness
#include <bits/stdc++.h>
using namespace std;

int main() {
    {{code}}
}
```

```cpp
#include <algorithm>
#include <utility>

std::map<std::string, int> score = {{"ana", 7}, {"bo", 9}, {"cy", 4}};
std::vector<std::pair<std::string, int>> byScore(score.begin(), score.end());
std::sort(byScore.begin(), byScore.end(), [](const auto& a, const auto& b) {   // auto parameters (C++14)
    return a.second > b.second;          // highest first
});
for (const auto& [k, v] : byScore) std::cout << k << '=' << v << ' ';  // bo=9 ana=7 cy=4
```

### Sorted map extras

```cpp
#include <functional>  // std::greater

std::map<int, std::string> m = {{10, "a"}, {20, "b"}, {30, "c"}};
std::cout << m.begin()->first << '\n';           // 10, smallest key
std::cout << m.rbegin()->first << '\n';          // 30, largest key
std::cout << m.lower_bound(15)->first << '\n';   // 20, first key >= 15
std::cout << m.upper_bound(20)->first << '\n';   // 30, first key > 20

std::map<int, int, std::greater<int>> desc; // sorted largest first
```

### flat_map (C++23)

`std::flat_map` has the interface of `std::map` but keeps its sorted keys and its values in two vectors. That suits a map you fill once and read often, since an insert in the middle shifts every entry after it.

```cpp
#include <flat_map>

std::flat_map<std::string, int> stock = {{"pear", 3}, {"apple", 5}};
stock["kiwi"] = 7;
for (const auto& [name, qty] : stock) std::cout << name << '=' << qty << ' ';   // apple=5 kiwi=7 pear=3
std::cout << '\n' << std::boolalpha << stock.contains("pear") << '\n';          // true
```

| Call | Does |
|---|---|
| `m[k]` | get or insert default, returns a reference |
| `m.at(k)` | get, throws `std::out_of_range` if missing |
| `m.find(k)` | iterator to the entry, or `m.end()` |
| `m.contains(k)` | is the key there (C++20) |
| `m.count(k)` | 1 or 0 |
| `m.insert({k, v})` | add if the key is new |
| `m.insert_or_assign(k, v)` | add or overwrite (C++17) |
| `m.erase(k)` | remove by key |
| `std::erase_if(m, pred)` | remove every entry `pred` accepts (C++20) |
| `m.size()` / `m.empty()` | how many / is it empty |

### Gotchas

- Reading `m[k]` on a missing key adds it. Use `contains` or `find` to check without changing the map.
- `m[k]` doesn't compile on a `const` map. Use `at` or `find` there.
- `m.contains(k)` is C++20. Older code asks the same thing with `m.count(k)` or `m.find(k) != m.end()`.
- `std::unordered_map` has no order, so its loop order can look random. Use `std::map` when you print or need sorted keys.
