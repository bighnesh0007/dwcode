/**
 * Function tutorials: a structured learning path through DataWeave functions.
 * Each tutorial has a lesson, example code with input, and the expected output
 * so the learner can run it in the embedded compiler and compare.
 */

export interface Tutorial {
  slug: string;
  title: string;
  category: TutorialCategory;
  order: number;
  summary: string;
  lesson: string;
  syntax: string;
  example: { script: string; input: string; expectedOutput: string };
  exercise: { prompt: string; script: string; input: string; hint: string };
  tips: string[];
  seeAlso: string[];
}

export type TutorialCategory =
  | "Core Concepts"
  | "Array Functions"
  | "Object Functions"
  | "String Functions"
  | "Utility Functions"
  | "Operators";

export const TUTORIAL_CATEGORIES: TutorialCategory[] = [
  "Core Concepts",
  "Array Functions",
  "Object Functions",
  "String Functions",
  "Utility Functions",
  "Operators",
];

export const CATEGORY_DESCRIPTIONS: Record<TutorialCategory, string> = {
  "Core Concepts":
    "Lambdas, local variables, scoping and error handling — the foundations you need before everything else.",
  "Array Functions":
    "Transform, filter and fold arrays — the backbone of DataWeave.",
  "Object Functions":
    "Reshape objects: rename keys, transform pairs, convert to arrays.",
  "String Functions": "Split, join, search and format text.",
  "Utility Functions": "Type checks, sizing, defaults and coercion.",
  "Operators": "Combine, subtract and compare data structures.",
};

export const TUTORIALS: Tutorial[] = [
  // ── Core Concepts ───────────────────────────────────────────────────
  {
    slug: "lambda",
    title: "Lambda (->)",
    category: "Core Concepts",
    order: 1,
    summary: "Write anonymous functions — the building block of every DataWeave transform.",
    lesson:
      "A lambda is an anonymous function written with `->`. DataWeave uses lambdas everywhere: `map`, `filter`, `reduce` and most other functions take a lambda as their last argument. The shorthand `$` and `$$` refer to the first and second parameters, but you can name them explicitly for clarity.",
    syntax: "(param1, param2) -> expression",
    example: {
      script: `%dw 2.0
output application/json

var double = (n) -> n * 2
var greet = (name) -> "Hello, " ++ name ++ "!"
---
{
  doubled: [1, 2, 3] map double($),
  greeting: greet("DataWeave"),
  inline: [10, 20] map (n) -> n + 1
}`,
      input: `{}`,
      expectedOutput: `{
  "doubled": [2, 4, 6],
  "greeting": "Hello, DataWeave!",
  "inline": [11, 21]
}`,
    },
    exercise: {
      prompt: "Create a lambda stored in a `var` that takes a number and returns its square, then apply it to the array.",
      script: `%dw 2.0
output application/json

var square = ___
---
payload map square($)`,
      input: `[2, 3, 4, 5]`,
      hint: "Use `(n) -> n * n` as the lambda.",
    },
    tips: [
      "`$` is shorthand for the first parameter, `$$` for the second, `$$$` for the third.",
      "Store lambdas in `var` to reuse them across your transform.",
      "Lambdas are just values — you can pass them to functions, return them, and store them in variables.",
    ],
    seeAlso: ["do", "map", "reduce"],
  },
  {
    slug: "do",
    title: "do",
    category: "Core Concepts",
    order: 2,
    summary: "Create a local scope with private variables and functions.",
    lesson:
      "`do` creates a block scope where you can define local variables with `var`, local functions with `fun`, and even local types with `type`. Everything defined inside the `do` block is invisible outside it. The block returns the value of the expression after `---`.",
    syntax: "do {\n  var localVar = value\n  fun localFn(x) = expr\n  ---\n  result\n}",
    example: {
      script: `%dw 2.0
output application/json
---
payload map (item) -> do {
  var fullName = item.first ++ " " ++ item.last
  var initials = upper(item.first[0]) ++ upper(item.last[0])
  ---
  {
    display: fullName,
    initials: initials,
    email: lower(item.first) ++ "@example.com"
  }
}`,
      input: `[
  { "first": "alice", "last": "smith" },
  { "first": "bob", "last": "jones" }
]`,
      expectedOutput: `[
  {
    "display": "alice smith",
    "initials": "AS",
    "email": "alice@example.com"
  },
  {
    "display": "bob jones",
    "initials": "BJ",
    "email": "bob@example.com"
  }
]`,
    },
    exercise: {
      prompt: "Use a `do` block to compute the sum and count of the array, then return both plus the average.",
      script: `%dw 2.0
output application/json
---
do {
  var total = payload reduce (item, acc = 0) -> acc + item
  var count = sizeOf(payload)
  ---
  {
    sum: total,
    count: count,
    average: ___
  }
}`,
      input: `[10, 20, 30, 40]`,
      hint: "Use `total / count` to compute the average.",
    },
    tips: [
      "`do` is essential for breaking complex transforms into readable steps.",
      "Variables inside `do` are only visible within that block — no name collisions.",
      "You can nest `do` blocks inside each other.",
    ],
    seeAlso: ["lambda", "using"],
  },
  {
    slug: "using",
    title: "using",
    category: "Core Concepts",
    order: 3,
    summary: "Bind local variables inline — a compact alternative to do.",
    lesson:
      "`using` lets you define temporary variables inline before an expression. It is more compact than `do` for simple cases. The variables are only visible within the `using` expression.",
    syntax: "using (localVar = value) expression",
    example: {
      script: `%dw 2.0
output application/json
---
payload map (item) ->
  using (
    tax = item.price * 0.1,
    discount = if (item.price > 50) item.price * 0.05 else 0
  )
  {
    name: item.name,
    price: item.price,
    tax: tax,
    discount: discount,
    total: item.price + tax - discount
  }`,
      input: `[
  { "name": "Book", "price": 20 },
  { "name": "Laptop", "price": 100 }
]`,
      expectedOutput: `[
  {
    "name": "Book",
    "price": 20,
    "tax": 2.0,
    "discount": 0,
    "total": 22.0
  },
  {
    "name": "Laptop",
    "price": 100,
    "tax": 10.0,
    "discount": 5.0,
    "total": 105.0
  }
]`,
    },
    exercise: {
      prompt: "Use `using` to compute the length of each string, then build an object with the word and its length.",
      script: `%dw 2.0
output application/json
---
payload map (word) ->
  using (len = ___)
  { word: word, length: len }`,
      input: `["hello", "DataWeave", "hi"]`,
      hint: "Use `sizeOf(word)` to get the length.",
    },
    tips: [
      "`using` is great for one or two temporary variables; prefer `do` for more complex scoping.",
      "You can bind multiple variables: `using (a = 1, b = 2) a + b`.",
      "`do` is the newer, more powerful alternative — but `using` is still common in existing code.",
    ],
    seeAlso: ["do", "lambda"],
  },
  {
    slug: "try-catch",
    title: "try / catch",
    category: "Core Concepts",
    order: 4,
    summary: "Handle errors gracefully without crashing your transform.",
    lesson:
      "`try` wraps an expression that might fail and returns an object with `success: true` and the `result`, or `success: false` and the `error` message. You can use `try` on its own and inspect the result, or combine it with pattern matching or conditionals to provide fallback values.",
    syntax: "try(() -> riskyExpression)",
    example: {
      script: `%dw 2.0
output application/json
---
payload map (item) -> do {
  var parsed = try(() -> item as Number)
  ---
  {
    input: item,
    success: parsed.success,
    value: if (parsed.success) parsed.result else null,
    error: if (parsed.success) null else parsed.error.message
  }
}`,
      input: `["42", "hello", "7", "not a number"]`,
      expectedOutput: `[
  { "input": "42", "success": true, "value": 42, "error": null },
  { "input": "hello", "success": false, "value": null, "error": "Cannot coerce String (hello) to Number" },
  { "input": "7", "success": true, "value": 7, "error": null },
  { "input": "not a number", "success": false, "value": null, "error": "Cannot coerce String (not a number) to Number" }
]`,
    },
    exercise: {
      prompt: "Safely parse each date string. Return the parsed date on success, or \"invalid\" on failure.",
      script: `%dw 2.0
output application/json
---
payload map (d) -> do {
  var result = try(() -> d as Date)
  ---
  if (result.success) (result.result as String)
  else ___
}`,
      input: `["2024-01-15", "not-a-date", "2024-12-25"]`,
      hint: 'Use `"invalid"` as the fallback value.',
    },
    tips: [
      "`try` returns `{ success: true, result: value }` or `{ success: false, error: { ... } }`.",
      "Wrap only the risky part — keep the rest of your transform outside `try`.",
      "Common use cases: type coercion, date parsing, division by zero.",
    ],
    seeAlso: ["do", "default"],
  },

  // ── Array Functions ──────────────────────────────────────────────────
  {
    slug: "map",
    title: "map",
    category: "Array Functions",
    order: 1,
    summary: "Transform every element of an array.",
    lesson:
      "`map` iterates over each element in an array and returns a new array with the transformed values. Inside the lambda, `$` refers to the current item and `$$` to its zero-based index.",
    syntax: "array map (item, index) -> expression",
    example: {
      script: `%dw 2.0
output application/json
---
payload map {
  name: upper($.name),
  index: $$
}`,
      input: `[
  { "name": "alice", "age": 30 },
  { "name": "bob", "age": 25 }
]`,
      expectedOutput: `[
  { "name": "ALICE", "index": 0 },
  { "name": "BOB", "index": 1 }
]`,
    },
    exercise: {
      prompt: "Double every number in the array.",
      script: `%dw 2.0
output application/json
---
// Double each number using map
payload map ___`,
      input: `[1, 2, 3, 4, 5]`,
      hint: "Use `$ * 2` inside map.",
    },
    tips: [
      "Use named parameters `(item, idx) ->` for clarity in complex transforms.",
      "`map` always returns an array with the same number of elements.",
    ],
    seeAlso: ["filter", "flatMap", "mapObject"],
  },
  {
    slug: "filter",
    title: "filter",
    category: "Array Functions",
    order: 2,
    summary: "Keep only the elements that match a condition.",
    lesson:
      "`filter` tests each element against a condition and returns a new array containing only the elements where the condition was `true`. `$` is the item, `$$` is the index.",
    syntax: "array filter (item, index) -> boolean",
    example: {
      script: `%dw 2.0
output application/json
---
payload filter $.age >= 18`,
      input: `[
  { "name": "alice", "age": 30 },
  { "name": "bob", "age": 15 },
  { "name": "carol", "age": 22 }
]`,
      expectedOutput: `[
  { "name": "alice", "age": 30 },
  { "name": "carol", "age": 22 }
]`,
    },
    exercise: {
      prompt: "Keep only even numbers from the array.",
      script: `%dw 2.0
output application/json
---
payload filter ___`,
      input: `[1, 2, 3, 4, 5, 6]`,
      hint: "Use `$ mod 2 == 0` as the condition.",
    },
    tips: [
      "The result can be empty if nothing matches.",
      "Combine with `map` to filter then transform: `payload filter (...) map (...)`.",
    ],
    seeAlso: ["map", "filterObject", "distinctBy"],
  },
  {
    slug: "reduce",
    title: "reduce",
    category: "Array Functions",
    order: 3,
    summary: "Fold an array into a single value.",
    lesson:
      "`reduce` processes each element left-to-right, carrying an accumulator. `$` is the current item and `$$` is the accumulator. Always give the accumulator a starting value to avoid surprises.",
    syntax: "array reduce (item, accumulator = initial) -> expression",
    example: {
      script: `%dw 2.0
output application/json
---
{
  total: payload reduce (item, acc = 0) -> acc + item,
  product: payload reduce (item, acc = 1) -> acc * item
}`,
      input: `[1, 2, 3, 4]`,
      expectedOutput: `{
  "total": 10,
  "product": 24
}`,
    },
    exercise: {
      prompt: "Find the maximum value in the array.",
      script: `%dw 2.0
output application/json
---
payload reduce (item, acc = 0) -> ___`,
      input: `[3, 7, 2, 9, 4]`,
      hint: "Use `if (item > acc) item else acc`.",
    },
    tips: [
      "Without a starting value, the first element becomes the accumulator — this causes type errors with objects.",
      "`reduce` can build arrays, objects, strings — anything, not just numbers.",
    ],
    seeAlso: ["map", "groupBy", "flatten"],
  },
  {
    slug: "flatMap",
    title: "flatMap",
    category: "Array Functions",
    order: 4,
    summary: "Map and flatten in one step.",
    lesson:
      "`flatMap` applies a function to each element and flattens the result by one level. It's the same as `map` followed by `flatten`.",
    syntax: "array flatMap (item, index) -> array",
    example: {
      script: `%dw 2.0
output application/json
---
payload flatMap $.tags`,
      input: `[
  { "name": "post1", "tags": ["dw", "mule"] },
  { "name": "post2", "tags": ["api", "dw"] }
]`,
      expectedOutput: `["dw", "mule", "api", "dw"]`,
    },
    exercise: {
      prompt: "Extract all items from all orders into one flat array.",
      script: `%dw 2.0
output application/json
---
payload flatMap ___`,
      input: `[
  { "order": 1, "items": ["apple", "banana"] },
  { "order": 2, "items": ["cherry"] }
]`,
      hint: "Use `$.items` to get each order's items.",
    },
    tips: [
      "`flatMap` flattens only one level deep.",
      "Useful for one-to-many transformations where each input produces multiple outputs.",
    ],
    seeAlso: ["map", "flatten", "reduce"],
  },
  {
    slug: "flatten",
    title: "flatten",
    category: "Array Functions",
    order: 5,
    summary: "Flatten nested arrays by one level.",
    lesson:
      "`flatten` takes an array of arrays and merges them into a single array. It removes one level of nesting.",
    syntax: "flatten(arrayOfArrays)",
    example: {
      script: `%dw 2.0
output application/json
---
flatten(payload)`,
      input: `[[1, 2], [3, 4], [5]]`,
      expectedOutput: `[1, 2, 3, 4, 5]`,
    },
    exercise: {
      prompt: "Flatten the nested groups into a single array of names.",
      script: `%dw 2.0
output application/json
---
flatten(___)`,
      input: `[["alice", "bob"], ["carol"], ["dave", "eve"]]`,
      hint: "Pass `payload` directly to `flatten`.",
    },
    tips: [
      "`flatten` only removes one level — `[[1, [2]]]` becomes `[1, [2]]`.",
      "Use `flatMap` when you also want to transform each element.",
    ],
    seeAlso: ["flatMap", "reduce"],
  },
  {
    slug: "distinctBy",
    title: "distinctBy",
    category: "Array Functions",
    order: 6,
    summary: "Remove duplicates by a criteria.",
    lesson:
      "`distinctBy` removes duplicate elements based on the value returned by the criteria function. The first occurrence is kept.",
    syntax: "array distinctBy (item) -> criteria",
    example: {
      script: `%dw 2.0
output application/json
---
payload distinctBy $.email`,
      input: `[
  { "name": "Alice", "email": "a@test.com" },
  { "name": "Bob", "email": "b@test.com" },
  { "name": "Alice2", "email": "a@test.com" }
]`,
      expectedOutput: `[
  { "name": "Alice", "email": "a@test.com" },
  { "name": "Bob", "email": "b@test.com" }
]`,
    },
    exercise: {
      prompt: "Remove duplicate numbers from the array.",
      script: `%dw 2.0
output application/json
---
payload distinctBy ___`,
      input: `[1, 2, 2, 3, 1, 4, 3]`,
      hint: "Use `$` — the item itself is the criteria.",
    },
    tips: [
      "Only the first element with each distinct value is kept.",
      "Works with any criteria — objects, strings, computed values.",
    ],
    seeAlso: ["filter", "groupBy", "orderBy"],
  },
  {
    slug: "orderBy",
    title: "orderBy",
    category: "Array Functions",
    order: 7,
    summary: "Sort an array ascending by a key.",
    lesson:
      "`orderBy` sorts the elements ascending by the value returned from the criteria. To sort descending, negate the criteria or wrap in a `-`.",
    syntax: "array orderBy (item) -> criteria",
    example: {
      script: `%dw 2.0
output application/json
---
{
  byAge: payload orderBy $.age,
  byNameDesc: payload orderBy -$.age
}`,
      input: `[
  { "name": "carol", "age": 22 },
  { "name": "alice", "age": 30 },
  { "name": "bob", "age": 25 }
]`,
      expectedOutput: `{
  "byAge": [
    { "name": "carol", "age": 22 },
    { "name": "bob", "age": 25 },
    { "name": "alice", "age": 30 }
  ],
  "byNameDesc": [
    { "name": "alice", "age": 30 },
    { "name": "bob", "age": 25 },
    { "name": "carol", "age": 22 }
  ]
}`,
    },
    exercise: {
      prompt: "Sort the array of numbers in ascending order.",
      script: `%dw 2.0
output application/json
---
payload orderBy ___`,
      input: `[5, 2, 8, 1, 9]`,
      hint: "Use `$` to sort by the value itself.",
    },
    tips: [
      "`orderBy` always sorts ascending — negate numeric criteria for descending.",
      "For strings, descending requires a workaround — sort ascending then reverse.",
    ],
    seeAlso: ["distinctBy", "groupBy", "filter"],
  },
  {
    slug: "groupBy",
    title: "groupBy",
    category: "Array Functions",
    order: 8,
    summary: "Group elements into an object by a key.",
    lesson:
      "`groupBy` takes an array and returns an object where each key is a distinct value from the criteria, and each value is the array of matching elements.",
    syntax: "array groupBy (item) -> criteria",
    example: {
      script: `%dw 2.0
output application/json
---
payload groupBy $.department`,
      input: `[
  { "name": "alice", "department": "eng" },
  { "name": "bob", "department": "sales" },
  { "name": "carol", "department": "eng" }
]`,
      expectedOutput: `{
  "eng": [
    { "name": "alice", "department": "eng" },
    { "name": "carol", "department": "eng" }
  ],
  "sales": [
    { "name": "bob", "department": "sales" }
  ]
}`,
    },
    exercise: {
      prompt: "Group the products by their category.",
      script: `%dw 2.0
output application/json
---
payload groupBy ___`,
      input: `[
  { "name": "laptop", "category": "electronics" },
  { "name": "shirt", "category": "clothing" },
  { "name": "phone", "category": "electronics" }
]`,
      hint: "Use `$.category` as the grouping criteria.",
    },
    tips: [
      "The result is an **object**, not an array — use `pluck` or `mapObject` to transform it further.",
      "Combine with `sizeOf` on each group to get counts.",
    ],
    seeAlso: ["pluck", "reduce", "distinctBy"],
  },

  // ── Object Functions ─────────────────────────────────────────────────
  {
    slug: "mapObject",
    title: "mapObject",
    category: "Object Functions",
    order: 1,
    summary: "Transform every key–value pair of an object.",
    lesson:
      "`mapObject` iterates over each key–value pair and returns a new object. Inside the lambda, `$` is the value, `$$` is the key, and `$$$` is the index.",
    syntax: "object mapObject (value, key, index) -> { newKey: newValue }",
    example: {
      script: `%dw 2.0
output application/json
---
payload mapObject (v, k) -> {
  (upper(k)): v
}`,
      input: `{ "name": "alice", "age": 30, "city": "paris" }`,
      expectedOutput: `{
  "NAME": "alice",
  "AGE": 30,
  "CITY": "paris"
}`,
    },
    exercise: {
      prompt: "Prefix every key with \"user_\" and keep the values.",
      script: `%dw 2.0
output application/json
---
payload mapObject (v, k) -> ___`,
      input: `{ "name": "bob", "email": "b@test.com" }`,
      hint: 'Use `{ ("user_" ++ k): v }` with parenthesised dynamic key.',
    },
    tips: [
      "Parenthesise the key `(expr): value` when the key is computed.",
      "`mapObject` returns an object — use `pluck` if you need an array.",
    ],
    seeAlso: ["pluck", "filterObject", "map"],
  },
  {
    slug: "pluck",
    title: "pluck",
    category: "Object Functions",
    order: 2,
    summary: "Turn an object into an array.",
    lesson:
      "`pluck` iterates over each key–value pair and returns an **array**. `$` is the value, `$$` is the key. It's the inverse of `groupBy` — it takes an object and gives you an array.",
    syntax: "object pluck (value, key, index) -> element",
    example: {
      script: `%dw 2.0
output application/json
---
payload pluck (v, k) -> {
  field: k,
  value: v
}`,
      input: `{ "name": "alice", "age": 30, "role": "dev" }`,
      expectedOutput: `[
  { "field": "name", "value": "alice" },
  { "field": "age", "value": 30 },
  { "field": "role", "value": "dev" }
]`,
    },
    exercise: {
      prompt: "Extract just the values from the object as an array.",
      script: `%dw 2.0
output application/json
---
payload pluck ___`,
      input: `{ "a": 1, "b": 2, "c": 3 }`,
      hint: "Use `$` to return just the value from each pair.",
    },
    tips: [
      "`pluck` is useful after `groupBy` to convert the grouped object back to an array.",
      "If you only need the keys, use `keysOf(object)` instead.",
    ],
    seeAlso: ["mapObject", "groupBy", "keysOf"],
  },
  {
    slug: "filterObject",
    title: "filterObject",
    category: "Object Functions",
    order: 3,
    summary: "Keep only the key–value pairs that match a condition.",
    lesson:
      "`filterObject` tests each key–value pair and keeps only the ones where the condition is `true`. `$` is the value, `$$` is the key.",
    syntax: "object filterObject (value, key) -> boolean",
    example: {
      script: `%dw 2.0
output application/json
---
payload filterObject (v) -> v != null`,
      input: `{ "name": "alice", "age": 30, "phone": null, "city": null }`,
      expectedOutput: `{ "name": "alice", "age": 30 }`,
    },
    exercise: {
      prompt: "Keep only entries where the value is a number greater than 10.",
      script: `%dw 2.0
output application/json
---
payload filterObject (v) -> ___`,
      input: `{ "a": 5, "b": 20, "c": 3, "d": 15 }`,
      hint: "Use `v > 10` — DataWeave coerces types for the comparison.",
    },
    tips: [
      "Combine with `mapObject` to filter and rename in a pipeline.",
      "Use `sizeOf` on the result to count how many pairs survived.",
    ],
    seeAlso: ["mapObject", "filter", "pluck"],
  },
  {
    slug: "keysOf",
    title: "keysOf",
    category: "Object Functions",
    order: 4,
    summary: "Get all keys from an object as an array.",
    lesson:
      "`keysOf` returns an array of all the keys in an object. It's simpler than `pluck` when you only need the keys.",
    syntax: "keysOf(object)",
    example: {
      script: `%dw 2.0
output application/json
---
keysOf(payload)`,
      input: `{ "name": "alice", "age": 30, "city": "paris" }`,
      expectedOutput: `["name", "age", "city"]`,
    },
    exercise: {
      prompt: "Get the keys and sort them alphabetically.",
      script: `%dw 2.0
output application/json
---
keysOf(payload) orderBy ___`,
      input: `{ "z": 1, "a": 2, "m": 3 }`,
      hint: "Use `$` to sort by the key string itself.",
    },
    tips: [
      "Returns `Key` types — they coerce to strings in most contexts.",
      "Use `valuesOf(object)` for the values.",
    ],
    seeAlso: ["pluck", "mapObject"],
  },

  // ── String Functions ─────────────────────────────────────────────────
  {
    slug: "upper-lower",
    title: "upper / lower",
    category: "String Functions",
    order: 1,
    summary: "Convert a string to upper or lower case.",
    lesson:
      "`upper` converts all characters to uppercase; `lower` converts to lowercase. Both work on strings and return strings.",
    syntax: "upper(string)\nlower(string)",
    example: {
      script: `%dw 2.0
output application/json
---
{
  shouting: upper(payload.message),
  whisper: lower(payload.message)
}`,
      input: `{ "message": "Hello World" }`,
      expectedOutput: `{
  "shouting": "HELLO WORLD",
  "whisper": "hello world"
}`,
    },
    exercise: {
      prompt: "Capitalise each name: uppercase the first letter, lowercase the rest.",
      script: `%dw 2.0
output application/json
---
payload map (name) -> ___`,
      input: `["aLICE", "BOB", "cArOl"]`,
      hint: "Use `upper(name[0]) ++ lower(name[1 to -1])`.",
    },
    tips: [
      "These are locale-independent — they follow Unicode simple case mapping.",
      "Combine with `trim` to clean up user input.",
    ],
    seeAlso: ["splitBy", "replace", "trim"],
  },
  {
    slug: "splitBy",
    title: "splitBy",
    category: "String Functions",
    order: 2,
    summary: "Split a string into an array by a separator.",
    lesson:
      "`splitBy` divides a string wherever the separator appears and returns an array of the parts. The separator can be a string or a regex.",
    syntax: 'splitBy(string, separator)',
    example: {
      script: `%dw 2.0
output application/json
---
{
  words: payload.csv splitBy ",",
  parts: payload.path splitBy "/"
}`,
      input: `{ "csv": "a,b,c", "path": "/usr/local/bin" }`,
      expectedOutput: `{
  "words": ["a", "b", "c"],
  "parts": ["", "usr", "local", "bin"]
}`,
    },
    exercise: {
      prompt: 'Split the sentence into words (by space) and count them.',
      script: `%dw 2.0
output application/json
---
{
  words: payload splitBy " ",
  count: sizeOf(payload splitBy " ")
}`,
      input: `"the quick brown fox"`,
      hint: 'Use `splitBy " "` and wrap in `sizeOf()`.',
    },
    tips: [
      "Leading/trailing separators produce empty strings in the result.",
      "Use a regex for splitting on multiple characters: `splitBy /[,;]/`.",
    ],
    seeAlso: ["joinBy", "replace", "upper-lower"],
  },
  {
    slug: "joinBy",
    title: "joinBy",
    category: "String Functions",
    order: 3,
    summary: "Join an array into a string with a separator.",
    lesson:
      "`joinBy` is the inverse of `splitBy` — it takes an array and concatenates the elements into a single string, placing the separator between each element.",
    syntax: "array joinBy separator",
    example: {
      script: `%dw 2.0
output application/json
---
{
  csv: payload joinBy ",",
  sentence: payload joinBy " "
}`,
      input: `["hello", "world", "foo"]`,
      expectedOutput: `{
  "csv": "hello,world,foo",
  "sentence": "hello world foo"
}`,
    },
    exercise: {
      prompt: "Join the path parts with `/` to form a file path.",
      script: `%dw 2.0
output application/json
---
"/" ++ (payload joinBy ___)`,
      input: `["usr", "local", "bin"]`,
      hint: 'Use `"/"` as the separator.',
    },
    tips: [
      "Non-string elements are coerced — numbers become their string representation.",
      "Use `splitBy` → transform → `joinBy` for find-and-replace workflows.",
    ],
    seeAlso: ["splitBy", "replace"],
  },
  {
    slug: "replace",
    title: "replace",
    category: "String Functions",
    order: 4,
    summary: "Replace part of a string.",
    lesson:
      "`replace` finds a pattern (string or regex) and swaps it with a replacement. It replaces **all** occurrences by default.",
    syntax: 'string replace pattern with replacement',
    example: {
      script: `%dw 2.0
output application/json
---
{
  clean: payload.text replace " " with "-",
  redacted: payload.text replace /\\d+/ with "***"
}`,
      input: `{ "text": "order 1234 placed" }`,
      expectedOutput: `{
  "clean": "order-1234-placed",
  "redacted": "order *** placed"
}`,
    },
    exercise: {
      prompt: "Replace all vowels in the string with `*`.",
      script: `%dw 2.0
output application/json
---
payload replace /[aeiouAEIOU]/ with ___`,
      input: `"Hello World"`,
      hint: 'Use `"*"` as the replacement.',
    },
    tips: [
      "Use a regex for complex patterns; a plain string for exact matches.",
      "`replace` replaces all matches — DataWeave has no \"replace first\" variant.",
    ],
    seeAlso: ["splitBy", "upper-lower", "trim"],
  },
  {
    slug: "trim",
    title: "trim",
    category: "String Functions",
    order: 5,
    summary: "Remove leading and trailing whitespace.",
    lesson:
      "`trim` strips whitespace from both ends of a string. It does not change whitespace inside the string.",
    syntax: "trim(string)",
    example: {
      script: `%dw 2.0
output application/json
---
payload map trim($)`,
      input: `["  hello  ", " world", "foo  "]`,
      expectedOutput: `["hello", "world", "foo"]`,
    },
    exercise: {
      prompt: "Clean up the user input: trim whitespace and lowercase.",
      script: `%dw 2.0
output application/json
---
lower(trim(___))`,
      input: `"  HELLO WORLD  "`,
      hint: "Pass `payload` to `trim`, then wrap in `lower`.",
    },
    tips: [
      "Combine `trim` with `splitBy` to handle CSV fields that may have extra spaces.",
    ],
    seeAlso: ["upper-lower", "replace"],
  },
  {
    slug: "contains",
    title: "contains",
    category: "String Functions",
    order: 6,
    summary: "Check if a string or array contains a value.",
    lesson:
      "`contains` returns `true` if the string contains the substring, or if an array contains the element. It works on both types.",
    syntax: "string contains substring\narray contains element",
    example: {
      script: `%dw 2.0
output application/json
---
{
  hasHello: payload.text contains "hello",
  hasThree: payload.numbers contains 3
}`,
      input: `{ "text": "say hello world", "numbers": [1, 2, 3, 4] }`,
      expectedOutput: `{
  "hasHello": true,
  "hasThree": true
}`,
    },
    exercise: {
      prompt: "Filter the array to keep only strings that contain the letter \"a\".",
      script: `%dw 2.0
output application/json
---
payload filter ($ contains ___)`,
      input: `["apple", "berry", "avocado", "plum", "banana"]`,
      hint: 'Use `"a"` as the argument to `contains`.',
    },
    tips: [
      "`contains` is case-sensitive — `lower()` both sides for case-insensitive checks.",
      "For regex matching, use `matches` instead.",
    ],
    seeAlso: ["filter", "replace", "splitBy"],
  },

  // ── Utility Functions ────────────────────────────────────────────────
  {
    slug: "sizeOf",
    title: "sizeOf",
    category: "Utility Functions",
    order: 1,
    summary: "Count elements in an array, characters in a string, or keys in an object.",
    lesson:
      "`sizeOf` returns the length of its argument: the number of elements in an array, characters in a string, or key–value pairs in an object.",
    syntax: "sizeOf(value)",
    example: {
      script: `%dw 2.0
output application/json
---
{
  arrayLen: sizeOf(payload.items),
  stringLen: sizeOf(payload.name),
  objectKeys: sizeOf(payload)
}`,
      input: `{ "name": "alice", "items": [1, 2, 3] }`,
      expectedOutput: `{
  "arrayLen": 3,
  "stringLen": 5,
  "objectKeys": 2
}`,
    },
    exercise: {
      prompt: "Find items whose name is longer than 4 characters.",
      script: `%dw 2.0
output application/json
---
payload filter sizeOf($.name) > ___`,
      input: `[
  { "name": "ax" },
  { "name": "hello" },
  { "name": "bob" },
  { "name": "world" }
]`,
      hint: "Use `4` to keep names longer than 4 characters.",
    },
    tips: [
      "Returns `0` for an empty array `[]`, empty string `\"\"`, or empty object `{}`.",
      "Does not work on `null` — guard with `default []` first.",
    ],
    seeAlso: ["contains", "isEmpty"],
  },
  {
    slug: "typeOf",
    title: "typeOf",
    category: "Utility Functions",
    order: 2,
    summary: "Check the runtime type of a value.",
    lesson:
      '`typeOf` returns the type of a value as a string: `"String"`, `"Number"`, `"Array"`, `"Object"`, `"Boolean"`, or `"Null"`.',
    syntax: "typeOf(value)",
    example: {
      script: `%dw 2.0
output application/json
---
payload map {
  value: $,
  type: typeOf($)
}`,
      input: `["hello", 42, true, null, [1, 2]]`,
      expectedOutput: `[
  { "value": "hello", "type": "String" },
  { "value": 42, "type": "Number" },
  { "value": true, "type": "Boolean" },
  { "value": null, "type": "Null" },
  { "value": [1, 2], "type": "Array" }
]`,
    },
    exercise: {
      prompt: "Filter the array to keep only string values.",
      script: `%dw 2.0
output application/json
---
payload filter typeOf($) == ___`,
      input: `["hello", 42, "world", true, "foo"]`,
      hint: 'Use `"String"` to match the type.',
    },
    tips: [
      "Prefer `is` for type checks in conditionals: `if (value is String)`.",
      "Useful for defensive transforms that handle mixed-type inputs.",
    ],
    seeAlso: ["sizeOf", "isEmpty"],
  },
  {
    slug: "default",
    title: "default",
    category: "Utility Functions",
    order: 3,
    summary: "Provide a fallback when a value is null.",
    lesson:
      "`default` returns the right-hand value when the left-hand side is `null`. It is the primary null-safety mechanism in DataWeave.",
    syntax: "expression default fallback",
    example: {
      script: `%dw 2.0
output application/json
---
payload map {
  name: $.name default "Unknown",
  age: $.age default 0,
  tags: $.tags default []
}`,
      input: `[
  { "name": "alice", "age": 30, "tags": ["dev"] },
  { "name": null, "age": null }
]`,
      expectedOutput: `[
  { "name": "alice", "age": 30, "tags": ["dev"] },
  { "name": "Unknown", "age": 0, "tags": [] }
]`,
    },
    exercise: {
      prompt: "Build a greeting: use the name if present, otherwise \"stranger\".",
      script: `%dw 2.0
output application/json
---
"Hello, " ++ (payload.name default ___) ++ "!"`,
      input: `{ "age": 25 }`,
      hint: 'Use `"stranger"` as the default.',
    },
    tips: [
      "`default` only triggers on `null`, not on empty strings or empty arrays.",
      "Chain defaults: `$.a default $.b default \"fallback\"`.",
    ],
    seeAlso: ["typeOf", "isEmpty"],
  },
  {
    slug: "isEmpty",
    title: "isEmpty",
    category: "Utility Functions",
    order: 4,
    summary: "Check if a value is empty or null.",
    lesson:
      '`isEmpty` returns `true` for `null`, empty strings `""`, empty arrays `[]`, and empty objects `{}`.',
    syntax: "isEmpty(value)",
    example: {
      script: `%dw 2.0
output application/json
---
payload map {
  value: $,
  empty: isEmpty($)
}`,
      input: `["hello", "", null, [], [1]]`,
      expectedOutput: `[
  { "value": "hello", "empty": false },
  { "value": "", "empty": true },
  { "value": null, "empty": true },
  { "value": [], "empty": true },
  { "value": [1], "empty": false }
]`,
    },
    exercise: {
      prompt: "Filter out empty or null entries from the object.",
      script: `%dw 2.0
output application/json
---
payload filterObject (v) -> ___`,
      input: `{ "name": "alice", "phone": "", "email": "a@t.com", "note": null }`,
      hint: "Use `!isEmpty(v)` to keep non-empty values.",
    },
    tips: [
      "More comprehensive than `!= null` — also catches empty strings and empty collections.",
      "Import from `dw::core::Strings` or use directly (available in core since DW 2.0).",
    ],
    seeAlso: ["default", "sizeOf", "typeOf"],
  },

  // ── Operators ────────────────────────────────────────────────────────
  {
    slug: "concatenate",
    title: "++ (concatenate)",
    category: "Operators",
    order: 1,
    summary: "Merge arrays, objects, or strings.",
    lesson:
      "`++` concatenates two values of the same type: arrays into a longer array, objects into a merged object, strings into a combined string.",
    syntax: "a ++ b",
    example: {
      script: `%dw 2.0
output application/json
---
{
  arrays: [1, 2] ++ [3, 4],
  objects: { a: 1 } ++ { b: 2 },
  strings: "hello" ++ " " ++ "world"
}`,
      input: `{}`,
      expectedOutput: `{
  "arrays": [1, 2, 3, 4],
  "objects": { "a": 1, "b": 2 },
  "strings": "hello world"
}`,
    },
    exercise: {
      prompt: "Add a new item to the end of the payload array.",
      script: `%dw 2.0
output application/json
---
payload ++ [___]`,
      input: `[1, 2, 3]`,
      hint: "Use `[4]` to append the number 4.",
    },
    tips: [
      "When merging objects with duplicate keys, the right side wins.",
      "To prepend to an array: `[newItem] ++ existingArray`.",
    ],
    seeAlso: ["remove", "map"],
  },
  {
    slug: "remove",
    title: "-- (remove)",
    category: "Operators",
    order: 2,
    summary: "Remove elements from arrays or keys from objects.",
    lesson:
      "`--` removes elements from an array that exist in the second array, or removes keys from an object that exist in the second array of key names.",
    syntax: "a -- b",
    example: {
      script: `%dw 2.0
output application/json
---
{
  withoutEvens: payload.numbers -- [2, 4, 6],
  withoutAge: payload.user -- ["age"]
}`,
      input: `{
  "numbers": [1, 2, 3, 4, 5],
  "user": { "name": "alice", "age": 30, "role": "dev" }
}`,
      expectedOutput: `{
  "withoutEvens": [1, 3, 5],
  "withoutAge": { "name": "alice", "role": "dev" }
}`,
    },
    exercise: {
      prompt: "Remove the \"password\" and \"secret\" keys from the object.",
      script: `%dw 2.0
output application/json
---
payload -- [___]`,
      input: `{ "name": "alice", "password": "123", "email": "a@t.com", "secret": "xyz" }`,
      hint: 'Use `["password", "secret"]` to remove both keys.',
    },
    tips: [
      "For arrays, it removes all occurrences of each matching value.",
      "For objects, pass an array of key names (strings) to remove.",
    ],
    seeAlso: ["concatenate", "filterObject"],
  },
];

export function getTutorial(slug: string): Tutorial | undefined {
  return TUTORIALS.find((t) => t.slug === slug);
}

export function getTutorialsByCategory(category: TutorialCategory): Tutorial[] {
  return TUTORIALS.filter((t) => t.category === category).sort((a, b) => a.order - b.order);
}

export function getNextTutorial(slug: string): Tutorial | undefined {
  const current = TUTORIALS.find((t) => t.slug === slug);
  if (!current) return undefined;
  const inCategory = getTutorialsByCategory(current.category);
  const idx = inCategory.findIndex((t) => t.slug === slug);
  if (idx < inCategory.length - 1) return inCategory[idx + 1];
  const catIdx = TUTORIAL_CATEGORIES.indexOf(current.category);
  if (catIdx < TUTORIAL_CATEGORIES.length - 1) {
    const next = getTutorialsByCategory(TUTORIAL_CATEGORIES[catIdx + 1]);
    return next[0];
  }
  return undefined;
}

export function getPrevTutorial(slug: string): Tutorial | undefined {
  const current = TUTORIALS.find((t) => t.slug === slug);
  if (!current) return undefined;
  const inCategory = getTutorialsByCategory(current.category);
  const idx = inCategory.findIndex((t) => t.slug === slug);
  if (idx > 0) return inCategory[idx - 1];
  const catIdx = TUTORIAL_CATEGORIES.indexOf(current.category);
  if (catIdx > 0) {
    const prev = getTutorialsByCategory(TUTORIAL_CATEGORIES[catIdx - 1]);
    return prev[prev.length - 1];
  }
  return undefined;
}
