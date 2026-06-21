# ADR 0002: Multi-stage Non-root Containers

- Status: Accepted
- Date: 2026-06-20

## Context

Development tooling must not expand the production attack surface.

## Decision

Use separate development, build, and runtime stages. NestJS runs as the Node image's `node` user; Angular runs on unprivileged Nginx as UID 101. Compose adds `no-new-privileges`, and ECS uses a read-only root filesystem.

## Consequences

Images contain only runtime artifacts and support container probes. Debugging production images requires explicit tooling rather than an interactive development shell.
