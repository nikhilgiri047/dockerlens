<div align="center">
  <img src="docs/banner.svg" alt="dockerlens banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/dockerlens/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/dockerlens/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/dockerlens/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/dockerlens?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/dockerlens/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/dockerlens?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">Audit Dockerfiles and images for security, size, and best practices — offline.</h3>

<p align="center">Docker image and Dockerfile analyzer: 12 security rules, layer analysis, size estimation, and health scoring.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/dockerlens/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="dockerlens dashboard" width="100%" />
</p>

## Why dockerlens?

A Dockerfile is small enough to look harmless and large enough to ship a root user, a leaked secret, and a 2 GB image. dockerlens reads the Dockerfile, applies 12 security and best-practice rules, breaks down layers and estimated size, and gives the image a health score.

| | dockerlens | Typical alternative |
| --- | :---: | :---: |
| Reads Dockerfiles without a Docker daemon | Yes | Needs Docker or registry |
| Layer analysis and size estimate | Yes | Partial |
| Zero dependencies and offline | Yes | Heavy scanner install |

## Who it's for

- DevOps engineers reviewing container builds
- Security teams checking images before release
- Developers learning Docker best practices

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

```bash
npm install -g dockerlens
dockerlens analyze Dockerfile
dockerlens ui
```

A health score and rule-by-rule findings in the terminal, then a local dashboard.

## Usage

```bash
dockerlens analyze ./Dockerfile --format json
dockerlens analyze ./services/api/Dockerfile
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Dockerfile instruction parsing and layer model
- CIS Docker Benchmark-aligned rules
- Health score weighted by severity

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/dockerlens). See [LICENSE](LICENSE).
