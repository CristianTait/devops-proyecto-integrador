# 🚀 Guía de Deployment a AWS con Docker

Guía completa para desplegar la aplicación en AWS usando **ECS Fargate** (contenedores Docker gestionados).

---

## 📋 Tabla de Contenidos

1. [Requisitos Previos](#requisitos-previos)
2. [Arquitectura en AWS](#arquitectura-en-aws)
3. [Configuración Inicial de AWS](#configuración-inicial-de-aws)
4. [Preparación de Docker](#preparación-de-docker)
5. [Configuración de Terraform](#configuración-de-terraform)
6. [Deployment Paso a Paso](#deployment-paso-a-paso)
7. [Verificación](#verificación)
8. [Monitoreo](#monitoreo)
9. [Troubleshooting](#troubleshooting)
10. [Costos y Optimización](#costos-y-optimización)

---

## 📦 Requisitos Previos

### Software Necesario

```bash
# Verificar instalaciones
node --version          # >= 18
docker --version        # >= 20.10
terraform --version     # >= 1.0
aws --version          # AWS CLI v2
```

### Instalar si falta algo:

**AWS CLI** (Windows):
```powershell
# Descargar e instalar desde:
https://awscli.amazonaws.com/AWSCLIV2.msi
```

**Terraform** (Windows):
```powershell
# Con Chocolatey:
choco install terraform

# O descargar desde:
https://www.terraform.io/downloads
```

---

## 🏗️ Arquitectura en AWS

### Componentes Desplegados

```
┌─────────────────────────────────────────────────────┐
│                    AWS Cloud                        │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │           VPC (10.0.0.0/16)                   │ │
│  │                                               │ │
│  │  ┌─────────────────────────────────────┐     │ │
│  │  │      Public Subnets (2 AZs)         │     │ │
│  │  │                                     │     │ │
│  │  │  ┌──────────────────────────────┐  │     │ │
│  │  │  │ Application Load Balancer    │  │     │ │
│  │  │  │ (Port 80)                    │  │     │ │
│  │  │  └──────────┬───────────────────┘  │     │ │
│  │  └─────────────┼──────────────────────┘     │ │
│  │                │                            │ │
│  │  ┌─────────────▼──────────────────────┐     │ │
│  │  │     Private Subnets (2 AZs)        │     │ │
│  │  │                                    │     │ │
│  │  │  ┌──────────────────────────────┐ │     │ │
│  │  │  │   ECS Fargate Cluster        │ │     │ │
│  │  │  │                              │ │     │ │
│  │  │  │  🐳 Container 1 (Task)       │ │     │ │
│  │  │  │  🐳 Container 2 (Task)       │ │     │ │
│  │  │  │                              │ │     │ │
│  │  │  │  Docker Image from Hub       │ │     │ │
│  │  │  │  Node.js App (Port 3000)     │ │     │ │
│  │  │  └──────────────────────────────┘ │     │ │
│  │  │                                    │     │ │
│  │  │  ┌──────────────────────────────┐ │     │ │
│  │  │  │      NAT Gateways (2)        │ │     │ │
│  │  │  │  (Internet Access)           │ │     │ │
│  │  │  └──────────────────────────────┘ │     │ │
│  │  └────────────────────────────────────┘     │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │           CloudWatch                          │ │
│  │  - Logs                                       │ │
│  │  - Metrics                                    │ │
│  │  - Alarms                                     │ │
│  └───────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### Servicios AWS Utilizados

| Servicio | Propósito | Costo Aprox/Mes |
|----------|-----------|-----------------|
| **ECS Fargate** | Ejecutar contenedores Docker | ~$15 |
| **ALB** | Load Balancer HTTP/HTTPS | ~$22 |
| **VPC** | Red privada virtual | Gratis |
| **NAT Gateway** (2) | Salida a internet desde subnets privadas | ~$65 |
| **CloudWatch** | Logs y monitoreo | ~$5 |
| **S3** | Terraform state | ~$0.50 |
| **ECR** (opcional) | Registry de imágenes Docker | ~$1 |
| **Total** | | **~$108/mes** |

---

## ⚙️ Configuración Inicial de AWS

### 1️⃣ Crear Cuenta AWS

1. Ir a https://aws.amazon.com/
2. Crear cuenta (requiere tarjeta de crédito)
3. Completar verificación

### 2️⃣ Crear Usuario IAM para Terraform

#### En AWS Console:

1. **Ir a IAM** → Users → Add users
2. **Nombre**: `terraform-devops`
3. **Access type**: ✅ Programmatic access
4. **Permissions**: Attach existing policies directly

   Agregar estas políticas:
   ```
   ✅ AmazonECS_FullAccess
   ✅ AmazonEC2ContainerRegistryFullAccess
   ✅ AmazonVPCFullAccess
   ✅ IAMFullAccess
   ✅ AmazonS3FullAccess
   ✅ CloudWatchFullAccess
   ✅ ElasticLoadBalancingFullAccess
   ```

5. **Tags** (opcional): `Project=DevOps`
6. **Create user**
7. **⚠️ IMPORTANTE**: Guardar credenciales:
   - Access Key ID
   - Secret Access Key

### 3️⃣ Configurar AWS CLI Localmente

```bash
# Configurar credenciales
aws configure

# Ingresar:
AWS Access Key ID: [tu-access-key]
AWS Secret Access Key: [tu-secret-key]
Default region name: us-east-1
Default output format: json
```

#### Verificar:
```bash
# Verificar identidad
aws sts get-caller-identity

# Deberías ver:
{
  "UserId": "...",
  "Account": "123456789012",
  "Arn": "arn:aws:iam::123456789012:user/terraform-devops"
}
```

### 4️⃣ Crear Bucket S3 para Terraform State

```bash
# Crear bucket (usa un nombre único)
aws s3 mb s3://devops-terraform-state-TU-NOMBRE --region us-east-1

# Habilitar versionado (para rollback)
aws s3api put-bucket-versioning \
  --bucket devops-terraform-state-TU-NOMBRE \
  --versioning-configuration Status=Enabled

# Habilitar encriptación
aws s3api put-bucket-encryption \
  --bucket devops-terraform-state-TU-NOMBRE \
  --server-side-encryption-configuration \
  '{"Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"AES256"}}]}'

# Verificar
aws s3 ls
```

---

## 🐳 Preparación de Docker

### 1️⃣ Build Local de la Imagen

```bash
# Desde la raíz del proyecto
docker build -t devops-cicd-demo:latest .

# Verificar que se creó
docker images | grep devops
```

### 2️⃣ Probar Localmente

```bash
# Ejecutar contenedor
docker run -p 3000:3000 devops-cicd-demo:latest

# Probar en otra terminal
curl http://localhost:3000/health

# Detener: Ctrl+C
```

### 3️⃣ Push a Docker Hub

```bash
# Login
docker login -u TU_USUARIO

# Tag la imagen
docker tag devops-cicd-demo:latest TU_USUARIO/devops-cicd-demo:latest

# Push
docker push TU_USUARIO/devops-cicd-demo:latest

# Verificar en: https://hub.docker.com/
```

### 4️⃣ Alternativa: Usar Amazon ECR (Opcional)

Si prefieres usar el registry de AWS:

```bash
# Obtener login para ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Crear repositorio
aws ecr create-repository --repository-name devops-cicd-demo --region us-east-1

# Tag
docker tag devops-cicd-demo:latest ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/devops-cicd-demo:latest

# Push
docker push ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/devops-cicd-demo:latest
```

---

## 🔧 Configuración de Terraform

### 1️⃣ Actualizar Backend de Terraform

Editar `terraform/main.tf`:

```hcl
terraform {
  backend "s3" {
    bucket = "devops-terraform-state-TU-NOMBRE"  # ← Cambiar aquí
    key    = "devops-cicd-demo/terraform.tfstate"
    region = "us-east-1"
  }
}
```

### 2️⃣ Crear Archivo de Variables

Crear `terraform/terraform.tfvars`:

```hcl
# Proyecto
project_name = "devops-cicd-demo"
environment  = "production"

# Región AWS
aws_region = "us-east-1"

# Docker
docker_image = "TU_USUARIO/devops-cicd-demo:latest"  # ← Cambiar aquí

# Networking
vpc_cidr = "10.0.0.0/16"

# ECS
desired_count = 2
cpu           = 256   # 0.25 vCPU
memory        = 512   # 512 MB
container_port = 3000
```

### 3️⃣ Validar Configuración

```bash
cd terraform

# Formatear
terraform fmt -recursive

# Validar sintaxis
terraform validate

# Deberías ver: Success!
```

---

## 🚀 Deployment Paso a Paso

### Paso 1: Inicializar Terraform

```bash
cd terraform

# Inicializar
terraform init

# Deberías ver:
# ✅ Terraform has been successfully initialized!
```

### Paso 2: Planificar (Ver qué se va a crear)

```bash
terraform plan

# Revisa el output:
# - Cuántos recursos se crearán
# - Estimado de costos
# - Configuración
```

Deberías ver algo como:
```
Plan: 25 to add, 0 to change, 0 to destroy
```

### Paso 3: Aplicar (Crear Infraestructura)

⚠️ **IMPORTANTE**: Esto creará recursos que CUESTAN DINERO (~$108/mes)

```bash
# Aplicar
terraform apply

# Revisar el plan
# Escribir: yes

# Esperar ~10-15 minutos (se crean muchos recursos)
```

### Paso 4: Obtener Outputs

```bash
# Ver outputs
terraform output

# Deberías ver:
# alb_url = "http://devops-prod-alb-123456789.us-east-1.elb.amazonaws.com"
# ecs_cluster_name = "devops-production-cluster"
# vpc_id = "vpc-123456789"
```

---

## ✅ Verificación

### 1️⃣ Verificar ECS Cluster

```bash
# Listar clusters
aws ecs list-clusters

# Describir cluster
aws ecs describe-clusters --clusters devops-production-cluster

# Ver tasks corriendo
aws ecs list-tasks --cluster devops-production-cluster
```

### 2️⃣ Verificar Load Balancer

```bash
# Obtener DNS del ALB
terraform output alb_url

# O con AWS CLI
aws elbv2 describe-load-balancers --names devops-production-alb
```

### 3️⃣ Probar la Aplicación

```bash
# Obtener URL
ALB_URL=$(terraform output -raw alb_url)

# Probar health
curl $ALB_URL/health

# Probar dashboard
echo "$ALB_URL/dashboard.html"
# Abrir en navegador
```

### 4️⃣ Ver Logs

```bash
# En AWS Console
# CloudWatch → Log groups → /ecs/devops-production

# O con CLI
aws logs tail /ecs/devops-production --follow
```

---

## 📊 Monitoreo

### CloudWatch Metrics

En AWS Console → CloudWatch → Metrics:

- **ECS Cluster**: CPU, Memory, Task Count
- **ALB**: Request Count, Response Time, Error Rate
- **Target Group**: Healthy/Unhealthy Hosts

### Alarmas Configuradas

El Terraform ya crea estas alarmas:

1. **CPU High** (> 80% por 5 min)
2. **Memory High** (> 80% por 5 min)

Ver alarmas:
```bash
aws cloudwatch describe-alarms
```

### Dashboards

Crear dashboard en CloudWatch:
1. CloudWatch → Dashboards → Create dashboard
2. Agregar widgets de métricas ECS y ALB
3. Guardar

---

## 🐛 Troubleshooting

### Problema: Tasks no inician

```bash
# Ver eventos del servicio
aws ecs describe-services \
  --cluster devops-production-cluster \
  --services devops-production-service

# Ver logs de tasks fallidas
aws logs tail /ecs/devops-production --since 1h
```

**Posibles causas**:
- ❌ Imagen Docker no existe
- ❌ Credenciales ECR/Docker Hub incorrectas
- ❌ Health check falla
- ❌ Security group bloqueando tráfico

### Problema: ALB retorna 503

```bash
# Verificar targets
aws elbv2 describe-target-health \
  --target-group-arn $(terraform output -raw target_group_arn)
```

**Posibles causas**:
- ❌ Tasks no están healthy
- ❌ Security group no permite tráfico del ALB a ECS
- ❌ Health check path incorrecto

### Problema: No hay logs

```bash
# Verificar que el log group existe
aws logs describe-log-groups --log-group-name-prefix /ecs/devops

# Verificar permisos IAM de la task
aws iam get-role --role-name devops-production-ecs-execution-role
```

### Problema: Costos muy altos

Ver sección de [Costos y Optimización](#costos-y-optimización) abajo.

---

## 💰 Costos y Optimización

### Desglose de Costos (us-east-1)

| Recurso | Unidad | Costo/Mes | Optimización |
|---------|--------|-----------|--------------|
| **NAT Gateway (2)** | $0.045/hora × 2 | **$65** | ⚠️ Usar solo 1 |
| **ALB** | $0.0225/hora | **$16** | - |
| **ECS Fargate** (2 tasks) | 0.25 vCPU, 0.5GB | **$15** | ⬇️ Reducir a 1 task |
| **Data Transfer** | Variable | **$10** | - |
| **CloudWatch** | Logs + Metrics | **$5** | ⬇️ Reducir retención |
| **S3** | State file | **$0.50** | - |
| **TOTAL** | | **~$112** | **Optimizado: ~$47** |

### 🔻 Optimizaciones para Reducir Costos

#### 1. Usar Solo 1 NAT Gateway (-$32/mes)

Editar `terraform/modules/vpc/main.tf`:

```hcl
# Cambiar de count = 2 a count = 1
resource "aws_nat_gateway" "main" {
  count         = 1  # ← Cambiar aquí
  allocation_id = aws_eip.nat[count.index].id
  subnet_id     = aws_subnet.public[count.index].id
  ...
}

resource "aws_route_table" "private" {
  count  = 2
  vpc_id = aws_vpc.main.id

  route {
    cidr_block     = "0.0.0.0/0"
    nat_gateway_id = aws_nat_gateway.main[0].id  # ← Usar siempre el primero
  }
  ...
}
```

#### 2. Reducir Desired Count (-$7.5/mes)

Editar `terraform/terraform.tfvars`:

```hcl
desired_count = 1  # En vez de 2
```

#### 3. Reducir Recursos de CPU/Memory

Editar `terraform/terraform.tfvars`:

```hcl
cpu    = 256   # Mínimo
memory = 512   # Mínimo
```

#### 4. Reducir Retención de Logs (-$2/mes)

Editar `terraform/modules/monitoring/main.tf`:

```hcl
resource "aws_cloudwatch_log_group" "app" {
  retention_in_days = 1  # En vez de 7
  ...
}
```

#### 5. Usar Spot Instances (No disponible en Fargate)

Para costos aún menores, considera migrar a ECS EC2 con Spot Instances.

### 📊 Costos Optimizados

Con todas las optimizaciones:

```
NAT Gateway (1):      $32
ALB:                  $16
ECS Fargate (1 task): $7.5
CloudWatch:           $3
Data Transfer:        $5
S3:                   $0.50
─────────────────────────
TOTAL:                ~$64/mes
```

### ⚠️ Trade-offs de Optimizaciones

| Optimización | Ahorro | Pérdida |
|--------------|--------|---------|
| 1 NAT Gateway | $32 | ❌ No high availability |
| 1 Task | $7.5 | ❌ No redundancia |
| Logs 1 día | $2 | ❌ Menos histórico |

---

## 🗑️ Destruir Infraestructura

Cuando quieras eliminar TODO:

```bash
cd terraform

# Ver qué se va a destruir
terraform plan -destroy

# Destruir
terraform destroy

# Confirmar: yes
```

⚠️ **IMPORTANTE**: Esto eliminará TODO. No hay rollback.

---

## 📚 Comandos Útiles

### Terraform

```bash
# Ver estado actual
terraform show

# Ver outputs
terraform output

# Actualizar solo un módulo
terraform apply -target=module.ecs

# Importar recurso existente
terraform import aws_vpc.main vpc-123456

# Ver plan sin colores (para logs)
terraform plan -no-color
```

### AWS CLI - ECS

```bash
# Listar clusters
aws ecs list-clusters

# Describir servicio
aws ecs describe-services --cluster NOMBRE --services NOMBRE

# Ver tasks
aws ecs list-tasks --cluster NOMBRE

# Logs de task específica
aws logs get-log-events --log-group-name /ecs/devops-production --log-stream-name STREAM

# Forzar nuevo deployment
aws ecs update-service --cluster NOMBRE --service NOMBRE --force-new-deployment
```

### AWS CLI - ALB

```bash
# Listar load balancers
aws elbv2 describe-load-balancers

# Ver target groups
aws elbv2 describe-target-groups

# Ver health de targets
aws elbv2 describe-target-health --target-group-arn ARN
```

---

## 🎓 Próximos Pasos

Una vez desplegado:

1. ✅ **HTTPS**: Agregar certificado SSL con ACM
2. ✅ **Auto-scaling**: Configurar scaling automático
3. ✅ **CI/CD**: Conectar GitHub Actions (ya configurado)
4. ✅ **Dominio**: Configurar Route 53
5. ✅ **Backup**: Configurar snapshots
6. ✅ **Monitoring**: Configurar alertas SNS

---

## 📞 Soporte

**Problemas comunes**:
1. Ver sección de Troubleshooting arriba
2. Revisar logs de CloudWatch
3. Verificar security groups
4. Revisar eventos de ECS

**Documentación oficial**:
- [AWS ECS](https://docs.aws.amazon.com/ecs/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)

---

## ✅ Checklist Final

Antes de considerar el deployment completo:

- [ ] Bucket S3 para Terraform creado
- [ ] Usuario IAM con permisos correctos
- [ ] AWS CLI configurado
- [ ] Imagen Docker en Docker Hub o ECR
- [ ] Terraform init exitoso
- [ ] Terraform plan revisado
- [ ] Terraform apply exitoso
- [ ] ALB respondiendo
- [ ] Tasks en estado RUNNING
- [ ] Health checks pasando
- [ ] Dashboard accesible
- [ ] Logs visibles en CloudWatch
- [ ] Costos monitoreados
- [ ] Alarmas configuradas

---

**¡Deployment completado! 🎉**

Tu aplicación ahora está corriendo en AWS con Docker en ECS Fargate, completamente gestionada y escalable.
