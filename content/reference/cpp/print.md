# Printing

`std::println` from `<print>` (C++23) prints a line: a string with `{}` slots, then the values that fill them. Before C++23, and in most existing code, you stream values into `std::cout` with `<<`. There nothing adds a space or a newline for you, so you write `' '` and `'\n'` yourself.

### Print a line

```cpp
#include <iostream>
#include <print>

int main() {
    std::println("Hello, World!");          // adds the newline (C++23)
    std::println("{} is {}", "age", 42);    // age is 42
    std::print("no newline");               // std::print adds none
    std::println(" same line");             // no newline same line

    std::cout << "Hello, World!\n";         // the << form (C++98)
    std::cout << "Hello" << std::endl;      // newline + flush
}
```

### Chain values

```cpp
std::cout << "age" << ' ' << 42 << ' ' << 3.5 << '\n';  // age 42 3.5
std::cout << "no newline";
std::cout << " same line\n";                         // no newline same line
```

### Escapes and raw strings

```cpp
#include <print>

std::cout << "Line 1\nLine 2\n";
std::cout << "Tab\there\n";                       // Tab	here
std::cout << "Quote: \"hi\"\n";                   // Quote: "hi"
std::cout << R"(C:\path\no "escapes")" << '\n';   // C:\path\no "escapes"
std::println("{{}} and \\");                      // {} and \, braces are doubled in println
```

| Escape | Prints |
|---|---|
| `\n` | newline |
| `\t` | tab |
| `\\` | one backslash |
| `\"` | double quote |
| `\'` | single quote (in a `char`) |

### What different types print as

```cpp
#include <print>

std::cout << true << ' ' << false << '\n';          // 1 0
std::cout << std::boolalpha << true << '\n';        // true
std::cout << 'A' << ' ' << 'A' + 1 << '\n';         // A 66
std::cout << static_cast<char>('A' + 1) << '\n';    // B
std::cout << 1.0 << ' ' << 0.1 + 0.2 << '\n';       // 1 0.3
std::cout << 1234567.0 << '\n';                     // 1.23457e+06

std::println("{} {}", true, 'A' + 1);               // true 66 (C++23)
std::println("{} {}", 1.0, 0.1 + 0.2);              // 1 0.30000000000000004
std::println("{}", 1234567.0);                      // 1234567
```

`<<` prints doubles with 6 significant digits by default. `{}` prints as many digits as it takes to read the same double back. Printing Variables covers format specs, `std::setprecision`, and widths.

### Use it in a loop

```cpp
for (int i = 1; i <= 3; i++) {
    std::cout << i << ' ';
}
std::cout << '\n';  // 1 2 3

for (int i = 0; i < 4; i++) {
    if (i > 0) std::cout << ", ";
    std::cout << i;
}
std::cout << '\n';  // 0, 1, 2, 3
```

### A whole vector or map (C++23)

```cpp
#include <map>
#include <print>
#include <string>
#include <vector>

std::vector<int> v = {3, 1, 4};
std::println("{}", v);                           // [3, 1, 4]
std::map<std::string, int> ages = {{"ana", 31}, {"bo", 25}};
std::println("{}", ages);                        // {"ana": 31, "bo": 25}
```

`std::cout << v` doesn't compile in any standard. There you print the elements in a loop.

### Other outputs

```cpp
#include <cstdio>
#include <print>
#include <string>

std::cerr << "error message\n";                  // goes to stderr
std::println(std::cerr, "code {}", 2);           // println to stderr (C++23)
std::printf("%d items, %.2f each\n", 3, 1.5);    // 3 items, 1.50 each
std::cout << std::string(10, '-') << '\n';       // ----------
```

| Call | Does |
|---|---|
| `std::println(fmt, args...)` | print with `{}` slots, then a newline (`<print>`, C++23) |
| `std::print(fmt, args...)` | the same with no newline (C++23) |
| `std::cout << x` | print to stdout (`<iostream>`) |
| `std::cerr << x` | print to stderr, unbuffered |
| `'\n'` | newline, fast |
| `std::endl` | newline and flush, slow in big loops |
| `std::printf(fmt, ...)` | C-style formatted print (`<cstdio>`) |

### Gotchas

- `std::println` is C++23. A compiler set to an older standard says `'println' is not a member of 'std'`, so use `std::cout` there.
- `std::cout << a, b` prints only `a`. Chain with `<<` every time.
- `'A' + 1` is an `int` (66), not `'B'`. Cast back with `static_cast<char>`.
- `std::endl` flushes on every call, so use `'\n'` inside loops.
