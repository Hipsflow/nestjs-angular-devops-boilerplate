# NestJS Angular DevOps Boilerplate

A reusable, production-oriented fullstack foundation that emphasizes automation, container security, delivery controls, and AWS infrastructure as code. The application domain is deliberately small: an examples CRUD proves browser-to-database integration without introducing product-specific business rules.

> **No AWS resource is created automatically.** Local use needs no AWS account. Terraform workflows validate offline by default, plans require explicit configuration, and this repository never runs `terraform apply`.

## Technology stack

- NestJS 11, TypeScript strict, Swagger, TypeORM, PostgreSQL
- Angular 20 standalone components, lazy routes, strict templates, Nginx
- npm workspaces, Jest, Jasmine/Karma, Docker Compose
- GitHub Actions, GHCR/ECR, Trivy, CodeQL, Gitleaks
- Terraform, AWS VPC, ALB, ECS Fargate, optional RDS, S3, CloudFront, OIDC

## Architecture

### Local

```mermaid
flowchart LR
  Browser -->|:8080| Web[Angular dev server or Nginx]
  Web -->|/api proxy| API[NestJS :3000]
  API --> DB[(PostgreSQL :5432)]
  API -. tests .-> Memory[In-memory repository]
```

### AWS

```mermaid
flowchart TB
  User --> CF[CloudFront]
  CF -->|static assets through OAC| S3[(Private S3)]
  CF -->|/api/*| ALB[Application Load Balancer]
  ALB --> ECS[ECS Fargate in private subnets]
  ECS --> RDS[(Optional private RDS PostgreSQL)]
  ECS --> Logs[CloudWatch Logs]
  ECR[(ECR)] --> ECS
  GHA[GitHub Actions] -->|OIDC short-lived session| IAM[IAM deploy role]
  IAM --> ECR
  IAM --> ECS
  IAM --> S3
  IAM --> CF
```

## Repository structure

```text
apps/api                 NestJS API and tests
apps/web                 Angular application and tests
docker                   Multi-stage Dockerfiles and Nginx policy
docs/adr                 Architecture decision records
infra/bootstrap          State bucket, GitHub OIDC provider, CI roles
infra/terraform          Main configurable AWS stack
scripts                  Smoke and Terraform validation scripts
.github/workflows        CI, image, IaC, deploy, and security automation
```

## Quick start

Prerequisites: Node.js 20.19+, npm 10+, Docker Engine with Compose v2.

```bash
cp .env.example .env
npm ci
docker compose up --build
```

Open `http://localhost:8080`, Swagger at `http://localhost:3000/api/docs`, and readiness at `http://localhost:3000/api/health/readiness`. Compose loads `docker-compose.override.yml`, so source changes are watched while PostgreSQL remains containerized.

Stop the stack with `npm run docker:down`. Remove the local database only when intentional: `docker compose down --volumes`.

## Local development

Run `npm run dev` to start both applications outside Docker. The API defaults to its in-memory adapter; set `DATABASE_MODE=postgres` and the `DATABASE_*` values to use PostgreSQL. Angular proxies `/api` to `http://localhost:3000`.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Watch API and web |
| `npm run build` | Production builds |
| `npm run lint` | Read-only lint checks |
| `npm test` | Unit tests and coverage |
| `npm run test:e2e` | API contract tests in memory |
| `npm run docker:up` | Build and start the local stack |
| `npm run docker:smoke` | Test web, readiness, and CRUD |
| `npm run terraform:fmt` | Format both Terraform roots |
| `npm run terraform:validate` | Offline init and validation |

## Environment variables

`.env.example` contains fictitious local values only. Secrets are injected at runtime and never copied into images.

| Variable | Default | Description |
| --- | --- | --- |
| `API_PORT` | `3000` | API listener |
| `APP_VERSION` | `1.0.0` | Version endpoint value |
| `CORS_ORIGINS` | `http://localhost:4200` | Comma-separated allowlist |
| `DATABASE_MODE` | `memory` | `memory` or `postgres` |
| `DATABASE_HOST/PORT/NAME/USER` | local values | PostgreSQL connection |
| `DATABASE_PASSWORD` | empty | Required only in PostgreSQL mode |
| `DATABASE_SSL` | `false` | Enables verified PostgreSQL TLS |

## Testing strategy

NestJS unit tests cover the CRUD service and health behavior at a minimum global threshold of 80%. E2E tests exercise health, version, validation, correlation IDs, CRUD, and exception responses using memory storage. Angular tests cover components, centralized failures, HTTP contracts, and the browser/API integration service. The container smoke test creates, reads, and removes a temporary PostgreSQL record.

Coverage reports are uploaded by CI from `apps/api/coverage` and `coverage/web`.

## CI/CD workflows

- `ci.yml`: clean cached install, lint, unit/E2E tests, coverage, and both builds.
- `docker.yml`: Hadolint, runtime builds, Trivy SARIF, smoke stack, and conditional GHCR publication. Only `main` and semantic version tags publish.
- `terraform.yml`: format, offline init/validate, TFLint, Trivy config scan. Plan is manual, opt-in, and requires the plan role variable.
- `security.yml`: CodeQL, dependency review, production dependency audit, Gitleaks, and optional CycloneDX SBOM.
- `deploy-aws.yml`: manual environment deployment using OIDC, ECR, ECS, S3, CloudFront, health verification, and ECS rollback.

## AWS bootstrap

1. Review costs and every file under `infra/`.
2. Copy `infra/bootstrap/terraform.tfvars.example` outside version control and replace placeholders.
3. Run `terraform -chdir=infra/bootstrap init` and `terraform -chdir=infra/bootstrap plan -out=tfplan`.
4. An authorized administrator may apply the reviewed bootstrap plan manually. The repository does not do this.
5. Copy `backend.tf.example` to `backend.tf` only after the state bucket exists, then replace its placeholders.
6. Configure GitHub Environments `development`, `staging`, and `production`. Add required variables listed in `docs/DEPLOYMENT.md` and require reviewers for `production`.

No long-lived AWS access key is needed or supported. OIDC trust is restricted to this repository's pull requests and GitHub Environments.

## Deployment and rollback

First apply the reviewed main infrastructure outside this repository's automated workflows. Run **Deploy AWS** manually, choose an environment, and supply a release version. The workflow records the active ECS task, pushes immutable API tags, waits for ECS stability, syncs versioned S3 content, invalidates CloudFront, and checks health.

On failure, ECS is automatically returned to the recorded task definition. Frontend rollback uses S3 object versions followed by a CloudFront invalidation. Detailed commands and required variables are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Security decisions

- Runtime containers use non-root users and `no-new-privileges`; the ECS filesystem is read-only.
- Nginx and CloudFront provide CSP, framing, MIME, referrer, and transport headers.
- S3 blocks public access and CloudFront uses Origin Access Control.
- RDS is optional, encrypted, and isolated in private subnets.
- Database values use Secrets Manager; no secret is stored in an image or committed tfvars file.
- IAM separates read-only plan from constrained application deploy permissions.
- GitHub production approval is an external repository setting and cannot be encoded in workflow YAML.

Report vulnerabilities according to [SECURITY.md](SECURITY.md).

## AWS cost warning

The demonstrated stack can incur charges immediately after a manual apply. Primary cost drivers are NAT Gateway, ALB, Fargate tasks, CloudFront traffic, CloudWatch ingestion, and optional RDS (production enables Multi-AZ). S3, ECR, Secrets Manager, and public IPv4 usage also cost money. Obtain an AWS Pricing Calculator estimate for the selected region and destroy test stacks deliberately when finished. Disabling NAT makes private Fargate unable to reach ECR unless equivalent VPC endpoints are added.

## Troubleshooting

- `DATABASE_PASSWORD is required`: provide it only at runtime when `DATABASE_MODE=postgres`.
- Web shows API unavailable: verify `curl http://localhost:3000/api/health/readiness` and the relevant proxy configuration.
- Compose remains unhealthy: inspect `docker compose ps` and `docker compose logs api postgres`.
- Terraform requests AWS credentials during validation: use `npm run terraform:validate`, which sets `-backend=false`; only planning reads AWS.
- CloudFront returns the SPA for an API error: ensure the `/api/*` ordered behavior still targets the ALB before changing fallback rules.

## Roadmap

- Add rollback-tested data migrations as the example schema evolves.
- Add HTTPS and a custom domain using ACM and Route 53.
- Replace NAT with VPC endpoints where the cost model supports it.
- Add autoscaling, alarms, AWS WAF, and synthetic monitoring.

## License

MIT. See [LICENSE](LICENSE).
