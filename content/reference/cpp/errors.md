# Errors and Exceptions

C++ has `try` / `catch` / `throw`. The standard exceptions live in `<stdexcept>` and all derive from `std::exception`, whose `what()` returns the message. Many errors are *not* exceptions though: out-of-bounds `v[i]`, dividing by zero, and null pointers are undefined behavior and just crash or give garbage.

### Throw and catch

```cpp
#include <iostream>
#include <stdexcept>

double divide(double a, double b) {
    if (b == 0) throw std::invalid_argument("divide by zero");
    return a / b;
}

try {
    divide(1, 0);
    std::cout << "not reached\n";
} catch (const std::invalid_argument& e) {
    std::cout << "error: " << e.what() << '\n';   // error: divide by zero
}
```

### Several catch blocks

The first matching `catch` wins, so put specific types before general ones.

```cpp
#include <vector>
#include <string>

try {
    std::vector<int> v = {1, 2, 3};
    v.at(10);                          // throws std::out_of_range
} catch (const std::out_of_range& e) {
    std::cout << "bad index\n";
} catch (const std::exception& e) {    // any standard exception
    std::cout << e.what() << '\n';
} catch (...) {                        // anything at all
    std::cout << "unknown error\n";
}
```

### Standard exceptions

| Type | Thrown by or used for |
|---|---|
| `std::out_of_range` | `v.at(i)`, `m.at(k)`, `s.substr(pos)` with a bad position |
| `std::invalid_argument` | `std::stoi("abc")`, bad arguments in your own code |
| `std::runtime_error` | general errors only known at run time |
| `std::logic_error` | bugs, broken preconditions |
| `std::bad_alloc` | `new` ran out of memory (`<new>`) |
| `std::exception` | base of all of the above (`<exception>`) |

### Your own exception type

```cpp
#include <string>

class InsufficientFunds : public std::runtime_error {
public:
    explicit InsufficientFunds(double need)
        : std::runtime_error("need " + std::to_string(need) + " more") {}
};

try {
    throw InsufficientFunds(25);
} catch (const std::runtime_error& e) {   // a base type catches it too
    std::cout << e.what() << '\n';        // need 25.000000 more
}
```

### Rethrow

```cpp
try {
    try {
        throw std::runtime_error("disk full");
    } catch (const std::exception& e) {
        std::cout << "logging: " << e.what() << '\n';
        throw;                              // rethrow the same exception
    }
} catch (const std::exception& e) {
    std::cout << "handled: " << e.what() << '\n';
}
```

### Use it in a loop: skip bad input

```cpp
std::vector<std::string> raw = {"12", "abc", "7", "99999999999"};
int sum = 0;
for (const std::string& s : raw) {
    try {
        sum += std::stoi(s);
    } catch (const std::invalid_argument&) {
        std::cout << "skip " << s << " (not a number)\n";
    } catch (const std::out_of_range&) {
        std::cout << "skip " << s << " (too big)\n";
    }
}
std::cout << "sum = " << sum << '\n';   // sum = 19
```

### Errors without exceptions

```cpp
#include <cassert>
#include <optional>

std::optional<int> parse(const std::string& s) {   // empty means "failed" (C++17)
    try { return std::stoi(s); }
    catch (...) { return std::nullopt; }
}

if (auto n = parse("42")) std::cout << *n << '\n';   // 42
std::cout << parse("abc").value_or(-1) << '\n';      // -1
auto twice = parse("21").transform([](int n) { return n * 2; });   // runs only when there is a value (C++23)
std::cout << twice.value_or(-1) << '\n';             // 42

int sum = 19;
assert(sum >= 0);    // aborts with a message if false (debug check)
```

### Errors as values: std::expected (C++23)

A `std::expected<T, E>` holds either the value or the error that explains why there is none. The caller has to look before using it, and nothing is thrown.

```cpp
#include <expected>
#include <string>

std::expected<int, std::string> parseAge(const std::string& s) {
    try {
        int n = std::stoi(s);
        if (n < 0) return std::unexpected("negative");   // the error side
        return n;                                        // the value side
    } catch (const std::exception&) {
        return std::unexpected("not a number");
    }
}

if (auto age = parseAge("42")) std::cout << *age << '\n';    // 42
auto bad = parseAge("abc");
std::cout << bad.has_value() << ' ' << bad.error() << '\n';  // 0 not a number
std::cout << parseAge("-5").value_or(0) << '\n';             // 0

auto adult = parseAge("7")
    .transform([](int n) { return n + 1; })                                  // runs only on a value
    .and_then([](int n) -> std::expected<int, std::string> {                 // a step that can fail too
        if (n < 18) return std::unexpected("too young");
        return n;
    });
std::cout << adult.error() << '\n';                          // too young
```

| Call | Does |
|---|---|
| `if (r)`, `r.has_value()` | is there a value |
| `*r`, `r.value()` | the value (`value()` throws `std::bad_expected_access` on an error) |
| `r.error()` | the error |
| `r.value_or(d)` | the value, or `d` on an error |
| `r.transform(f)` | apply `f` to the value, pass an error through |
| `r.and_then(f)` | chain a step that returns an `expected` itself |
| `r.or_else(f)` | handle the error, return an `expected` |

`std::optional` has `transform`, `and_then`, and `or_else` too (C++23).

`noexcept` on a function promises it never throws. If it does anyway, the program ends.

### Gotchas

- Catch by `const&` (`catch (const std::exception& e)`). Catching by value slices off your derived type.
- `v[i]` out of range does not throw. Use `v.at(i)` when you want an exception.
- Integer divide by zero is a crash (SIGFPE), not an exception you can catch.
- An uncaught exception ends the program with `terminate called after throwing an instance of ...`.
