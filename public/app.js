// Actualizar timestamp
function updateTimestamp() {
    const timestampElement = document.getElementById('timestamp');
    const now = new Date();
    timestampElement.textContent = now.toLocaleString('es-ES');
}

// Verificar health status
async function checkHealth() {
    try {
        const response = await fetch('/health');
        const data = await response.json();

        const statusElement = document.getElementById('status');
        if (data.status === 'ok') {
            statusElement.textContent = 'Activo';
            statusElement.style.color = '#28a745';
        } else {
            statusElement.textContent = 'Inactivo';
            statusElement.style.color = '#dc3545';
        }
    } catch (error) {
        console.error('Error checking health:', error);
        const statusElement = document.getElementById('status');
        statusElement.textContent = 'Simulado';
        statusElement.style.color = '#ffc107';
    }
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    updateTimestamp();
    checkHealth();

    // Actualizar cada 30 segundos
    setInterval(() => {
        updateTimestamp();
        checkHealth();
    }, 30000);
});

// Log de inicio
console.log('DevOps CI/CD Demo Application initialized');
console.log('Version: 1.0.0');
console.log('Environment: Production');
