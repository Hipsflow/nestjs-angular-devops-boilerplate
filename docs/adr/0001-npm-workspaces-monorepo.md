# ADR 0001: npm Workspaces Monorepo

- Status: Accepted
- Date: 2026-06-20

## Context

The API and web application ship together but retain distinct framework toolchains.

## Decision

Use npm workspaces with `apps/api` and `apps/web`. Root scripts orchestrate common quality gates while each application owns its compiler and tests.

## Consequences

One lockfile gives reproducible installs and dependency review. A root install is larger than isolated installs, and framework dependency conflicts must be checked before upgrades.
