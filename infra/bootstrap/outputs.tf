output "state_bucket" { value = aws_s3_bucket.state.id }
output "github_oidc_provider_arn" { value = aws_iam_openid_connect_provider.github.arn }
output "terraform_plan_role_arn" { value = aws_iam_role.plan.arn }
output "deploy_role_arn" { value = aws_iam_role.deploy.arn }
