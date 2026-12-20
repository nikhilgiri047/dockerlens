# dockerlens

> **Most Docker tools need a running daemon. dockerlens reads your Dockerfile offline.**

Docker image and Dockerfile analyzer: 12 security rules, layer analysis, size estimation, and health scoring. Zero dependencies. Runs entirely offline.

**Who it's for:** DevOps engineers reviewing container builds, security teams checking images before release, and developers learning Docker best practices.

<p align="center">
  <a href="https://github.com/nikhilgiri047/dockerlens/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/dockerlens/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/dockerlens/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/dockerlens?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="dockerlens dashboard: rule matrix, layer analysis, and health score" width="100%" />
</p>

### The 3 analysis features

Analyze your Dockerfile and receive:

- **Security rules** — 12 CIS Docker Benchmark-aligned rules
- **Layer analysis** — per-layer size and composition
- **Health score** — weighted by severity

### What you'll get

Audit your Dockerfile and receive:

- **12 security and best-practice rules** — CIS Docker Benchmark aligned
- **Layer-by-layer analysis** — size and composition of each layer
- **Size estimation** — total image size prediction
- **Health score** — weighted by severity
- **Detection of root users**, latest tags, secrets, and unsafe installs
- **Actionable fix hints** for every finding
- **Local dashboard** with rule matrix and layer view
- **Zero runtime dependencies** and strict CSP

## Contents

- [Why dockerlens?](#why-dockerlens)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [The 3 analysis features](#the-3-analysis-features)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why dockerlens?

A Dockerfile is small enough to look harmless and large enough to ship a root user, a leaked secret, and a 2 GB image. dockerlens reads the Dockerfile, applies 12 security and best-practice rules, breaks down layers and estimated size, and gives the image a health score.

| | dockerlens | Typical alternative |
| --- | :---: | :---: |
| Reads Dockerfiles without a Docker daemon | Yes | Needs Docker or registry |
| Layer analysis and size estimate | Yes | Partial |
| Zero dependencies and offline | Yes | Heavy scanner install |
| Actionable fix hints per finding | Yes | Generic advice |

## Key features

- 12 security and best-practice rules for Dockerfiles
- Layer-by-layer analysis and size estimation
- Health score with severity breakdown
- Detection of root users, latest tags, secrets, and unsafe installs
- Actionable fix hints for every finding
- Local dashboard with rule matrix and layer view
- Zero runtime dependencies; strict CSP

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

1. Install globally:

   ```bash
   npm install -g dockerlens
   ```

2. Analyze a Dockerfile:

   ```bash
   dockerlens analyze Dockerfile
   ```

3. Output as JSON:

   ```bash
   dockerlens analyze ./Dockerfile --format json
   ```

4. Start the dashboard:

   ```bash
   dockerlens ui
   ```

   A health score and rule-by-rule findings in the terminal, then a local dashboard.

## Example output

```
dockerlens v1.0.0
Dockerfile: ./Dockerfile
Health score: 62/100 (Fair)

Findings: 7 total (2 critical, 3 high, 2 medium)

Critical:
  1. Root user not set (DL001)
     Line: 1
     Fix: add USER node instruction
  2. Latest tag used (DL002)
     Line: 1
     Fix: pin to a specific version (node:20-alpine)

High:
  3. curl installed without --no-install-recommends (DL005)
  4. Secret in ENV (DL008)
  5. No health check (DL010)

Layer analysis:
  Layer 1 (FROM node:latest): 1.1 GB
  Layer 2 (RUN apt-get): 450 MB
  Layer 3 (COPY app): 50 MB
  Total estimated: 1.6 GB
```

## The 3 analysis features

**Security rules** — 12 CIS Docker Benchmark-aligned rules. Each rule checks for a specific security or best-practice issue.

**Layer analysis** — per-layer size and composition. See exactly which layer contributes the most size.

**Health score** — weighted by severity. A single number (0-100) that summarizes the Dockerfile quality.

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Dockerfile instruction parsing and layer model
- CIS Docker Benchmark-aligned rules
- Health score weighted by severity
- Size estimation from base image and layers

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
import { analyze, getLayerAnalysis, getHealthScore } from 'dockerlens';

const result = analyze('Dockerfile');
console.log(result.findings, result.healthScore);

const layers = getLayerAnalysis(result);
console.log(layers.layers, layers.totalSize);

const score = getHealthScore(result);
console.log(score.score, score.grade, score.breakdown);
```

Advanced helpers are available on the same instance: `getRules, getFixHints, getSecrets, getSizeEstimate`.

## Dashboard

The local dashboard (`web/`) shows the rule matrix and layer view. It supports light and dark themes. It runs fully offline: no CDNs, no network calls.

## Limitations

- Input must be a Dockerfile.
- Layer analysis uses static estimation; actual image size may differ.
- The dashboard shows sample data; analyze your own Dockerfile to see real numbers.
- Some rules require Dockerfile best practices knowledge to understand.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The dockerlens engine runs on Node.js.

**Can I use it in CI?** Yes. Call the API functions in a Node script and fail the build on critical findings.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why not just use hadolint?** hadolint checks syntax. dockerlens adds layer analysis, size estimation, and health scoring.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/dockerlens/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/dockerlens/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/dockerlens). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] GitHub Action for CI Dockerfile checking
- [ ] Support for docker-compose.yml analysis
- [ ] VS Code extension with inline findings
- [ ] More security rules (OWASP container top 10)

## Star this repo

If dockerlens helps you audit your Dockerfiles, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/dockerlens&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/dockerlens&type=Date" alt="Star history chart" width="600" /></a>
</p>
