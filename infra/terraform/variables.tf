variable "aws_region" {
  type    = string
  default = "us-east-1"
}
variable "project_name" {
  type    = string
  default = "nestjs-angular-devops-boilerplate"
}
variable "environment" {
  type = string
  validation {
    condition     = contains(["development", "staging", "production"], var.environment)
    error_message = "Environment must be development, staging, or production."
  }
}
variable "api_image" {
  description = "Immutable API image URI including a tag or digest."
  type        = string
}
variable "api_desired_count" {
  type    = number
  default = 1
}
variable "api_cpu" {
  type    = number
  default = 256
}
variable "api_memory" {
  type    = number
  default = 512
}
variable "enable_nat_gateway" {
  description = "Required for private ECS tasks; incurs hourly and data processing charges."
  type        = bool
  default     = true
}
variable "enable_rds" {
  description = "Creates a private PostgreSQL instance and related billable resources."
  type        = bool
  default     = false
}
variable "database_instance_class" {
  type    = string
  default = "db.t4g.micro"
}
variable "database_name" {
  type    = string
  default = "boilerplate"
}
variable "database_username" {
  type    = string
  default = "boilerplate"
}
variable "database_password" {
  description = "Optional RDS password. Leave null to generate one; never commit a value."
  type        = string
  sensitive   = true
  default     = null
  nullable    = true
}
variable "allowed_cidr_blocks" {
  description = "CIDRs allowed to reach the public ALB."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}
