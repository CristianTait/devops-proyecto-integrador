# Guía de Configuración Paso a Paso

Esta guía te llevará a través de todos los pasos necesarios para configurar el proyecto desde cero.

## 📋 Checklist de Configuración

- [ ] Requisitos previos instalados
- [ ] Repositorio clonado y dependencias instaladas
- [ ] Cuenta de Docker Hub configurada
- [ ] Cuenta de SonarCloud configurada
- [ ] Cuenta de Snyk configurada
- [ ] Cuenta de AWS configurada
- [ ] GitHub Secrets configurados
- [ ] Primera ejecución local exitosa
- [ ] Primera ejecución del pipeline exitosa

---

## 1️⃣ Requisitos Previos

### Software Necesario

```bash
# Verificar Node.js (>= 18)
node --version

# Verificar npm
npm --version

# Verificar Docker
docker --version

# Verificar Docker Compose
docker-compose --version

# Verificar Git
git --version
```

Si falta alguno, instalar:
- **Node.js**: https://nodejs.org/
- **Docker**: https://www.docker.com/get-started
- **Git**: https://git-scm.com/

---

## 2️⃣ Configuración del Proyecto

### Clonar e Instalar

```bash
# Clonar el repositorio
git clone <tu-repositorio>
cd devops

# Instalar dependencias
npm install

# Verificar que todo funciona
npm test
npm run lint
npm start
```

La aplicación debería estar corriendo en http://localhost:3000

---

## 3️⃣ Docker Hub

### Crear Cuenta y Repositorio

1. Ir a https://hub.docker.com/
2. Crear cuenta (si no tienes)
3. Crear nuevo repositorio público: `devops-cicd-demo`
4. Ir a `Account Settings > Security > New Access Token`
5. Crear token con nombre: `github-actions`
6. **Guardar el token** (no podrás verlo después)

### Probar Login Local

```bash
docker login -u TU_USUARIO
# Ingresar password/token cuando se solicite

# Build y push de prueba
docker build -t TU_USUARIO/devops-cicd-demo:test .
docker push TU_USUARIO/devops-cicd-demo:test
```

---

## 4️⃣ SonarCloud

### Configuración Inicial

1. Ir a https://sonarcloud.io/
2. Hacer login con GitHub
3. Click en `+` > `Analyze new project`
4. Seleccionar tu repositorio
5. Seguir el wizard de setup
6. En `Administration > Analysis Method`:
   - Desactivar "Automatic Analysis"
   - Seleccionar "GitHub Actions"
7. Copiar el `SONAR_TOKEN` generado

### Archivo de Configuración Local

Ya está creado en `sonar-project.properties`, pero verifica:

```properties
sonar.projectKey=TU_ORGANIZATION_TU_REPO
sonar.organization=TU_ORGANIZATION
```

### Test Local (Opcional)

```bash
npm install -g sonarqube-scanner
sonar-scanner \
  -Dsonar.projectKey=tu-project-key \
  -Dsonar.organization=tu-org \
  -Dsonar.sources=. \
  -Dsonar.host.url=https://sonarcloud.io \
  -Dsonar.login=tu-token
```

---

## 5️⃣ Snyk

### Configuración Inicial

1. Ir a https://snyk.io/
2. Crear cuenta con GitHub
3. Ir a `Settings` (icono de usuario) > `General`
4. Copiar el `Auth Token`

### Integración con GitHub (Opcional pero Recomendado)

1. En Snyk, ir a `Integrations`
2. Conectar con GitHub
3. Agregar tu repositorio
4. Esto te dará reportes en PRs automáticamente

### Test Local

```bash
# Instalar Snyk CLI
npm install -g snyk

# Autenticar
snyk auth

# Testear dependencias
snyk test

# Testear imagen Docker (después de build)
snyk container test devops-cicd-demo:latest
```

---

## 6️⃣ AWS

### Crear Cuenta AWS

1. Ir a https://aws.amazon.com/
2. Crear cuenta (se necesita tarjeta de crédito)
3. **IMPORTANTE**: Los recursos creados por Terraform tienen costo
   - NAT Gateway: ~$32/mes
   - ECS Fargate: ~$15-30/mes dependiendo uso
   - ALB: ~$16/mes

### Crear Usuario IAM

```bash
# Instalar AWS CLI
# Windows: https://awscli.amazonaws.com/AWSCLIV2.msi
# Mac: brew install awscli
# Linux: curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"

# Verificar instalación
aws --version
```

#### En AWS Console:

1. Ir a `IAM > Users > Add users`
2. Nombre: `devops-github-actions`
3. Tipo de acceso: `Programmatic access`
4. Permisos: Adjuntar políticas directamente:
   - `AmazonECS_FullAccess`
   - `AmazonEC2ContainerRegistryFullAccess`
   - `AmazonVPCFullAccess`
   - `IAMFullAccess`
   - `AmazonS3FullAccess`
   - `CloudWatchFullAccess`
5. Crear usuario
6. **Guardar Access Key ID y Secret Access Key**

### Configurar AWS CLI Localmente

```bash
aws configure
# AWS Access Key ID: [tu-access-key]
# AWS Secret Access Key: [tu-secret-key]
# Default region name: us-east-1
# Default output format: json

# Verificar
aws sts get-caller-identity
```

### Crear Bucket S3 para Terraform State

```bash
aws s3 mb s3://devops-terraform-state --region us-east-1

# Habilitar versionado
aws s3api put-bucket-versioning \
  --bucket devops-terraform-state \
  --versioning-configuration Status=Enabled
```

---

## 7️⃣ GitHub Secrets

En tu repositorio de GitHub:

1. Ir a `Settings > Secrets and variables > Actions`
2. Click en `New repository secret`
3. Agregar cada uno de estos:

### Secrets a Configurar

```
DOCKER_USERNAME
Valor: tu-usuario-docker-hub

DOCKER_PASSWORD
Valor: tu-token-docker-hub (del paso 3)

SONAR_TOKEN
Valor: tu-token-sonarcloud (del paso 4)

SONAR_HOST_URL
Valor: https://sonarcloud.io

SNYK_TOKEN
Valor: tu-token-snyk (del paso 5)

AWS_ACCESS_KEY_ID
Valor: tu-aws-access-key (del paso 6)

AWS_SECRET_ACCESS_KEY
Valor: tu-aws-secret-key (del paso 6)
```

---

## 8️⃣ Primera Ejecución Local

### Con Node.js

```bash
# Instalar dependencias
npm install

# Ejecutar tests
npm test

# Ejecutar linter
npm run lint

# Iniciar aplicación
npm start
```

Abrir: http://localhost:3000

### Con Docker

```bash
# Build
docker build -t devops-cicd-demo .

# Run
docker run -p 3000:3000 devops-cicd-demo
```

### Con Docker Compose (Stack Completo)

```bash
# Iniciar todo (App + Prometheus + Grafana + SonarQube)
docker-compose up -d

# Ver logs
docker-compose logs -f

# Verificar servicios
docker-compose ps
```

Acceder a:
- App: http://localhost:3000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001 (admin/admin)
- SonarQube: http://localhost:9000 (admin/admin)

---

## 9️⃣ Primera Ejecución del Pipeline

### Activar GitHub Actions

1. En tu repositorio, ir a `Actions`
2. Si está deshabilitado, habilitarlo
3. El workflow ya está en `.github/workflows/ci-cd.yml`

### Ejecutar el Pipeline

```bash
# Hacer un cambio pequeño
echo "# Test" >> README.md

# Commit y push
git add .
git commit -m "Test: activar CI/CD pipeline"
git push origin main
```

### Monitorear la Ejecución

1. Ir a `Actions` en GitHub
2. Ver la ejecución del workflow
3. Revisar cada job:
   - ✅ Build & Test
   - ✅ Code Quality
   - ✅ Security Scan
   - ✅ Docker Build
   - ⏸️ Deploy (solo se ejecuta en main)

---

## 🔟 Deploy a AWS (Primera Vez)

### Verificar Configuración de Terraform

Editar `terraform/main.tf` si es necesario para ajustar el backend S3.

### Deploy Manual (Primera Vez)

```bash
cd terraform

# Inicializar
terraform init

# Planificar (ver qué se va a crear)
terraform plan -var="docker_image=TU_USUARIO/devops-cicd-demo:latest"

# ⚠️ REVISAR COSTOS ESTIMADOS
# Aplicar (crear infraestructura)
terraform apply -var="docker_image=TU_USUARIO/devops-cicd-demo:latest"

# Obtener URL de la aplicación
terraform output alb_url
```

### Deploy Automático

Después del primer deploy manual, los siguientes serán automáticos:

```bash
git add .
git commit -m "feat: nueva característica"
git push origin main
```

El pipeline:
1. Hará build y tests
2. Creará imagen Docker
3. La subirá a Docker Hub
4. Ejecutará Terraform apply
5. Desplegará en AWS

---

## ✅ Verificación Final

### Checklist de Verificación

```bash
# 1. Tests pasan
npm test

# 2. Linter pasa
npm run lint

# 3. App funciona local
npm start
# Abrir http://localhost:3000

# 4. Docker funciona
docker build -t test .
docker run -p 3000:3000 test

# 5. Pipeline pasa en GitHub
# Verificar en GitHub Actions

# 6. App desplegada en AWS
# Abrir URL de terraform output
```

---

## 🆘 Troubleshooting

### Error: "npm install fails"
```bash
# Limpiar caché
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Error: "Docker build fails"
```bash
# Verificar Dockerfile
docker build -t test . --progress=plain
```

### Error: "SonarQube fails"
- Verificar token en GitHub Secrets
- Verificar project key en sonar-project.properties

### Error: "Terraform fails"
- Verificar credenciales AWS
- Verificar que el bucket S3 existe
- Verificar permisos del usuario IAM

### Error: "Pipeline fails on deploy"
- Verificar que sea push a main
- Verificar secrets de AWS en GitHub

---

## 📞 Soporte

Si tienes problemas:
1. Revisar logs del pipeline en GitHub Actions
2. Revisar esta guía paso a paso
3. Verificar que todos los secrets estén configurados
4. Revisar el README.md para más información

---

## 🎉 ¡Listo!

Si llegaste hasta aquí y todo funciona:
- ✅ Aplicación funcionando
- ✅ Pipeline de CI/CD completo
- ✅ Análisis de código automático
- ✅ Escaneo de seguridad
- ✅ Deploy automático a AWS
- ✅ Monitoreo con Prometheus y Grafana

**¡Felicitaciones! Tienes un pipeline DevOps completo funcionando.**
