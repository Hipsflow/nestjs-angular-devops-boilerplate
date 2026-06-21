# ADR 0004: ECS and S3 Deployment Strategy

- Status: Accepted
- Date: 2026-06-20

## Context

The backend is a long-running container while the frontend is immutable static content.

## Decision

Deploy immutable API images to ECR and update an ECS Fargate service with its deployment circuit breaker enabled. Sync Angular assets to a versioned private S3 bucket and distribute them through CloudFront. Route `/api/*` from CloudFront to the ALB.

## Consequences

ECS can automatically or manually return to an earlier task definition. S3 versions support frontend recovery, but restoring a release is an explicit runbook action followed by CloudFront invalidation.
