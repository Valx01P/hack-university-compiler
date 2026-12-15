# Printing Variables

`std::println` from `<print>` (C++23) fills `{}` slots in a string with your values, the closest thing here to an f-string. `std::format` from `<format>` (C++20) builds a `std::string` the same way. Most existing code chains `<<` into `std::cout` and sets decimals and widths with manipulators from `<iomanip>`, so each entry shows both.

### Mix text and variables

```cpp
#include <iostream>
#include <print>
#include <string>

std::string name = "Ada";
int age = 36;
std::println("{} is {} years old", name, age);          // Ada is 36 years old (C++23)
std::println("Sum: {}", age + 4);                       // Sum: 40
std::println("{0} {1} {0}", name, age);                 // Ada 36 Ada, slots by position
std::cout << name << " is " << age << " years old\n";   // Ada is 36 years old, the << form (C++98)
```

### Decimals

A format spec goes after a `:` inside the braces. The string is checked when you compile, so a bad spec or a missing argument is a compile error, not a wrong line of output.

```cpp
#include <iomanip>
#include <print>

double pi = 3.14159265;
std::println("{:.2f}", pi);                                    // 3.14 (C++23)
std::println("{}", pi);                                        // 3.14159265, every digit it needs
std::println("{:e}", 1234567.0);                               // 1.234567e+06

std::cout << pi << '\n';                                       // 3.14159, << keeps 6 significant digits
std::cout << std::fixed << std::setprecision(2) << pi << '\n'; // 3.14 (C++98)
std::cout << 2.0 << '\n';                                      // 2.00, still fixed
std::cout << std::defaultfloat << pi << '\n';                  // 3.1, now 2 significant digits
std::cout << std::setprecision(6);                             // back to the default
```

### Width and alignment

```cpp
#include <iomanip>
#include <print>

std::println("[{:6}]", 42);          // [    42], numbers go right (C++23)
std::println("[{:6}]", "hi");        // [hi    ], text goes left
std::println("[{:<6}]", 42);         // [42    ]
std::println("[{:^6}]", 42);         // [  42  ]
std::println("[{:*>6}]", "hi");      // [****hi], fill with any character
std::println("{:05}", 7);            // 00007
std::println("[{:8.2f}]", 3.14159);  // [    3.14], width and decimals together

std::cout << '[' << std::setw(6) << 42 << "]\n";                      // [    42] (C++98)
std::cout << '[' << std::left << std::setw(6) << 42 << "]\n";         // [42    ]
std::cout << std::right;                                              // undo left
std::cout << std::setfill('0') << std::setw(5) << 7 << '\n';          // 00007
std::cout << std::setfill(' ');                                       // undo fill
```

### Bases and booleans

```cpp
#include <iomanip>
#include <print>

std::println("{:x} {:#x} {:X}", 255, 255, 255);   // ff 0xff FF (C++23)
std::println("{:b} {:08b}", 5, 5);                // 101 00000101
std::println("{} {:d}", true, true);              // true 1
std::println("{:c} {:d}", 65, 'A');               // A 65

std::cout << std::hex << 255 << ' ' << std::dec << 255 << '\n';   // ff 255 (C++98)
std::cout << std::boolalpha << (3 > 2) << '\n';                   // true
```

| Spec | Does |
|---|---|
| `{}` | the value, in its default form |
| `{0}`, `{1}` | the argument at that position |
| `{:8}` | at least 8 wide |
| `{:<8}`, `{:>8}`, `{:^8}` | left, right, centered in the width |
| `{:*^8}` | pad with `*` instead of spaces |
| `{:08}` | pad a number with zeros |
| `{:.2f}` | fixed-point, 2 decimals (`e` is scientific) |
| `{:x}`, `{:b}`, `{:o}` | hex, binary, octal (`#` adds `0x`, `0b`, `0`) |
| `{:+}` | always show the sign |
| `{{`, `}}` | a literal brace |

### Build a string

```cpp
#include <format>
#include <iomanip>
#include <sstream>
#include <string>

std::string s = std::format("x={}, y={}", 5, 7);   // same specs as std::println (C++20)
std::cout << s << '\n';                            // x=5, y=7
std::cout << std::format("total: {:.1f}", 9.75) << '\n';   // total: 9.8

std::string t = "x=" + std::to_string(5) + ", y=" + std::to_string(7);   // (C++11)
std::cout << t << '\n';   // x=5, y=7

std::ostringstream out;                            // (C++98)
out << "total: " << std::fixed << std::setprecision(1) << 9.75;
std::string line = out.str();
std::cout << line << '\n';   // total: 9.8
```

### Print a whole container (C++23)

```cpp
#include <map>
#include <print>
#include <string>
#include <utility>
#include <vector>

std::vector<int> v = {1, 2, 3};
std::println("{}", v);                           // [1, 2, 3]
std::map<std::string, int> ages = {{"ana", 31}, {"bo", 25}};
std::println("{}", ages);                        // {"ana": 31, "bo": 25}
std::println("{}", std::pair(1, "x"));           // (1, "x")
std::println("{::02}", v);                       // [01, 02, 03], a spec for each element
std::println("{:n}", v);                         // 1, 2, 3, no brackets
```

### printf style

```cpp
#include <cstdio>
#include <string>

std::string name = "Ada";
std::printf("%s has %d points, avg %.2f\n", name.c_str(), 12, 3.456);  // Ada has 12 points, avg 3.46
std::printf("[%5d] [%-5d] [%05d]\n", 42, 42, 42);                       // [   42] [42   ] [00042]
```

| Call | Does |
|---|---|
| `std::println(fmt, args...)` | print with `{}` slots and a newline (`<print>`, C++23) |
| `std::print(fmt, args...)` | the same with no newline (C++23) |
| `std::format(fmt, args...)` | the same into a `std::string` (`<format>`, C++20) |
| `std::fixed` | fixed-point, sticky |
| `std::setprecision(n)` | digits after the point with `fixed`, significant digits without, sticky |
| `std::setw(n)` | width of the next item only |
| `std::left`, `std::right` | alignment inside the width, sticky |
| `std::setfill(c)` | padding character, sticky |
| `std::hex`, `std::dec` | integer base, sticky |
| `std::boolalpha` | print `true` and `false`, sticky |
| `std::to_string(x)` | number to `std::string` |
| `std::ostringstream` | build a string with `<<` (`<sstream>`) |

### Use it in a loop

```cpp
#include <iomanip>
#include <print>
#include <string>

std::string items[] = {"apple", "kiwi", "banana"};
double prices[] = {1.5, 0.25, 12};
for (int i = 0; i < 3; i++) {
    std::println("{:<8}{:>7.2f}", items[i], prices[i]);   // (C++23)
}
// apple      1.50
// kiwi       0.25
// banana    12.00

std::cout << std::fixed << std::setprecision(2);          // the same table (C++98)
for (int i = 0; i < 3; i++) {
    std::cout << std::left << std::setw(8) << items[i]
              << std::right << std::setw(7) << prices[i] << '\n';
}
```

### Gotchas

- `std::println` needs C++23 and `std::format` needs C++20. A compiler set to an older standard says `'println' is not a member of 'std'`, so use `<<` there.
- With `<<`, everything except `setw` is sticky and changes all later output until you reset it. A `{}` spec only touches its own slot.
- `"Age: " + age` compiles but does pointer math, and `printf("%s", s)` with a `std::string` is undefined (pass `s.c_str()`). Use `{}`, `<<`, or `std::to_string(age)`.
- `std::to_string(2.5)` gives `"2.500000"`. `std::format("{}", 2.5)` gives `"2.5"`.
