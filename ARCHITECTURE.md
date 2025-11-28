# Arquitectura del Sistema

Este documento describe la arquitectura técnica del proyecto DevOps CI/CD Demo.

## 📐 Diagrama de Arquitectura General

```
┌─────────────────────────────────────────────────────────────────┐
│                        GitHub Repository                         │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Source Code │  │  Dockerfile  │  │  Terraform   │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└────────────┬────────────────────────────────────────────────────┘
             │
             │ Push/PR
             │
             v
┌─────────────────────────────────────────────────────────────────┐
│                      GitHub Actions (CI/CD)                      │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Build & Test │→ │ Code Quality │→ │   Security   │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Docker Build │→ │   Deploy     │→ │   Monitor    │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
             │                          │
             │ Docker Image             │ Terraform Apply
             v                          v
┌──────────────────────┐    ┌───────────────────────────┐
│    Docker Hub        │    │         AWS Cloud         │
│                      │    │                           │
│  Image Registry      │    │  ┌─────────────────────┐ │
└──────────────────────┘    │  │    VPC (10.0.0.0/16)│ │
                            │  │                     │ │
                            │  │  ┌──────────────┐  │ │
                            │  │  │Public Subnets│  │ │
                            │  │  │   + ALB      │  │ │
                            │  │  └──────┬───────┘  │ │
                            │  │         │          │ │
                            │  │  ┌──────v───────┐  │ │
                            │  │  │Private Subnets│ │
                            │  │  │  + ECS Fargate│ │
                            │  │  │  + Containers │ │
                            │  │  └──────────────┘  │ │
                            │  └─────────────────────┘ │
                            └───────────────────────────┘
                                        │
                                        v
                            ┌───────────────────────────┐
                            │   Monitoring & Logs       │
                            │                           │
                            │  ┌──────────┐            │
                            │  │CloudWatch│            │
                            │  └──────────┘            │
                            │  ┌──────────┐            │
                            │  │Prometheus│            │
                            │  └──────────┘            │
                            │  ┌──────────┐            │
                            │  │ Grafana  │            │
                            │  └──────────┘            │
                            └───────────────────────────┘
```

## 🏗️ Componentes Principales

### 1. Aplicación Web (Node.js + Express)

**Ubicación**: `/server.js`, `/public/*`

**Responsabilidades**:
- Servir contenido estático (HTML, CSS, JS)
- Exponer endpoints REST:
  - `/health` - Health check
  - `/metrics` - Métricas para Prometheus
  - `/info` - Información de la aplicación
- Recolectar métricas de performance

**Stack**:
- Node.js 18
- Express.js
- prom-client (Prometheus client)

### 2. Contenedorización (Docker)

**Ubicación**: `/Dockerfile`, `/docker-compose.yml`

**Características**:
- Multi-stage build (builder + production)
- Usuario no-root para seguridad
- Health check integrado
- Optimización de capas

**Imágenes**:
- Base: `node:18-alpine`
- Producción: < 150MB

### 3. CI/CD Pipeline (GitHub Actions)

**Ubicación**: `/.github/workflows/ci-cd.yml`

**Jobs**:

#### 3.1 Build & Test
```yaml
- Checkout code
- Setup Node.js
- Install dependencies
- Run tests
- Upload coverage
```

#### 3.2 Code Quality
```yaml
- ESLint analysis
- SonarQube scan
- Quality gate check
```

#### 3.3 Security Scan
```yaml
- Snyk dependency scan
- Upload SARIF results
```

#### 3.4 Docker Build
```yaml
- Build Docker image
- Push to Docker Hub
- Snyk container scan
```

#### 3.5 Deploy
```yaml
- Terraform init
- Terraform plan
- Terraform apply
- Output deployment info
```

### 4. Infrastructure as Code (Terraform)

**Ubicación**: `/terraform/*`

#### Módulos:

##### 4.1 VPC Module
```
- VPC (10.0.0.0/16)
- 2 Public Subnets (AZ 1, AZ 2)
- 2 Private Subnets (AZ 1, AZ 2)
- Internet Gateway
- 2 NAT Gateways (HA)
- Route Tables
```

##### 4.2 Security Module
```
- ALB Security Group (80, 443)
- ECS Security Group (3000 from ALB)
```

##### 4.3 ECS Module
```
- ECS Cluster (Fargate)
- Task Definition
- ECS Service (2 tasks min)
- Target Group
- IAM Roles
```

##### 4.4 ALB Module
```
- Application Load Balancer
- HTTP Listener (80)
- Target Group forwarding
```

##### 4.5 Monitoring Module
```
- CloudWatch Log Group
- CPU Alarms
- Memory Alarms
```

### 5. Monitoreo (Prometheus + Grafana)

**Ubicación**: `/monitoring/*`

#### 5.1 Prometheus
**Puerto**: 9090

**Métricas recolectadas**:
- `http_requests_total` - Total de requests
- `http_request_duration_seconds` - Latencia
- `process_cpu_percent` - CPU
- `process_resident_memory_bytes` - Memoria
- Métricas default de Node.js

**Configuración**:
- Scrape interval: 15s
- Targets: App (3000), Prometheus (9090)

#### 5.2 Grafana
**Puerto**: 3001
**Credentials**: admin/admin

**Dashboards**:
- Request rate
- Error rate
- Latency (p50, p95, p99)
- CPU/Memory usage
- Active connections

### 6. Análisis de Código

#### 6.1 ESLint
**Config**: Airbnb base
**Rules**:
- Indent: 4 spaces
- No console (except server.js)
- Max line length: 120

#### 6.2 SonarQube
**Análisis**:
- Code smells
- Bugs
- Vulnerabilities
- Code coverage
- Technical debt

#### 6.3 Snyk
**Escaneos**:
- Dependencias NPM
- Imágenes Docker
- Severity threshold: High

## 🔄 Flujo de Datos

### Request Flow (Producción)

```
User Request
    │
    v
Internet Gateway
    │
    v
Application Load Balancer (Public Subnet)
    │
    v
Target Group
    │
    v
ECS Service (Private Subnet)
    │
    v
ECS Task (Container)
    │
    v
Node.js App
    │
    v
Response
```

### Deployment Flow

```
Developer Push
    │
    v
GitHub Actions Trigger
    │
    ├─> Build & Test
    ├─> Code Quality (ESLint, SonarQube)
    ├─> Security Scan (Snyk)
    │
    v
Docker Build & Push
    │
    v
Terraform Apply
    │
    ├─> Update Task Definition
    └─> ECS Rolling Update
        │
        v
    New Containers Running
```

### Monitoring Flow

```
Application Metrics
    │
    v
/metrics endpoint (Prometheus format)
    │
    v
Prometheus (scraping every 15s)
    │
    v
Grafana (visualization)
    │
    v
Dashboards & Alerts
```

## 🔐 Seguridad

### Capas de Seguridad

1. **Código**:
   - ESLint: Detecta patrones inseguros
   - SonarQube: Vulnerabilidades conocidas

2. **Dependencias**:
   - Snyk: Escaneo de vulnerabilidades
   - npm audit: Auditoría integrada

3. **Contenedor**:
   - Usuario no-root
   - Minimal base image (Alpine)
   - Multi-stage build
   - Snyk container scan

4. **Red**:
   - Private subnets para contenedores
   - Security groups restrictivos
   - ALB como único punto de entrada

5. **Acceso**:
   - IAM roles con permisos mínimos
   - Secrets en GitHub Secrets
   - No credenciales en código

## 📊 Escalabilidad

### Horizontal Scaling

ECS Auto Scaling basado en:
- CPU > 70%
- Memory > 70%
- Request count > threshold

### Vertical Scaling

Ajustar en Terraform:
```hcl
variable "cpu" {
  default = 256  # Aumentar según necesidad
}

variable "memory" {
  default = 512  # Aumentar según necesidad
}
```

### Alta Disponibilidad

- Multi-AZ deployment (2 AZs)
- 2 NAT Gateways (uno por AZ)
- Mínimo 2 tasks ECS
- Health checks automáticos
- Auto-healing de containers

## 💰 Costos Estimados (AWS)

| Recurso | Costo Mensual |
|---------|---------------|
| 2x NAT Gateway | ~$65 |
| ALB | ~$22 |
| ECS Fargate (2 tasks, 0.25 vCPU, 0.5GB) | ~$15 |
| CloudWatch Logs | ~$5 |
| Data Transfer | ~$10 |
| **Total** | **~$117/mes** |

**Optimizaciones posibles**:
- Usar 1 NAT Gateway en vez de 2 (-$32)
- Reducir desired count a 1 (-$7.5)
- Usar spot instances (no disponible en Fargate)

## 🔧 Mantenimiento

### Actualizaciones

**Node.js**:
```dockerfile
FROM node:18-alpine  # Cambiar versión aquí
```

**Terraform Providers**:
```hcl
terraform {
  required_providers {
    aws = {
      version = "~> 5.0"  # Actualizar según necesidad
    }
  }
}
```

### Backup y Recovery

**Terraform State**:
- Almacenado en S3
- Versionado habilitado
- Rollback posible con versiones anteriores

**Logs**:
- Retención: 7 días en CloudWatch
- Exportar a S3 para almacenamiento largo

### Monitoreo de Salud

**Indicadores clave**:
- Response time < 500ms (p95)
- Error rate < 1%
- CPU < 70%
- Memory < 80%
- Task count >= desired count

## 📚 Referencias

- [AWS ECS Best Practices](https://docs.aws.amazon.com/AmazonECS/latest/bestpracticesguide/)
- [Terraform AWS Provider Docs](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [Prometheus Best Practices](https://prometheus.io/docs/practices/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
