# Timeline (measured from generated speech)

Voice en-US-AndrewNeural, rate -8%, atempo 0.90, 24 fps, v4 gaps.

- **Core:** 1:00:01 (3601.2s), target 58–61 min
- **Deep dive:** 0:14:53 (893.4s), target 14–16 min
- **Total:** 1:14:55 (4494.6s)
- **Longest gap between planned visual events (new scenes):** 8.8s in `13-deep.more-types`

| Segment | Title | Start | Length | Scenes | Predict scenes | Countdowns | Words | WPM |
|---|---|---|---:|---:|---:|---:|---:|---:|
| 00-intro | Go Getting Started | 0:00:00 | 2:40.9 | 4 | 0 | 0 | 369 | 137.6 |
| 01-core | Introduction | 0:02:41 | 8:55.9 | 14 | 2 | 2 | 1192 | 133.5 |
| 02-core | Starting a Project | 0:11:37 | 7:55.1 | 12 | 2 | 2 | 1047 | 132.2 |
| 03-core | Working with Primitive Data Types | 0:19:32 | 9:16.7 | 15 | 3 | 3 | 1225 | 132.0 |
| 04-core | Working with Collections | 0:28:49 | 11:32.9 | 14 | 2 | 2 | 1494 | 129.4 |
| 05-core | Creating Functions and Methods | 0:40:22 | 8:39.9 | 14 | 3 | 3 | 1156 | 133.4 |
| 06-core | Controlling Program Flow | 0:49:01 | 8:30.2 | 14 | 2 | 2 | 1135 | 133.5 |
| 07-recap | Module Recap | 0:57:32 | 2:29.7 | 4 | 2 | 6 | 261 | 104.6 |
| 10-deep | Deep Dive | 1:00:01 | 0:13.9 | 1 | 0 | 0 | 30 | 129.7 |
| 11-deep | Introduction | 1:00:15 | 2:57.9 | 5 | 0 | 0 | 382 | 128.9 |
| 12-deep | Starting a Project | 1:03:13 | 2:14.6 | 4 | 0 | 0 | 298 | 132.8 |
| 13-deep | Working with Primitive Data Types | 1:05:28 | 2:26.5 | 5 | 0 | 0 | 335 | 137.2 |
| 14-deep | Working with Collections | 1:07:54 | 2:28.3 | 5 | 0 | 0 | 326 | 131.9 |
| 15-deep | Creating Functions and Methods | 1:10:22 | 2:18.1 | 5 | 0 | 0 | 311 | 135.1 |
| 16-deep | Controlling Program Flow | 1:12:40 | 1:59.3 | 5 | 0 | 0 | 271 | 136.3 |
| 17-end | Next Steps | 1:14:40 | 0:14.9 | 1 | 0 | 0 | 30 | 121.0 |

### Go Getting Started (0:00:00, 2:40.9)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 0:00:00 | 42.2s | `00-intro.title` | Go Getting Started | TITLE |
| 0:00:42 | 36.2s | `00-intro.learn` | How to learn from this lecture | ROADMAP |
| 0:01:18 | 36.7s | `00-intro.pareto` | The 80/20 principle | ROADMAP |
| 0:01:55 | 45.8s | `00-intro.roadmap` | The vital ideas of this module | ROADMAP |

### 01.01 Introduction (0:02:41, 8:55.9)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 0:02:41 | 11.2s | `01-core.divider` | Introduction | LESSON DIVIDER |
| 0:02:52 | 49.4s | `01-core.why` | The problem Go was built for | WHY IT MATTERS |
| 0:03:41 | 41.8s | `01-core.design` | Fewer decisions, on purpose | MENTAL MODEL |
| 0:04:23 | 51.1s | `01-core.compile` | From source to a running process | 80/20 - VITAL FEW |
| 0:05:14 | 46.6s | `01-core.hello` | Your first Go program | HOW IT WORKS |
| 0:06:01 | 28.6s | `01-core.imports` | Imports must be explicit | TRAP |
| 0:06:30 | 42.8s | `01-core.predict-types` | Predict: adding two values | PREDICT |
| 0:07:12 | 38.5s | `01-core.runbuild` | go run versus go build | HOW IT WORKS |
| 0:07:51 | 40.8s | `01-core.gc` | Memory cleans itself up | MENTAL MODEL |
| 0:08:32 | 49.2s | `01-core.goroutines` | Goroutines: many tasks, few threads | MENTAL MODEL |
| 0:09:21 | 40.7s | `01-core.predict-go` | Predict: two print calls | PREDICT |
| 0:10:02 | 33.4s | `01-core.seeds` | Three ideas you will meet again | ROADMAP |
| 0:10:35 | 27.9s | `01-core.parts` | Building blocks, not family trees | MENTAL MODEL |
| 0:11:03 | 34.0s | `01-core.recap` | Lesson recap | RECAP |

### 01.02 Starting a Project (0:11:37, 7:55.1)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 0:11:37 | 12.2s | `02-core.divider` | Starting a Project | LESSON DIVIDER |
| 0:11:49 | 51.8s | `02-core.layers` | Module, package, file | MENTAL MODEL |
| 0:12:41 | 49.6s | `02-core.init` | Creating a module | HOW IT WORKS |
| 0:13:30 | 50.2s | `02-core.layout` | A layout that scales | HOW IT WORKS |
| 0:14:21 | 43.7s | `02-core.predict-import` | Predict: importing a package | PREDICT |
| 0:15:04 | 60.8s | `02-core.trace` | Calling code in another package | 80/20 - VITAL FEW |
| 0:16:05 | 36.0s | `02-core.locks` | Two locks on your code | 80/20 - VITAL FEW |
| 0:16:41 | 36.7s | `02-core.predict-vet` | Predict: building with a format bug | PREDICT |
| 0:17:18 | 37.4s | `02-core.daily` | The daily loop | HOW IT WORKS |
| 0:17:55 | 38.7s | `02-core.deps` | Dependencies and go.sum | HOW IT WORKS |
| 0:18:34 | 25.9s | `02-core.scenario` | Why this pays off | WHY IT MATTERS |
| 0:19:00 | 32.3s | `02-core.recap` | Lesson recap | RECAP |

### 01.03 Working with Primitive Data Types (0:19:32, 9:16.7)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 0:19:32 | 13.4s | `03-core.divider` | Working with Primitive Data Types | LESSON DIVIDER |
| 0:19:45 | 45.7s | `03-core.zero` | Every variable has a type and a value | 80/20 - VITAL FEW |
| 0:20:31 | 28.1s | `03-core.bool` | Booleans are not numbers | HOW IT WORKS |
| 0:20:59 | 38.9s | `03-core.declare` | Two ways to declare | HOW IT WORKS |
| 0:21:38 | 42.1s | `03-core.numbers` | Choosing a number type | HOW IT WORKS |
| 0:22:20 | 41.0s | `03-core.predict-conv` | Predict: mixing two integers | PREDICT |
| 0:23:01 | 36.7s | `03-core.floats` | Why money lives in cents | TRAP |
| 0:23:38 | 50.2s | `03-core.strings` | Strings are bytes | 80/20 - VITAL FEW |
| 0:24:28 | 43.2s | `03-core.predict-range` | Predict: ranging over text | PREDICT |
| 0:25:11 | 44.8s | `03-core.consts` | Constants and iota | HOW IT WORKS |
| 0:25:56 | 39.4s | `03-core.pointers` | Pointers: an address, not a copy | MENTAL MODEL |
| 0:26:35 | 49.1s | `03-core.predict-copy` | Predict: two function calls | PREDICT |
| 0:27:24 | 23.7s | `03-core.pick` | Which type for which job | DECISION |
| 0:27:48 | 27.6s | `03-core.scenario` | One invoice, every choice | HOW IT WORKS |
| 0:28:16 | 32.9s | `03-core.recap` | Lesson recap | RECAP |

### 01.04 Working with Collections (0:28:49, 11:32.9)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 0:28:49 | 12.8s | `04-core.scene0_divider` | Working with Collections | LESSON DIVIDER |
| 0:29:01 | 35.3s | `04-core.scene1_roadmap` | Four containers, four contracts | ROADMAP |
| 0:29:37 | 44.6s | `04-core.scene2_array` | Array: the egg carton | MENTAL MODEL |
| 0:30:21 | 63.6s | `04-core.scene3_slice` | Slice: a header over a shelf | 80/20 - VITAL FEW |
| 0:31:25 | 54.9s | `04-core.scene4_append` | append: moving house | HOW IT WORKS |
| 0:32:20 | 49.1s | `04-core.scene5_predict_slice` | Predict: append to a subslice | PREDICT |
| 0:33:09 | 57.5s | `04-core.scene6_safe_copies` | Safe copies & full slice expression | HOW IT WORKS |
| 0:34:06 | 51.9s | `04-core.scene7_range_slice` | Range over a slice: copy vs index | 80/20 - VITAL FEW |
| 0:34:58 | 40.2s | `04-core.scene8_map` | Map: the cloakroom | MENTAL MODEL |
| 0:35:39 | 68.8s | `04-core.scene9_map_rules` | Map rules: comma-ok, keys & order | HOW IT WORKS |
| 0:36:47 | 46.3s | `04-core.scene10_struct` | Struct: a form with named boxes | MENTAL MODEL |
| 0:37:34 | 56.1s | `04-core.scene11_predict_struct` | Predict: copying a struct | PREDICT |
| 0:38:30 | 50.7s | `04-core.scene12_decision` | Sets & choosing the right container | DECISION |
| 0:39:20 | 61.1s | `04-core.scene13_recap` | Lesson recap | RECAP |

### 01.05 Creating Functions and Methods (0:40:22, 8:39.9)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 0:40:22 | 12.7s | `05-core.divider` | Creating Functions and Methods | LESSON DIVIDER |
| 0:40:34 | 43.2s | `05-core.func` | Anatomy of a function | HOW IT WORKS |
| 0:41:17 | 51.2s | `05-core.errors` | Errors are return values | 80/20 - VITAL FEW |
| 0:42:09 | 39.1s | `05-core.check` | Check the error first | TRAP |
| 0:42:48 | 45.2s | `05-core.variadic` | Any number of arguments | HOW IT WORKS |
| 0:43:33 | 41.2s | `05-core.defer` | defer: cleanup on the way out | 80/20 - VITAL FEW |
| 0:44:14 | 39.5s | `05-core.predict-defer` | Predict: a deferred print | PREDICT |
| 0:44:53 | 38.9s | `05-core.methods` | Methods and receivers | MENTAL MODEL |
| 0:45:32 | 43.6s | `05-core.predict-recv` | Predict: crediting an account | PREDICT |
| 0:46:16 | 33.2s | `05-core.choose` | Choosing a receiver | DECISION |
| 0:46:49 | 27.8s | `05-core.predict-ptr` | Predict: a method on a pointer | PREDICT |
| 0:47:17 | 39.0s | `05-core.embed` | Composition instead of inheritance | MENTAL MODEL |
| 0:47:56 | 29.1s | `05-core.together` | Putting it together | HOW IT WORKS |
| 0:48:25 | 36.3s | `05-core.recap` | Lesson recap | RECAP |

### 01.06 Controlling Program Flow (0:49:01, 8:30.2)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 0:49:01 | 12.7s | `06-core.divider` | Controlling Program Flow | LESSON DIVIDER |
| 0:49:14 | 55.1s | `06-core.guard` | Guard clauses keep the path flat | 80/20 - VITAL FEW |
| 0:50:09 | 41.7s | `06-core.predict-init` | Predict: a variable inside if | PREDICT |
| 0:50:51 | 43.3s | `06-core.switch` | switch without surprises | HOW IT WORKS |
| 0:51:34 | 34.0s | `06-core.switch2` | switch as a cleaner if chain | HOW IT WORKS |
| 0:52:08 | 45.8s | `06-core.loops` | One loop keyword: for | HOW IT WORKS |
| 0:52:54 | 40.3s | `06-core.range` | Walking collections with range | HOW IT WORKS |
| 0:53:34 | 34.2s | `06-core.predict-break` | Predict: break inside a switch | PREDICT |
| 0:54:09 | 43.5s | `06-core.trace` | Worked trace: a discount at checkout | HOW IT WORKS |
| 0:54:52 | 49.2s | `06-core.panic` | panic is the fire alarm | MENTAL MODEL |
| 0:55:41 | 27.4s | `06-core.batch` | Skipping bad input in a batch | HOW IT WORKS |
| 0:56:09 | 28.2s | `06-core.search` | Leaving a search early | HOW IT WORKS |
| 0:56:37 | 25.4s | `06-core.decide` | Choosing the right construct | DECISION |
| 0:57:02 | 29.3s | `06-core.recap` | Lesson recap | RECAP |

### Module Recap (0:57:32, 2:29.7)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 0:57:32 | 38.3s | `07-recap.recall` | The whole module on one page | RECAP |
| 0:58:10 | 48.0s | `07-recap.test1` | Self-test: questions 1 to 3 | PREDICT |
| 0:58:58 | 42.6s | `07-recap.test2` | Self-test: questions 4 to 6 | PREDICT |
| 0:59:41 | 20.7s | `07-recap.next` | Where to go from here | RECAP |

### Deep Dive (1:00:01, 0:13.9)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 1:00:01 | 13.9s | `10-deep.divider` | Deep dive: the remaining material | LESSON DIVIDER |

### Deep dive 01.01 Introduction (1:00:15, 2:57.9)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 1:00:15 | 46.8s | `11-deep.compat` | Compatibility and formatting | DEEP DIVE |
| 1:01:02 | 39.7s | `11-deep.toolchain` | Inside the toolchain | DEEP DIVE |
| 1:01:42 | 33.2s | `11-deep.cli` | Arguments and runtime info | DEEP DIVE |
| 1:02:15 | 21.9s | `11-deep.interleave` | Watching goroutines interleave | DEEP DIVE |
| 1:02:37 | 36.3s | `11-deep.fit` | Where Go fits | DEEP DIVE |

### Deep dive 01.02 Starting a Project (1:03:13, 2:14.6)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 1:03:13 | 35.8s | `12-deep.gopath` | Before modules | DEEP DIVE |
| 1:03:49 | 36.5s | `12-deep.multi` | Several commands, one module | DEEP DIVE |
| 1:04:25 | 38.0s | `12-deep.habits` | Project habits and trade-offs | DEEP DIVE |
| 1:05:03 | 24.3s | `12-deep.naming` | Folder names and package names | DEEP DIVE |

### Deep dive 01.03 Working with Primitive Data Types (1:05:28, 2:26.5)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 1:05:28 | 33.4s | `13-deep.more-types` | More types and literals | DEEP DIVE |
| 1:06:01 | 42.0s | `13-deep.untyped` | Typed and untyped constants | DEEP DIVE |
| 1:06:43 | 32.0s | `13-deep.newptr` | new and choosing types | DEEP DIVE |
| 1:07:15 | 18.7s | `13-deep.limits` | Overflow and conversions in practice | DEEP DIVE |
| 1:07:34 | 20.4s | `13-deep.convert` | Between numbers and text | DEEP DIVE |

### Deep dive 01.04 Working with Collections (1:07:54, 2:28.3)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 1:07:54 | 28.1s | `14-deep.make` | make: length or capacity | TRAP |
| 1:08:22 | 36.3s | `14-deep.extras` | More slice tools | DEEP DIVE |
| 1:08:59 | 17.3s | `14-deep.mapstruct` | Structs stored in a map | TRAP |
| 1:09:16 | 30.6s | `14-deep.literals` | Literals and exported fields | DEEP DIVE |
| 1:09:46 | 35.9s | `14-deep.beyond` | Sorting, layout and shared maps | DEEP DIVE |

### Deep dive 01.05 Creating Functions and Methods (1:10:22, 2:18.1)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 1:10:22 | 30.9s | `15-deep.named` | Named results and wrapped errors | DEEP DIVE |
| 1:10:53 | 21.7s | `15-deep.deferloop` | defer inside a loop | TRAP |
| 1:11:15 | 41.3s | `15-deep.methodset` | Method sets and function values | DEEP DIVE |
| 1:11:56 | 20.1s | `15-deep.defertime` | Letting defer set a result | DEEP DIVE |
| 1:12:16 | 24.0s | `15-deep.review` | Review checklist for functions | DEEP DIVE |

### Deep dive 01.06 Controlling Program Flow (1:12:40, 1:59.3)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 1:12:40 | 28.0s | `16-deep.more-flow` | Less common flow tools | DEEP DIVE |
| 1:13:08 | 30.1s | `16-deep.machine` | A tiny state machine | DEEP DIVE |
| 1:13:39 | 23.7s | `16-deep.habits` | Habits from other languages | DEEP DIVE |
| 1:14:02 | 20.3s | `16-deep.scope2` | Loop variables and shadowing | DEEP DIVE |
| 1:14:23 | 17.2s | `16-deep.review` | Four questions for any review | DEEP DIVE |

### Next Steps (1:14:40, 0:14.9)

| Start | Length | Scene | Title | Tag |
|---|---:|---|---|---|
| 1:14:40 | 14.9s | `17-end.end` | Next steps | RECAP |
