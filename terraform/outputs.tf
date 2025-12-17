output "instance_id" {
  description = "ID de la instancia EC2"
  value       = aws_instance.app.id
}

output "instance_public_ip" {
  description = "IP pública de la instancia EC2"
  value       = aws_instance.app.public_ip
}

output "elastic_ip" {
  description = "Elastic IP asociada a la instancia"
  value       = aws_eip.app.public_ip
}

output "security_group_id" {
  description = "ID del Security Group"
  value       = aws_security_group.app_sg.id
}

output "application_url" {
  description = "URL de la aplicación"
  value       = "http://${aws_eip.app.public_ip}"
}

output "ssh_command" {
  description = "Comando para conectarse por SSH"
  value       = "ssh -i your-key.pem ec2-user@${aws_eip.app.public_ip}"
}
