# ADR 0003: GitHub OIDC for AWS

- Status: Accepted
- Date: 2026-06-20

## Context

Long-lived AWS access keys create avoidable rotation and disclosure risk.

## Decision

Bootstrap a GitHub OIDC provider and separate plan and deploy roles. Trust is scoped to this repository and GitHub Environments; production adds a reviewer gate.

## Consequences

Workflows receive short-lived sessions and no AWS secret is stored in GitHub. Repository renames and environment changes require an explicit trust policy update.
