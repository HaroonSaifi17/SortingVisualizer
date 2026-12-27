# Sorting Visualizer

![JavaScript](https://img.shields.io/badge/JavaScript-23446c?style=flat-square) ![Vite](https://img.shields.io/badge/Vite-08776e?style=flat-square) ![Bun](https://img.shields.io/badge/Bun-75409a?style=flat-square)

Watch seven sorting algorithms rearrange the same set of bars. Colors highlight comparisons and swaps, with optional audio feedback.

![Sorting Visualizer preview](preview.png)

## Quick start

```sh
bun install --frozen-lockfile
bun run dev
```

Use Node.js 22.12+ and Bun. Choose an array size and step delay, then pick an algorithm. **Reset** draws a new array.

[Algorithms](src/algorithms) include bubble, heap, insertion, merge, quick, selection and shell sort. Run `bun run build` and `bun run preview` to inspect a production build.
