🎯 Prompt del Proyecto: CI/CD con GitHub Actions, Terraform, Docker, SonarQube, Snyk, Prometheus y Grafana

Título:
Automatización de despliegue, infraestructura y monitoreo para una aplicación web mediante CI/CD con GitHub Actions, Terraform y Docker.

🧩 Descripción general:

El proyecto consiste en implementar un pipeline de Integración y Despliegue Continuo (CI/CD) para una aplicación web existente, utilizando GitHub Actions para la automatización, Terraform para la infraestructura como código (IaC), Docker para la contenerización, y herramientas de seguridad y monitoreo como SonarQube, ESLint, Snyk, Prometheus y Grafana.

El objetivo es lograr un flujo automatizado y seguro que permita construir, testear, analizar, desplegar y monitorear la aplicación en un entorno controlado y reproducible.

⚙️ Objetivos del proyecto:

Automatizar el ciclo de vida de despliegue (build, test, análisis, deploy) usando GitHub Actions.

Definir y desplegar la infraestructura necesaria utilizando Terraform (IaC).

Empaquetar la aplicación web en contenedores mediante Docker, garantizando portabilidad y consistencia entre entornos.

Integrar controles de seguridad y calidad de código, utilizando SonarQube/ESLint para análisis estático y Snyk para detección de vulnerabilidades en dependencias.

Implementar monitoreo y visualización de métricas con Prometheus y Grafana.

Aplicar buenas prácticas DevOps en control de versiones, integración, despliegue y observabilidad.

🧰 Stack técnico:
Categoría	Herramienta / Tecnología
CI/CD	GitHub Actions
IaC	Terraform
Contenedores	Docker
Seguridad / Calidad	SonarQube, ESLint, Snyk
Monitoreo	Prometheus, Grafana
Control de versiones	Git + GitHub
Aplicación base	Proyecto Web existente (HTML/JS/React/Node o similar)
🚀 Flujo del Pipeline (GitHub Actions):

Trigger: push o pull_request sobre ramas principales (por ejemplo, main o develop).

Jobs:

Build & Test: Compila la app, ejecuta test unitarios.

Lint & Análisis de código: ESLint + SonarQube Scanner.

Escaneo de seguridad: Snyk analiza dependencias y contenedores.

Build de imagen Docker: genera imagen y la publica en Docker Hub o GitHub Container Registry.

Deploy automático: utiliza Terraform para aprovisionar infraestructura (por ejemplo, EC2 o ECS) y desplegar el contenedor.

Monitoreo: expone métricas a Prometheus y visualiza en Grafana.

📊 Monitoreo:

Prometheus: recolección de métricas de rendimiento y estado del contenedor.

Grafana: panel de visualización de métricas del servidor, contenedor y aplicación.

🔐 Seguridad y calidad:

SonarQube: detección de errores, vulnerabilidades y deuda técnica.

ESLint: revisión de estilo y buenas prácticas en código JavaScript.

Snyk: análisis de vulnerabilidades en dependencias NPM y en imágenes Docker.

✅ Resultados esperados:

Pipeline CI/CD totalmente automatizado en GitHub Actions.

Infraestructura reproducible y gestionada con Terraform.

Despliegue estable en contenedores Docker.

Reportes de calidad y seguridad integrados en el pipeline.

Panel de monitoreo funcional con métricas y alertas.