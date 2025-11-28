variable "project_name" {
  description = "Nombre del proyecto"
  type        = string
}

variable "environment" {
  description = "Ambiente"
  type        = string
}

variable "vpc_id" {
  description = "ID de la VPC"
  type        = string
}

variable "public_subnet_ids" {
  description = "IDs de subnets públicas"
  type        = list(string)
}

variable "security_group_id" {
  description = "ID del security group"
  type        = string
}

variable "target_group_arn" {
  description = "ARN del target group"
  type        = string
}
