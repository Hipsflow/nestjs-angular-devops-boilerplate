resource "random_password" "database" {
  count            = var.enable_rds && var.database_password == null ? 1 : 0
  length           = 32
  special          = true
  override_special = "!#$%&*+-=?"
}
locals {
  effective_database_password = var.enable_rds ? coalesce(var.database_password, try(random_password.database[0].result, null)) : null
}
resource "aws_secretsmanager_secret" "database" {
  name                    = "${local.name}/database"
  recovery_window_in_days = var.environment == "production" ? 30 : 7
}
resource "aws_secretsmanager_secret_version" "database" {
  count         = var.enable_rds ? 1 : 0
  secret_id     = aws_secretsmanager_secret.database.id
  secret_string = jsonencode({ username = var.database_username, password = local.effective_database_password })
}
resource "aws_db_subnet_group" "main" {
  count      = var.enable_rds ? 1 : 0
  name       = local.name
  subnet_ids = aws_subnet.private[*].id
}
resource "aws_db_instance" "postgres" {
  count                     = var.enable_rds ? 1 : 0
  identifier                = substr("${local.name}-postgres", 0, 63)
  engine                    = "postgres"
  engine_version            = "16.6"
  instance_class            = var.database_instance_class
  allocated_storage         = 20
  max_allocated_storage     = 100
  storage_type              = "gp3"
  storage_encrypted         = true
  db_name                   = var.database_name
  username                  = var.database_username
  password                  = local.effective_database_password
  db_subnet_group_name      = aws_db_subnet_group.main[0].name
  vpc_security_group_ids    = [aws_security_group.database.id]
  publicly_accessible       = false
  multi_az                  = var.environment == "production"
  deletion_protection       = var.environment == "production"
  skip_final_snapshot       = var.environment != "production"
  final_snapshot_identifier = var.environment == "production" ? "${local.name}-final" : null
  backup_retention_period   = var.environment == "production" ? 14 : 1
  depends_on                = [aws_secretsmanager_secret_version.database]
}
