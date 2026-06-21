# AWS Deployment Runbook

## GitHub Environment configuration

Create `development`, `staging`, and `production` Environments. Require reviewers and prevent self-review for production. Define these non-secret environment variables from Terraform outputs; never commit their real values:

`AWS_REGION`, `AWS_DEPLOY_ROLE_ARN`, `ECR_REPOSITORY`, `ECS_CLUSTER`, `ECS_SERVICE`, `FRONTEND_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, and `HEALTHCHECK_URL`.

The role ARN is an identifier rather than a credential, but it is environment-specific and intentionally kept out of the repository. No `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` is used.

## Release

1. Confirm CI, container scans, and Terraform validation are green.
2. Open Actions, select **Deploy AWS**, and choose **Run workflow**.
3. Select the protected environment and enter an immutable semantic version.
4. Production reviewers inspect the commit and approve the Environment gate.
5. Confirm ECS stability, CloudFront invalidation completion, and the health check summary.

## Rollback

The workflow automatically restores the previous ECS task definition after any failed deployment. For a manual API rollback:

```bash
aws ecs update-service --cluster "$ECS_CLUSTER" --service "$ECS_SERVICE" --task-definition "$PREVIOUS_TASK_DEFINITION"
aws ecs wait services-stable --cluster "$ECS_CLUSTER" --services "$ECS_SERVICE"
```

Frontend objects are versioned. Identify the previous versions with `aws s3api list-object-versions`, restore each required object with `get-object --version-id` followed by `put-object`, and then invalidate CloudFront:

```bash
aws cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --paths '/*'
```

Use the same OIDC-backed role from an audited workflow or an approved short-lived administrative session. Never create access keys for rollback.
