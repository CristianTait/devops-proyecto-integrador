# Makefile para automatizar comandos comunes

.PHONY: help install test lint build run deploy clean

# Variables
IMAGE_NAME=devops-cicd-demo
DOCKER_USERNAME?=your-username

help: ## Mostrar esta ayuda
	@echo "Comandos disponibles:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

install: ## Instalar dependencias
	npm install

test: ## Ejecutar tests
	npm test

test-watch: ## Ejecutar tests en modo watch
	npm run test:watch

lint: ## Ejecutar linter
	npm run lint

lint-fix: ## Ejecutar linter con auto-fix
	npm run lint:fix

start: ## Iniciar aplicación en desarrollo
	npm start

dev: ## Iniciar aplicación con nodemon
	npm run dev

# Docker
docker-build: ## Build imagen Docker
	docker build -t $(IMAGE_NAME) .

docker-run: ## Ejecutar contenedor Docker
	docker run -p 3000:3000 $(IMAGE_NAME)

docker-push: ## Push imagen a Docker Hub
	docker tag $(IMAGE_NAME) $(DOCKER_USERNAME)/$(IMAGE_NAME):latest
	docker push $(DOCKER_USERNAME)/$(IMAGE_NAME):latest

docker-compose-up: ## Iniciar stack completo con docker-compose
	docker-compose up -d

docker-compose-down: ## Detener stack docker-compose
	docker-compose down

docker-compose-logs: ## Ver logs de docker-compose
	docker-compose logs -f

# Terraform
tf-init: ## Inicializar Terraform
	cd terraform && terraform init

tf-plan: ## Planificar cambios de Terraform
	cd terraform && terraform plan

tf-apply: ## Aplicar cambios de Terraform
	cd terraform && terraform apply

tf-destroy: ## Destruir infraestructura de Terraform
	cd terraform && terraform destroy

# Limpieza
clean: ## Limpiar archivos generados
	rm -rf node_modules
	rm -rf coverage
	rm -rf dist
	rm -rf build
	rm -f package-lock.json

clean-docker: ## Limpiar imágenes y contenedores Docker
	docker-compose down -v
	docker system prune -af

# All-in-one
all: install lint test docker-build ## Ejecutar todo: install, lint, test, build

.DEFAULT_GOAL := help
