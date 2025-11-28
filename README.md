# DevOps CI/CD Demo Project

Proyecto completo de CI/CD implementando un pipeline automatizado con GitHub Actions, Docker, Terraform, y herramientas de seguridad y monitoreo.

## 📋 Stack Tecnológico

| Categoría | Herramienta |
|-----------|-------------|
| **CI/CD** | GitHub Actions |
| **IaC** | Terraform |
| **Contenedores** | Docker |
| **Seguridad** | SonarQube, ESLint, Snyk |
| **Monitoreo** | Prometheus, Grafana |
| **Cloud** | AWS (ECS Fargate) |

## 🚀 Flujo del Pipeline

```
┌──────────────┐
│ Push / PR    │
└──────┬───────┘
       │
       v
┌──────────────────────┐
│ Build & Test         │
│ - npm install        │
│ - npm test           │
└──────┬───────────────┘
       │
       v
┌──────────────────────┐
│ Code Quality         │
│ - ESLint             │
│ - SonarQube          │
└──────┬───────────────┘
       │
       v
┌──────────────────────┐
│ Security Scan        │
│ - Snyk (deps)        │
└──────┬───────────────┘
       │
       v
┌──────────────────────┐
│ Docker Build & Push  │
│ - Build image        │
│ - Push to registry   │
│ - Snyk (image)       │
└──────┬───────────────┘
       │
       v
┌──────────────────────┐
│ Terraform Deploy     │
│ - Init               │
│ - Plan               │
│ - Apply              │
└──────┬───────────────┘
       │
       v
┌──────────────────────┐
│ Monitoreo Activo     │
│ - Prometheus         │
│ - Grafana            │
└──────────────────────┘
```

## 📦 Estructura del Proyecto

```
devops/
├── .github/
│   └── workflows/
│       └── ci-cd.yml              # Pipeline de CI/CD
├── public/                         # Aplicación web
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── terraform/                      # Infraestructura como código
│   ├── main.tf
│   ├── variables.tf
│   ├── outputs.tf
│   └── modules/
│       ├── vpc/
│       ├── ecs/
│       ├── alb/
│       ├── security/
│       └── monitoring/
├── monitoring/                     # Configuraciones de monitoreo
│   ├── prometheus/
│   │   ├── prometheus.yml
│   │   └── alerts.yml
│   └── grafana/
│       └── provisioning/
├── __tests__/                      # Tests
│   └── server.test.js
├── server.js                       # Servidor Node.js
├── Dockerfile                      # Imagen Docker
├── docker-compose.yml              # Orquestación local
├── package.json
├── .eslintrc.json
├── sonar-project.properties
├── jest.config.js
└── .snyk
```

## ⚙️ Configuración Inicial

### 1. Requisitos Previos

- Node.js >= 18
- Docker & Docker Compose
- Cuenta de GitHub
- Cuenta de AWS (para deploy)
- Cuenta de Docker Hub

### 2. Instalación Local

```bash
# Clonar el repositorio
git clone <tu-repo>
cd devops

# Instalar dependencias
npm install

# Ejecutar localmente
npm start

# Ejecutar tests
npm test

# Ejecutar linter
npm run lint
```

### 3. Ejecución con Docker

```bash
# Build de la imagen
docker build -t devops-cicd-demo .

# Ejecutar contenedor
docker run -p 3000:3000 devops-cicd-demo

# O usar docker-compose (incluye Prometheus & Grafana)
docker-compose up -d
```

Acceder a:
- **Aplicación**: http://localhost:3000
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001 (admin/admin)

## 🔐 Configuración de Secrets

### GitHub Secrets Requeridos

Ve a `Settings > Secrets and variables > Actions` en tu repositorio y agrega:

```
# Docker
DOCKER_USERNAME=tu-usuario-docker
DOCKER_PASSWORD=tu-password-docker

# SonarQube
SONAR_TOKEN=tu-sonarqube-token
SONAR_HOST_URL=https://sonarcloud.io

# Snyk
SNYK_TOKEN=tu-snyk-token

# AWS
AWS_ACCESS_KEY_ID=tu-access-key
AWS_SECRET_ACCESS_KEY=tu-secret-key
```

## 📊 Configuración de Herramientas

### SonarQube/SonarCloud

1. Crear cuenta en [SonarCloud](https://sonarcloud.io)
2. Crear nuevo proyecto
3. Generar token de autenticación
4. Agregar secrets a GitHub

### Snyk

1. Crear cuenta en [Snyk](https://snyk.io)
2. Ir a `Account Settings > API Token`
3. Copiar el token
4. Agregar secret a GitHub

### AWS Setup

1. Crear usuario IAM con permisos:
   - AmazonECS_FullAccess
   - AmazonEC2ContainerRegistryFullAccess
   - IAMFullAccess (para crear roles)
2. Crear bucket S3 para Terraform state:
   ```bash
   aws s3 mb s3://devops-terraform-state
   ```
3. Agregar credenciales a GitHub Secrets

## 🚀 Despliegue

### Deploy Local con Docker Compose

```bash
docker-compose up -d
```

### Deploy a AWS con Terraform

```bash
cd terraform

# Inicializar Terraform
terraform init

# Planificar cambios
terraform plan -var="docker_image=tu-usuario/devops-cicd-demo:latest"

# Aplicar cambios
terraform apply -var="docker_image=tu-usuario/devops-cicd-demo:latest"

# Obtener outputs
terraform output
```

### Deploy Automático

Simplemente haz push a la rama `main`:

```bash
git add .
git commit -m "Deploy: nueva versión"
git push origin main
```

El pipeline de CI/CD se ejecutará automáticamente.

## 📈 Monitoreo

### Prometheus

Métricas disponibles en `/metrics`:
- `http_requests_total` - Total de requests HTTP
- `http_request_duration_seconds` - Duración de requests
- `process_cpu_percent` - Uso de CPU
- `process_resident_memory_bytes` - Uso de memoria

### Grafana

Dashboard pre-configurado incluye:
- Request rate
- CPU usage
- Memory usage
- Error rate
- Response time (p95, p99)

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Tests en modo watch
npm run test:watch

# Coverage
npm test -- --coverage
```

## 🔒 Seguridad

El proyecto incluye múltiples capas de seguridad:

1. **ESLint** - Análisis estático de código
2. **SonarQube** - Calidad y vulnerabilidades
3. **Snyk** - Vulnerabilidades en dependencias e imágenes Docker
4. **Docker** - Contenedor no-root, multi-stage build
5. **AWS** - Security groups, private subnets, IAM roles

## 📝 Comandos Útiles

```bash
# Desarrollo
npm run dev              # Modo desarrollo con nodemon
npm run lint             # Ejecutar ESLint
npm run lint:fix         # Fix automático de ESLint

# Docker
docker-compose up        # Iniciar todos los servicios
docker-compose down      # Detener servicios
docker-compose logs -f   # Ver logs

# Terraform
terraform fmt            # Formatear archivos
terraform validate       # Validar configuración
terraform destroy        # Destruir infraestructura
```

## 🐛 Troubleshooting

### El pipeline falla en SonarQube
- Verificar que el token sea válido
- Verificar la URL de SonarQube
- Revisar que el proyecto exista en SonarCloud

### El pipeline falla en Snyk
- Verificar que el token sea válido
- Verificar límites de escaneos (plan free)

### Terraform falla al aplicar
- Verificar credenciales de AWS
- Verificar que el bucket S3 exista
- Verificar límites de cuenta AWS

### Docker no construye
- Verificar que todas las dependencias estén en package.json
- Verificar permisos de Docker Hub

## 📚 Recursos Adicionales

- [GitHub Actions Docs](https://docs.github.com/actions)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)

## 📄 Licencia

MIT

## 👤 Autor

Tu nombre aquí
