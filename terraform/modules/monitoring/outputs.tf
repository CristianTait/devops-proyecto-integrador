output "log_group_name" {
  description = "Nombre del log group"
  value       = aws_cloudwatch_log_group.app.name
}

output "cpu_alarm_arn" {
  description = "ARN del alarm de CPU"
  value       = aws_cloudwatch_metric_alarm.cpu_high.arn
}

output "memory_alarm_arn" {
  description = "ARN del alarm de memoria"
  value       = aws_cloudwatch_metric_alarm.memory_high.arn
}
