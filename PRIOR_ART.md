# Prior Art and Gap Analysis: dockerlens

dockerlens sits next to established tools in this space. This page describes what common
alternatives cover and where dockerlens adds value.

## Capability comparison

| Capability | dockerlens | Typical alternative |
| --- | :---: | :---: |
| Reads Dockerfiles without a Docker daemon | Yes | Needs Docker or registry |
| Layer analysis and size estimate | Yes | Partial |
| Zero dependencies and offline | Yes | Heavy scanner install |

## The gap this project closes

A Dockerfile is small enough to look harmless and large enough to ship a root user, a leaked secret, and a 2 GB image. dockerlens reads the Dockerfile, applies 12 security and best-practice rules, breaks down layers and estimated size, and gives the image a health score.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/dockerlens/discussions).
