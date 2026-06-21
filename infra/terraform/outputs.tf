output "api_load_balancer_url" { value = "http://${aws_lb.api.dns_name}" }
output "api_ecr_repository_url" { value = aws_ecr_repository.api.repository_url }
output "ecs_cluster_name" { value = aws_ecs_cluster.main.name }
output "ecs_service_name" { value = aws_ecs_service.api.name }
output "frontend_bucket_name" { value = aws_s3_bucket.frontend.id }
output "frontend_distribution_id" { value = aws_cloudfront_distribution.frontend.id }
output "frontend_url" { value = "https://${aws_cloudfront_distribution.frontend.domain_name}" }
output "database_secret_arn" {
  value     = aws_secretsmanager_secret.database.arn
  sensitive = true
}
