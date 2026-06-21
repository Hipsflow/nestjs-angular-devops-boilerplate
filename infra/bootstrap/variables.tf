variable "aws_region" {
  type    = string
  default = "us-east-1"
}
variable "project_name" {
  type    = string
  default = "nestjs-angular-devops-boilerplate"
}
variable "github_repository" {
  description = "GitHub repository in owner/name format. Never use a private project identifier."
  type        = string
}
variable "state_bucket_name" {
  description = "Globally unique S3 bucket name for Terraform state."
  type        = string
}
