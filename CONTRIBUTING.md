# Guía de Contribución

Gracias por tu interés en contribuir a este proyecto. Esta guía te ayudará a entender el proceso.

## 📋 Código de Conducta

- Sé respetuoso y profesional
- Acepta críticas constructivas
- Enfócate en lo mejor para el proyecto
- Ayuda a otros colaboradores

## 🚀 Cómo Contribuir

### 1. Fork y Clone

```bash
# Fork el repositorio en GitHub
# Luego clona tu fork
git clone https://github.com/TU_USUARIO/devops.git
cd devops

# Agregar upstream
git remote add upstream https://github.com/REPO_ORIGINAL/devops.git
```

### 2. Crear Rama

```bash
# Actualizar main
git checkout main
git pull upstream main

# Crear rama para tu feature/fix
git checkout -b feature/mi-nueva-feature
# o
git checkout -b fix/mi-bug-fix
```

**Convención de nombres de ramas:**
- `feature/` - Nueva funcionalidad
- `fix/` - Corrección de bugs
- `docs/` - Cambios en documentación
- `refactor/` - Refactoring de código
- `test/` - Agregar o modificar tests

### 3. Hacer Cambios

```bash
# Instalar dependencias
npm install

# Hacer tus cambios
# ...

# Verificar que todo funciona
npm test
npm run lint
```

### 4. Commit

Seguimos [Conventional Commits](https://www.conventionalcommits.org/):

```bash
# Formato:
# <type>(<scope>): <subject>
#
# Types:
# - feat: Nueva funcionalidad
# - fix: Corrección de bug
# - docs: Cambios en documentación
# - style: Formato, punto y coma faltante, etc
# - refactor: Refactorizar código
# - test: Agregar tests
# - chore: Mantenimiento

# Ejemplos:
git commit -m "feat(api): agregar endpoint de usuarios"
git commit -m "fix(auth): corregir validación de token"
git commit -m "docs: actualizar README con nuevas instrucciones"
```

### 5. Push y Pull Request

```bash
# Push a tu fork
git push origin feature/mi-nueva-feature

# Ir a GitHub y crear Pull Request
```

## ✅ Checklist de PR

Antes de crear un PR, verifica:

- [ ] El código sigue el estilo del proyecto
- [ ] Todos los tests pasan (`npm test`)
- [ ] El linter pasa (`npm run lint`)
- [ ] Agregaste tests para nueva funcionalidad
- [ ] Actualizaste la documentación si es necesario
- [ ] El commit sigue Conventional Commits
- [ ] La rama está actualizada con main

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Tests con cobertura
npm test -- --coverage

# Tests en modo watch
npm run test:watch
```

Asegúrate de que la cobertura de código se mantenga > 70%

## 📝 Estilo de Código

Usamos ESLint con Airbnb config:

```bash
# Verificar estilo
npm run lint

# Auto-fix cuando sea posible
npm run lint:fix
```

**Reglas importantes:**
- Usar 4 espacios para indentación
- Usar single quotes para strings
- No usar console.log (excepto en server.js)
- Agregar JSDoc para funciones públicas

## 🏗️ Estructura de Commits

### Buen commit
```
feat(auth): agregar autenticación JWT

- Implementar generación de tokens
- Agregar middleware de verificación
- Agregar tests de autenticación

Closes #123
```

### Mal commit
```
cambios varios
```

## 📚 Documentación

Si agregas nueva funcionalidad:

1. Actualizar README.md
2. Agregar comentarios en el código
3. Actualizar SETUP.md si cambia la configuración
4. Agregar ejemplos de uso

## 🐛 Reportar Bugs

Al reportar un bug, incluye:

1. **Descripción clara** del problema
2. **Pasos para reproducir**
3. **Comportamiento esperado**
4. **Comportamiento actual**
5. **Screenshots** (si aplica)
6. **Entorno:**
   - OS: [ej. Windows 11]
   - Node: [ej. 18.17.0]
   - Docker: [ej. 24.0.5]

Ejemplo:

```markdown
## Bug: El health check falla en Docker

### Descripción
El endpoint /health retorna 404 cuando se ejecuta en Docker

### Pasos para reproducir
1. docker build -t test .
2. docker run -p 3000:3000 test
3. curl http://localhost:3000/health

### Comportamiento esperado
Debería retornar 200 con estado OK

### Comportamiento actual
Retorna 404 Not Found

### Entorno
- OS: Windows 11
- Node: 18.17.0
- Docker: 24.0.5
```

## 💡 Sugerir Features

Para sugerir nuevas funcionalidades:

1. Crear un Issue con el template "Feature Request"
2. Explicar el problema que resuelve
3. Describir la solución propuesta
4. Listar alternativas consideradas

## 🔄 Proceso de Review

1. Creas el PR
2. CI/CD ejecuta automáticamente
3. Mantenedores revisan el código
4. Se solicitan cambios si es necesario
5. Una vez aprobado, se hace merge

## 🎯 Prioridades

Estas son las áreas donde más se necesita ayuda:

- 🔴 **Alta**: Tests, seguridad, bugs críticos
- 🟡 **Media**: Documentación, mejoras de performance
- 🟢 **Baja**: Refactoring, features nuevas

## 📞 Preguntas

Si tienes preguntas:

1. Revisa la documentación (README, SETUP)
2. Busca en Issues existentes
3. Crea un nuevo Issue con la pregunta

## 🙏 Gracias

Cada contribución, por pequeña que sea, es valiosa. ¡Gracias por hacer este proyecto mejor!
