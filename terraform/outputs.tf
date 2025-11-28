output "vpc_id" {
  description = "ID de la VPC"
  value       = module.vpc.vpc_id
}

output "ecs_cluster_name" {
  description = "Nombre del cluster ECS"
  value       = module.ecs.cluster_name
}

output "ecs_service_name" {
  description = "Nombre del servicio ECS"
  value       = module.ecs.service_name
}

output "alb_dns_name" {
  description = "DNS del Application Load Balancer"
  value       = module.alb.alb_dns_name
}

output "alb_url" {
  description = "URL del Application Load Balancer"
  value       = "http://${module.alb.alb_dns_name}"
}

output "cloudwatch_log_group" {
  description = "Nombre del grupo de logs de CloudWatch"
  value       = module.monitoring.log_group_name
}
