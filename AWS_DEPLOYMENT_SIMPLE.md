# 🚀 Deployment Simple a AWS EC2 con Docker

Guía para desplegar la aplicación en **1 servidor EC2** con Docker de forma económica y funcional.

---

## 💰 Costo Estimado

**Total: ~$10-15/mes** (vs $108/mes con ECS + ALB)

| Recurso | Costo/Mes |
|---------|-----------|
| EC2 t3.micro (2 vCPU, 1GB RAM) | ~$10 |
| Elastic IP (opcional) | Gratis si está en uso |
| Storage 8GB | ~$1 |
| Data Transfer | ~$1-2 |
| **TOTAL** | **~$12/mes** |

---

## 🏗️ Arquitectura Simple

```
┌────────────────────────────────────────┐
│           AWS EC2 Instance             │
│    (Amazon Linux 2023 + Docker)        │
│                                        │
│  ┌──────────────────────────────────┐ │
│  │     Docker Compose Stack         │ │
│  │                                  │ │
│  │  🐳 App Container (Port 3000)   │ │
│  │  📊 Prometheus (Port 9090)      │ │
│  │  📈 Grafana (Port 3001)         │ │
│  │  🔍 SonarQube (Port 9000)       │ │
│  └──────────────────────────────────┘ │
│                                        │
│  Security Group:                       │
│  - 22 (SSH)                           │
│  - 3000 (App)                         │
│  - 9090 (Prometheus)                  │
│  - 3001 (Grafana)                     │
└────────────────────────────────────────┘
        │
        v
   Internet (Elastic IP)
```

---

## 📋 Requisitos Previos

- Cuenta AWS
- AWS CLI instalado
- Git Bash o terminal (Windows)

---

## 🚀 Opción 1: Manual (AWS Console) - Más Fácil

### Paso 1: Crear Instancia EC2

1. **Login a AWS Console**: https://console.aws.amazon.com/
2. **Ir a EC2** → Instances → Launch Instance

3. **Configuración**:

   **Name**: `devops-demo-server`

   **AMI**: Amazon Linux 2023 AMI (Free tier eligible)

   **Instance type**: `t3.micro` o `t2.micro` (Free tier)
   - 2 vCPU
   - 1 GB RAM

   **Key pair**:
   - Create new key pair
   - Name: `devops-key`
   - Type: RSA
   - Format: `.pem` (Mac/Linux) o `.ppk` (Windows PuTTY)
   - **⚠️ Descargar y guardar** (no podrás descargarlo después)

   **Network settings**:
   - ✅ Allow SSH from: My IP (tu IP)
   - ✅ Allow HTTP from: Anywhere
   - ✅ Allow HTTPS from: Anywhere

   **Configure storage**: 8 GB gp3 (suficiente)

4. **Launch instance** → Wait ~1 min

5. **Obtener IP pública**:
   - Seleccionar instancia
   - Copiar "Public IPv4 address"

### Paso 2: Conectar a EC2

**Desde Windows (Git Bash o PowerShell)**:

```bash
# Cambiar permisos de la key (solo primera vez)
chmod 400 devops-key.pem

# Conectar por SSH
ssh -i devops-key.pem ec2-user@TU_IP_PUBLICA

# Ejemplo:
# ssh -i devops-key.pem ec2-user@3.85.123.45
```

**Alternativa Windows (PuTTY)**:
1. Abrir PuTTY
2. Host: `ec2-user@TU_IP_PUBLICA`
3. SSH → Auth → Cargar tu `.ppk` key
4. Open

### Paso 3: Instalar Docker en EC2

Una vez conectado por SSH:

```bash
# Actualizar sistema
sudo dnf update -y

# Instalar Docker
sudo dnf install docker -y

# Iniciar servicio Docker
sudo systemctl start docker
sudo systemctl enable docker

# Agregar usuario al grupo docker
sudo usermod -aG docker ec2-user

# Instalar Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verificar instalación
docker --version
docker-compose --version

# Logout y login de nuevo para aplicar permisos
exit
# Volver a conectar con ssh
```

### Paso 4: Subir Código al EC2

**Desde tu máquina local (Git Bash)**:

```bash
# Opción A: Clonar desde GitHub (si ya lo subiste)
ssh -i devops-key.pem ec2-user@TU_IP_PUBLICA
git clone https://github.com/TU_USUARIO/devops.git
cd devops

# Opción B: Copiar archivos localmente con SCP
# Desde tu máquina (en la carpeta del proyecto):
scp -i devops-key.pem -r * ec2-user@TU_IP_PUBLICA:/home/ec2-user/devops/

# O comprimir y subir:
tar -czf proyecto.tar.gz .
scp -i devops-key.pem proyecto.tar.gz ec2-user@TU_IP_PUBLICA:/home/ec2-user/
ssh -i devops-key.pem ec2-user@TU_IP_PUBLICA
tar -xzf proyecto.tar.gz -C devops
cd devops
```

### Paso 5: Ejecutar Docker Compose

```bash
# En el EC2, dentro de la carpeta del proyecto
cd /home/ec2-user/devops

# Instalar dependencias (para build)
sudo dnf install nodejs npm -y

# Ejecutar docker-compose
docker-compose up -d

# Ver logs
docker-compose logs -f

# Verificar que están corriendo
docker-compose ps
```

### Paso 6: Configurar Security Group

Volver a AWS Console → EC2 → Security Groups:

1. Seleccionar el security group de tu instancia
2. **Edit inbound rules** → Add rules:

```
Type            Port    Source          Description
SSH             22      My IP           SSH access
Custom TCP      3000    0.0.0.0/0       App
Custom TCP      9090    0.0.0.0/0       Prometheus
Custom TCP      3001    0.0.0.0/0       Grafana
Custom TCP      9000    0.0.0.0/0       SonarQube (opcional)
```

3. Save rules

### Paso 7: Acceder a la Aplicación

```
🏠 App:        http://TU_IP_PUBLICA:3000
📊 Dashboard:  http://TU_IP_PUBLICA:3000/dashboard.html
📈 Prometheus: http://TU_IP_PUBLICA:9090
📉 Grafana:    http://TU_IP_PUBLICA:3001  (admin/admin)
🔍 SonarQube:  http://TU_IP_PUBLICA:9000  (admin/admin)
```

### Paso 8: (Opcional) Asignar IP Fija

Por defecto, la IP pública cambia si apagas/enciendes la instancia.

**Crear Elastic IP**:

1. EC2 Console → Elastic IPs → Allocate Elastic IP address
2. Allocate
3. Actions → Associate Elastic IP address
4. Instance: Seleccionar tu instancia
5. Associate

Ahora tu IP no cambiará! 🎉

---

## 🚀 Opción 2: Con Terraform (Automatizado)

### Terraform Simple para EC2

Crear `terraform-simple/main.tf`:

```hcl
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

# Security Group
resource "aws_security_group" "devops" {
  name        = "devops-demo-sg"
  description = "Security group for DevOps demo"

  # SSH
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]  # Cambiar a tu IP para más seguridad
  }

  # App
  ingress {
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Prometheus
  ingress {
    from_port   = 9090
    to_port     = 9090
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Grafana
  ingress {
    from_port   = 3001
    to_port     = 3001
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Outbound
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "devops-demo-sg"
  }
}

# Key Pair (necesitas tener la key previamente)
resource "aws_key_pair" "devops" {
  key_name   = "devops-key"
  public_key = file("~/.ssh/id_rsa.pub")  # O tu ruta de key pública
}

# EC2 Instance
resource "aws_instance" "devops" {
  ami           = "ami-0230bd60aa48260c6"  # Amazon Linux 2023 us-east-1
  instance_type = "t3.micro"
  key_name      = aws_key_pair.devops.key_name

  vpc_security_group_ids = [aws_security_group.devops.id]

  root_block_device {
    volume_size = 8
    volume_type = "gp3"
  }

  user_data = <<-EOF
              #!/bin/bash
              dnf update -y
              dnf install -y docker git
              systemctl start docker
              systemctl enable docker
              usermod -aG docker ec2-user
              curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
              chmod +x /usr/local/bin/docker-compose
              EOF

  tags = {
    Name = "devops-demo-server"
  }
}

# Elastic IP
resource "aws_eip" "devops" {
  instance = aws_instance.devops.id
  domain   = "vpc"

  tags = {
    Name = "devops-demo-eip"
  }
}

# Outputs
output "public_ip" {
  value = aws_eip.devops.public_ip
}

output "ssh_command" {
  value = "ssh -i devops-key.pem ec2-user@${aws_eip.devops.public_ip}"
}
```

### Ejecutar Terraform

```bash
cd terraform-simple

# Inicializar
terraform init

# Ver plan
terraform plan

# Aplicar
terraform apply

# Obtener IP
terraform output public_ip
```

---

## 🔄 CI/CD con GitHub Actions (Actualizado)

Simplificar `.github/workflows/ci-cd.yml` para solo hacer deploy a EC2:

```yaml
name: Deploy to EC2

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Deploy to EC2
        env:
          PRIVATE_KEY: ${{ secrets.EC2_SSH_KEY }}
          HOST: ${{ secrets.EC2_HOST }}
          USER: ec2-user
        run: |
          echo "$PRIVATE_KEY" > private_key.pem
          chmod 600 private_key.pem

          # Copiar archivos
          scp -i private_key.pem -r * $USER@$HOST:/home/ec2-user/devops/

          # Reiniciar docker-compose
          ssh -i private_key.pem $USER@$HOST << 'EOF'
            cd /home/ec2-user/devops
            docker-compose down
            docker-compose up -d --build
          EOF
```

**Secrets a configurar en GitHub**:
```
EC2_SSH_KEY = (contenido de devops-key.pem)
EC2_HOST = (tu IP pública o Elastic IP)
```

---

## 📊 Gestión del Servidor

### Comandos Útiles

```bash
# Ver servicios corriendo
docker-compose ps

# Ver logs en tiempo real
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f app

# Reiniciar servicios
docker-compose restart

# Detener todo
docker-compose down

# Iniciar todo
docker-compose up -d

# Ver uso de recursos
docker stats

# Ver uso de disco
df -h

# Ver memoria
free -h

# Ver procesos
top
```

### Actualizar la Aplicación

```bash
# Opción 1: Git pull (si usas Git)
cd /home/ec2-user/devops
git pull
docker-compose up -d --build

# Opción 2: Copiar archivos nuevos desde local
scp -i devops-key.pem -r * ec2-user@TU_IP:/home/ec2-user/devops/
ssh -i devops-key.pem ec2-user@TU_IP
cd /home/ec2-user/devops
docker-compose up -d --build
```

### Backup

```bash
# Backup de volúmenes Docker
docker run --rm --volumes-from CONTAINER_NAME \
  -v $(pwd):/backup ubuntu tar czf /backup/backup.tar.gz /data

# Backup de logs
tar -czf logs-backup-$(date +%Y%m%d).tar.gz /var/lib/docker/volumes/
```

---

## 🔐 Seguridad Básica

### 1. Restringir SSH

Editar security group para SSH solo desde tu IP:

```
Type: SSH
Port: 22
Source: MI_IP/32  # Solo tu IP
```

### 2. Configurar Firewall en EC2

```bash
# Instalar y configurar firewalld (viene preinstalado en Amazon Linux 2023)
sudo dnf install firewalld -y

# Iniciar firewalld
sudo systemctl start firewalld
sudo systemctl enable firewalld

# Permitir puertos de la app
sudo firewall-cmd --permanent --add-port=22/tcp
sudo firewall-cmd --permanent --add-port=3000/tcp
sudo firewall-cmd --permanent --add-port=9090/tcp
sudo firewall-cmd --permanent --add-port=3001/tcp

# Recargar configuración
sudo firewall-cmd --reload

# Ver status
sudo firewall-cmd --list-all
```

### 3. Actualizar Sistema Regularmente

```bash
# Actualizar paquetes
sudo dnf update -y

# Configurar actualizaciones automáticas
sudo dnf install dnf-automatic -y
sudo systemctl enable --now dnf-automatic.timer

# Ver estado de actualizaciones automáticas
sudo systemctl status dnf-automatic.timer
```

---

## 🐛 Troubleshooting

### Problema: No puedo conectar por SSH

```bash
# Verificar que la key tiene permisos correctos
chmod 400 devops-key.pem

# Verificar Security Group permite tu IP
# AWS Console → EC2 → Security Groups → Inbound rules
```

### Problema: Puertos no responden

```bash
# Verificar que Docker está corriendo
docker ps

# Verificar logs
docker-compose logs

# Verificar Security Group
# AWS Console → EC2 → Security Groups
```

### Problema: Docker sin memoria

```bash
# Limpiar imágenes no usadas
docker system prune -a

# Ver uso de disco
df -h

# Si hace falta espacio, aumentar volumen EBS en AWS Console
```

### Problema: Instancia muy lenta

```bash
# Verificar uso de recursos
htop  # o top

# Si necesitas más recursos:
# AWS Console → EC2 → Instance → Actions → Instance Type → Cambiar a t3.small
```

---

## 💡 Optimizaciones

### 1. Reducir Servicios

Si quieres aún menos recursos, editar `docker-compose.yml`:

```yaml
# Comentar servicios que no necesitas:
services:
  app:
    # ... mantener

  # prometheus:      # Comentar si no usas
  #   ...

  # grafana:         # Comentar si no usas
  #   ...

  # sonarqube:       # Comentar si no usas
  #   ...
```

Reiniciar:
```bash
docker-compose up -d
```

### 2. Usar Imagen Docker Hub

En vez de construir en EC2:

```yaml
services:
  app:
    image: TU_USUARIO/devops-cicd-demo:latest  # Usar imagen publicada
    # build: .  # Comentar esto
```

### 3. Logs Rotativos

```bash
# Configurar logrotate
sudo nano /etc/docker/daemon.json

{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}

sudo systemctl restart docker
```

---

## 📈 Monitoreo Simple

### CloudWatch Agent (Opcional)

```bash
# Instalar CloudWatch agent
sudo dnf install amazon-cloudwatch-agent -y

# Configurar (requiere IAM role)
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-config-wizard

# Iniciar el agente
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config \
  -m ec2 \
  -s \
  -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json
```

### Alertas por Email (Simple)

Crear script `check_health.sh`:

```bash
#!/bin/bash
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health)

if [ $RESPONSE -ne 200 ]; then
  echo "App is down!" | mail -s "DevOps App Alert" tu@email.com
fi
```

Agregar a cron:
```bash
crontab -e
# Verificar cada 5 minutos
*/5 * * * * /home/ec2-user/check_health.sh
```

---

## 🗑️ Destruir Todo

### Opción 1: Manual (AWS Console)

1. EC2 → Instances → Seleccionar instancia
2. Instance state → Terminate instance
3. (Si creaste) Elastic IPs → Release address

### Opción 2: Terraform

```bash
cd terraform-simple
terraform destroy
```

---

## 📊 Comparación de Costos

| Configuración | Costo/Mes | Pros | Contras |
|---------------|-----------|------|---------|
| **EC2 Simple** | **$12** | ✅ Económico<br>✅ Simple<br>✅ Control total | ❌ Sin HA<br>❌ Sin auto-scaling<br>❌ Manual |
| **ECS Fargate Completo** | $108 | ✅ Managed<br>✅ HA<br>✅ Auto-scale | ❌ Caro<br>❌ Complejo |
| **ECS Fargate Optimizado** | $64 | ✅ Managed<br>✅ Más barato | ❌ Aún caro |

**Recomendación**: Empieza con EC2 Simple, migra a ECS cuando necesites escalar.

---

## ✅ Checklist

- [ ] Cuenta AWS creada
- [ ] Instancia EC2 creada (t3.micro)
- [ ] Key pair descargada y guardada
- [ ] Conectado por SSH a EC2
- [ ] Docker y Docker Compose instalados
- [ ] Código subido al EC2
- [ ] docker-compose up ejecutado
- [ ] Security Group configurado (puertos abiertos)
- [ ] App accesible desde navegador
- [ ] Dashboard funcionando
- [ ] (Opcional) Elastic IP asignada

---

## 🎯 Próximos Pasos

1. ✅ **Dominio**: Comprar dominio y apuntarlo a tu IP
2. ✅ **HTTPS**: Configurar SSL con Let's Encrypt (gratis)
3. ✅ **CI/CD**: Configurar GitHub Actions para deploy automático
4. ✅ **Backup**: Configurar snapshots automáticos
5. ✅ **Monitoreo**: CloudWatch o Datadog

---

**¡Deployment simple completado! 🎉**

Costo: **~$12/mes** vs $108/mes con ECS Fargate

Tu aplicación está corriendo en AWS de forma económica y funcional.
