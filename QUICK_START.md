# Quick Start Guide

Guía rápida para poner en marcha el proyecto en 15 minutos.

## ⚡ Para Empezar Rápido (Sin Deploy)

Si solo quieres ver la aplicación funcionando localmente:

```bash
# 1. Instalar dependencias
npm install

# 2. Ejecutar aplicación
npm start
```

Abrir http://localhost:3000 ✅

---

## 🐳 Docker (Local con Monitoreo)

Para ejecutar el stack completo con Prometheus y Grafana:

```bash
# 1. Iniciar todos los servicios
docker-compose up -d

# 2. Esperar ~30 segundos para que todo inicie

# 3. Acceder a:
# - App: http://localhost:3000
# - Prometheus: http://localhost:9090
# - Grafana: http://localhost:3001 (admin/admin)
```

---

## 🚀 Setup Completo (Con CI/CD y Deploy)

### Checklist Rápido

```bash
# ✅ Paso 1: Cuentas necesarias
□ Cuenta GitHub (ya tienes ✓)
□ Cuenta Docker Hub
□ Cuenta SonarCloud
□ Cuenta Snyk
□ Cuenta AWS (solo si vas a deployar)

# ✅ Paso 2: Configurar secrets en GitHub
□ DOCKER_USERNAME
□ DOCKER_PASSWORD
□ SONAR_TOKEN
□ SONAR_HOST_URL
□ SNYK_TOKEN
□ AWS_ACCESS_KEY_ID (opcional)
□ AWS_SECRET_ACCESS_KEY (opcional)

# ✅ Paso 3: Push a GitHub
□ git push origin main
□ Ver pipeline en Actions

# ✅ Paso 4: Deploy a AWS (opcional)
□ Crear bucket S3 para Terraform
□ cd terraform && terraform apply
```

---

## 📦 1. Docker Hub (2 minutos)

```bash
# Ir a: https://hub.docker.com/signup

# Después de crear cuenta:
# 1. Ir a Account Settings > Security
# 2. Crear "New Access Token"
# 3. Copiar el token

# Test local:
docker login -u TU_USUARIO
# Pegar token cuando pida password
```

**Guardar para después**:
- `DOCKER_USERNAME`: tu-usuario
- `DOCKER_PASSWORD`: el-token-generado

---

## 🔍 2. SonarCloud (3 minutos)

```bash
# Ir a: https://sonarcloud.io/

# 1. Login con GitHub
# 2. Click "+" > "Analyze new project"
# 3. Seleccionar tu repositorio
# 4. En setup, elegir "GitHub Actions"
# 5. Copiar el SONAR_TOKEN que aparece
```

**Actualizar** `sonar-project.properties`:
```properties
sonar.projectKey=TU_ORG_TU_REPO
sonar.organization=TU_ORG
```

**Guardar para después**:
- `SONAR_TOKEN`: el-token-generado
- `SONAR_HOST_URL`: https://sonarcloud.io

---

## 🛡️ 3. Snyk (2 minutos)

```bash
# Ir a: https://snyk.io/

# 1. Signup con GitHub
# 2. Ir a Settings (icono usuario)
# 3. Click en "General"
# 4. Copiar "Auth Token"
```

**Guardar para después**:
- `SNYK_TOKEN`: el-token-generado

---

## ☁️ 4. AWS (Opcional, 5 minutos)

Solo si vas a deployar a la nube:

```bash
# 1. Crear cuenta AWS
# Ir a: https://aws.amazon.com/

# 2. Crear usuario IAM
# IAM > Users > Add users > Programmatic access
# Permisos: ECS_FullAccess, EC2ContainerRegistry, VPC, IAM, S3, CloudWatch

# 3. Copiar Access Key y Secret Key

# 4. Crear bucket para Terraform
aws s3 mb s3://devops-terraform-state
```

**⚠️ ADVERTENCIA DE COSTOS**:
- Este proyecto cuesta ~$117/mes en AWS
- Principalmente por NAT Gateways ($65)
- Para reducir costos, editar `terraform/modules/vpc/main.tf`

**Guardar para después**:
- `AWS_ACCESS_KEY_ID`: tu-access-key
- `AWS_SECRET_ACCESS_KEY`: tu-secret-key

---

## 🔐 5. Configurar GitHub Secrets (3 minutos)

```bash
# En tu repo de GitHub:
# Settings > Secrets and variables > Actions > New repository secret

# Agregar todos los secrets guardados:
```

| Name | Value |
|------|-------|
| `DOCKER_USERNAME` | tu-usuario-docker |
| `DOCKER_PASSWORD` | tu-token-docker |
| `SONAR_TOKEN` | tu-token-sonar |
| `SONAR_HOST_URL` | https://sonarcloud.io |
| `SNYK_TOKEN` | tu-token-snyk |
| `AWS_ACCESS_KEY_ID` | tu-access-key (opcional) |
| `AWS_SECRET_ACCESS_KEY` | tu-secret-key (opcional) |

---

## 🎯 6. Primer Deploy (1 minuto)

```bash
# Todo está configurado, ahora solo:
git add .
git commit -m "feat: setup inicial"
git push origin main

# Ir a GitHub > Actions
# Ver el pipeline ejecutándose ✨
```

**El pipeline hará**:
1. ✅ Build & Test
2. ✅ ESLint
3. ✅ SonarQube análisis
4. ✅ Snyk scan
5. ✅ Docker build & push
6. ✅ Deploy a AWS (si configuraste AWS)

---

## 🎉 Verificación

### Sin AWS
```bash
# Verificar en GitHub Actions que todo pasó ✅
# Verificar imagen en Docker Hub
```

### Con AWS
```bash
cd terraform
terraform output alb_url

# Abrir la URL en el navegador
# Debería ver la app corriendo ✅
```

---

## 🆘 Si algo falla

### Pipeline falla en SonarQube
```bash
# Verificar:
# - Token válido en GitHub Secrets
# - Project key correcto en sonar-project.properties
```

### Pipeline falla en Snyk
```bash
# Verificar:
# - Token válido en GitHub Secrets
# - Cuenta activa en Snyk
```

### Pipeline falla en Docker
```bash
# Verificar:
# - DOCKER_USERNAME y DOCKER_PASSWORD correctos
# - Repositorio existe en Docker Hub
```

### Terraform falla
```bash
# Verificar:
# - Credenciales AWS válidas
# - Bucket S3 creado
# - Permisos del usuario IAM
```

---

## 📚 Siguiente Paso

Una vez que todo funciona:

1. Lee el **README.md** completo
2. Explora el **ARCHITECTURE.md**
3. Revisa el **SETUP.md** para más detalles
4. Personaliza la aplicación a tu gusto

---

## 💡 Tips

### Desarrollo Local
```bash
# Usar nodemon para auto-reload
npm run dev

# Ejecutar tests en watch mode
npm run test:watch

# Fix automático de linting
npm run lint:fix
```

### Docker Local
```bash
# Ver logs de todos los servicios
docker-compose logs -f

# Reiniciar un servicio específico
docker-compose restart app

# Detener todo
docker-compose down
```

### Monitoreo
```bash
# Ver métricas de la app
curl http://localhost:3000/metrics

# Ver health status
curl http://localhost:3000/health
```

---

## 🎓 Aprender Más

- **GitHub Actions**: Ver `.github/workflows/ci-cd.yml`
- **Terraform**: Ver `terraform/` y módulos
- **Docker**: Ver `Dockerfile` y `docker-compose.yml`
- **Monitoreo**: Ver `monitoring/`

---

**¿Listo? ¡Vamos! 🚀**

```bash
npm install && npm start
```
