<div align="center">

<img src="apps/site/public/favicon.svg" alt="" width="72" height="72">

# contrib/graphs

_React components that draw your GitHub, GitLab or any other activity as a calendar._

[Live demo](https://ingfranciscastillo.github.io/contrib-graphs/) • [Features](#features) • [Installation](#installation) • [Usage](#usage) • [Variants](#variants) • [Data sources](#data-sources) • [Next.js and Astro](#nextjs-and-astro) • [Development](#development)

<img src="docs/images/demo.gif" alt="The playground: a tooltip moves across a classic contribution graph, the theme changes from GitHub to Ember, Frost and Violet, then the graph switches to the Isometric, Terminal, Radial, Skyline, Dots and Compact designs" width="800">

</div>

Show your activity on your site or portfolio with a graph that fits its design. Every variant takes the same `{ date, count }[]` data, so you can plug in GitHub, GitLab or anything you track, and switch designs by changing one line.

## Features

- **Designs**: Classic, Dots, Isometric, Terminal, Radial, Skyline, Compact, Months, Waveform, Stitch and Pulse.
- **Themes**: six presets with light and dark palettes, or your own theme through an object or CSS variables.
- **Accessible**: a single tab stop with arrow-key navigation, announced days and a text summary. Respects `prefers-reduced-motion`.
- **Responsive**: drops the oldest weeks on narrow screens instead of scrolling, or scales to fit.
- **Server rendering**: components are marked `"use client"` for Next.js, and the data helpers have no React dependency.
- **Install or copy**: use the npm package, or copy the source into your project with the shadcn CLI.
- **Data adapters** for GitHub, GitLab, plain dates and merged sources.
- **Localizable**: dates and numbers through `Intl`, every label as a prop.

## Installation

```bash
npm install contrib-graphs
# or
pnpm add contrib-graphs
yarn add contrib-graphs
bun add contrib-graphs
```

React 18 or later is the only dependency.

### Or copy the source into your project

Prefer to own the code? This repository is also a [shadcn](https://ui.shadcn.com) registry. The CLI copies a variant into `components/contrib-graphs`, along with the shared core it needs:

```bash
npx shadcn@latest add ingfranciscastillo/contrib-graphs/classic-graph
```

The same items are on the docs site too, for example `https://ingfranciscastillo.github.io/contrib-graphs/r/classic-graph.json`.

```tsx
import { ClassicGraph } from '@/components/contrib-graphs/variants/GridGraph'
import '@/components/contrib-graphs/styles.css'
```

Items: `classic-graph`, `dots-graph`, `isometric-graph`, `terminal-graph`, `radial-graph`, `skyline-graph`, `compact-graph`, `months-graph`, `waveform-graph`, `stitch-graph`, `pulse-graph`, and `contrib-graphs-data` for the data helpers.

> [!NOTE]
> The shadcn CLI needs a `components.json`. Run `npx shadcn@latest init` first if your project doesn't have one.

## Usage

Import a graph and the stylesheet once, for example in your layout or entry file:

```tsx
import { ClassicGraph } from 'contrib-graphs'
import 'contrib-graphs/styles.css'

const data = [
  { date: '2026-11-10', count: 4 },
  { date: '2026-11-11', count: 9 },
]

export function Activity() {
  return <ClassicGraph data={data} theme="github" animate />
}
```

Dates use the ISO format `YYYY-MM-DD` and are read as UTC. Missing days count as 0 and duplicate dates are added up.

## Variants

Every graph accepts the shared props (`data`, `theme`, `colorMode`, `weeks`, `endDate`, `locale`, `onDayClick`…) plus its own. The [API reference](https://ingfranciscastillo.github.io/contrib-graphs/docs/api) lists all of them, and the [playground](https://ingfranciscastillo.github.io/contrib-graphs/variants/classic) lets you try them.

### `ClassicGraph`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/classic-dark.svg">
  <img alt="Classic grid of weeks by days" src="docs/images/classic-light.svg">
</picture>

### `DotsGraph`

Circles whose size also encodes intensity, so it still reads in monochrome.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dots-dark.svg">
  <img alt="Grid of circles that grow with activity" src="docs/images/dots-light.svg">
</picture>

### `TerminalGraph`

Real monospace text with several character sets and a custom prompt.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/terminal-dark.svg">
  <img alt="Contribution graph drawn with block characters in a terminal window" src="docs/images/terminal-light.svg">
</picture>

### `SkylineGraph`

One building per week, as tall as its total, with a lit window for each active day.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/skyline-dark.svg">
  <img alt="Bars for each week with small lit windows" src="docs/images/skyline-light.svg">
</picture>

<table>
  <tr>
    <th><code>RadialGraph</code></th>
    <th><code>CompactGraph</code></th>
  </tr>
  <tr>
    <td>
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/radial-dark.svg">
        <img alt="The year as a ring of weeks and weekdays" src="docs/images/radial-light.svg" width="300">
      </picture>
    </td>
    <td valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/images/compact-dark.svg">
        <img alt="A single row with the last 30 days" src="docs/images/compact-light.svg" width="380">
      </picture>
      <p>A single row with the last N days and the current streak, for headers, cards and footers.</p>
    </td>
  </tr>
</table>

## Data sources

The data helpers live in `contrib-graphs/data`, which has no React dependency:

```ts
import { fetchGitHubContributions, fetchGitLabContributions, fromDates, mergeSources } from 'contrib-graphs/data'

const github = await fetchGitHubContributions('your-username', process.env.GITHUB_TOKEN!)
const gitlab = await fetchGitLabContributions('your-username')
const posts = fromDates(blogPosts.map((post) => post.publishedAt))

const data = mergeSources(github, gitlab)
```

> [!IMPORTANT]
> GitHub's GraphQL API needs a token even for public profiles, and GitLab's endpoint sends no CORS headers. Call both from the server or at build time, and never send the token to the browser. A classic token with the `read:user` scope includes private contributions.

## Next.js and Astro

The components entry starts with `"use client"`, so you can render graphs straight from a Server Component and fetch the data on the server:

```tsx
// app/page.tsx
import { ClassicGraph } from 'contrib-graphs'
import { fetchGitHubContributions } from 'contrib-graphs/data'

export default async function Page() {
  const data = await fetchGitHubContributions('your-username', process.env.GITHUB_TOKEN!)
  return <ClassicGraph data={data} endDate={data.at(-1)?.date} />
}
```

In Astro with `@astrojs/react`, a graph without a directive ships as static HTML with no JavaScript; add `client:visible` for tooltips and keyboard navigation.

> [!TIP]
> When rendering on the server, always pass `endDate` (for real data, the last date in it). The server and the browser may be on different days, which would cause a hydration mismatch.

## Development

This repository is an npm workspace with the package and its documentation site:

```
packages/contrib-graphs/   the contrib-graphs package (tsdown: ESM, CJS and types)
apps/site/                 gallery, playground and docs (Vite, React, TanStack Router), in English and Spanish
docs/images/               README images, generated from the components
```

It needs Node 20.19 or later (`nvm use` reads `.nvmrc`).

```bash
npm install
npm run dev        # site at http://localhost:5173, using the package source
npm test           # types, package tests (Vitest) and script tests (node --test)
npm run build      # builds the package, then the site against the built package
```

Some files are generated, and a test fails when they get out of date:

| Command | Updates |
| --- | --- |
| `npm run api` | The API reference, from the package types |
| `npm run images` | The README images in `docs/images`, from the components |
| `npm run data` | The site's real GitHub data (see `apps/site/.env.example`) |

The social preview image, `apps/site/public/og.png`, is a screenshot of the real components. Regenerate it with `npm run og` when the design changes. It needs a Chromium-based browser; set `CHROME` to its path if it isn't found.

> [!NOTE]
> If `npm install` fails with `Cannot read properties of null (reading 'edgesOut')`, use npm 11: `npx npm@11 install`.
