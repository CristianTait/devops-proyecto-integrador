variable "project_name" {
  description = "Nombre del proyecto"
  type        = string
}

variable "environment" {
  description = "Ambiente"
  type        = string
}

variable "docker_image" {
  description = "Imagen Docker"
  type        = string
}

variable "vpc_id" {
  description = "ID de la VPC"
  type        = string
}

variable "private_subnet_ids" {
  description = "IDs de subnets privadas"
  type        = list(string)
}

variable "public_subnet_ids" {
  description = "IDs de subnets públicas"
  type        = list(string)
}

variable "security_group_id" {
  description = "ID del security group"
  type        = string
}

variable "cpu" {
  description = "CPU para la tarea"
  type        = number
  default     = 256
}

variable "memory" {
  description = "Memoria para la tarea"
  type        = number
  default     = 512
}

variable "desired_count" {
  description = "Número deseado de tareas"
  type        = number
  default     = 2
}
