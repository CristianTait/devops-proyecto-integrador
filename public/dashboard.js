// Chart.js instances
let requestChart;
let memoryChart;

// Configuración de Chart.js
Chart.defaults.color = '#94a3b8';
Chart.defaults.borderColor = '#334155';

// Inicializar gráficos
function initCharts() {
    // Request Rate Chart
    const requestCtx = document.getElementById('requestChart').getContext('2d');
    requestChart = new Chart(requestCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Requests',
                data: [],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#334155'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        maxRotation: 0,
                        autoSkip: true,
                        maxTicksLimit: 10
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });

    // Memory Usage Chart
    const memoryCtx = document.getElementById('memoryChart').getContext('2d');
    memoryChart = new Chart(memoryCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Memory (MB)',
                data: [],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#334155'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        maxRotation: 0,
                        autoSkip: true,
                        maxTicksLimit: 10
                    }
                }
            }
        }
    });
}

// Formatear tiempo
function formatTime(date) {
    return new Date(date).toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

// Formatear uptime
function formatUptime(seconds) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    parts.push(`${secs}s`);

    return parts.join(' ');
}

// Actualizar dashboard
async function updateDashboard() {
    try {
        const response = await fetch('/api/stats');
        const data = await response.json();

        // Actualizar última actualización
        document.getElementById('lastUpdate').textContent = formatTime(data.timestamp);

        // Actualizar status
        const statusIcon = document.getElementById('statusIcon');
        const statusValue = document.getElementById('statusValue');
        if (data.status === 'ok') {
            statusIcon.textContent = '🟢';
            statusValue.textContent = 'Activo';
            statusValue.style.color = '#10b981';
        } else {
            statusIcon.textContent = '🔴';
            statusValue.textContent = 'Inactivo';
            statusValue.style.color = '#ef4444';
        }

        // Actualizar uptime
        document.getElementById('uptime').textContent = formatUptime(data.uptime);

        // Actualizar requests
        document.getElementById('totalRequests').textContent = data.http.totalRequests.toLocaleString();
        const errorRate = data.http.errorRate;
        const errorRateEl = document.getElementById('errorRate');
        errorRateEl.textContent = `${errorRate}%`;
        errorRateEl.style.color = errorRate > 5 ? '#ef4444' : errorRate > 1 ? '#f59e0b' : '#10b981';

        // Actualizar memoria
        const memPercent = data.system.memory.percentUsed;
        document.getElementById('memoryUsed').textContent = `${data.system.memory.heapUsed} MB`;
        document.getElementById('memoryPercent').textContent = `${memPercent}%`;
        document.getElementById('memoryProgress').style.width = `${memPercent}%`;

        // Cambiar color según uso
        const progressBar = document.getElementById('memoryProgress');
        if (memPercent > 80) {
            progressBar.style.background = '#ef4444';
        } else if (memPercent > 60) {
            progressBar.style.background = '#f59e0b';
        } else {
            progressBar.style.background = 'linear-gradient(90deg, #667eea, #764ba2)';
        }

        // Actualizar CPU
        document.getElementById('cpuValue').textContent = `${data.system.cpu.total} ms`;

        // Actualizar status codes
        document.getElementById('status2xx').textContent = data.http.requestsByStatus['2xx'].toLocaleString();
        document.getElementById('status3xx').textContent = data.http.requestsByStatus['3xx'].toLocaleString();
        document.getElementById('status4xx').textContent = data.http.requestsByStatus['4xx'].toLocaleString();
        document.getElementById('status5xx').textContent = data.http.requestsByStatus['5xx'].toLocaleString();

        // Actualizar información del sistema
        document.getElementById('version').textContent = data.version;
        document.getElementById('heapTotal').textContent = `${data.system.memory.heapTotal} MB`;
        document.getElementById('heapUsed').textContent = `${data.system.memory.heapUsed} MB`;
        document.getElementById('external').textContent = `${data.system.memory.external} MB`;

        // Actualizar gráficos con histórico
        if (data.history && data.history.timestamps.length > 0) {
            const labels = data.history.timestamps.map(formatTime);

            // Actualizar gráfico de requests
            requestChart.data.labels = labels;
            requestChart.data.datasets[0].data = data.history.requests;
            requestChart.update('none');

            // Actualizar gráfico de memoria
            memoryChart.data.labels = labels;
            memoryChart.data.datasets[0].data = data.history.memory;
            memoryChart.update('none');
        }

        // Obtener info adicional
        const infoResponse = await fetch('/info');
        const infoData = await infoResponse.json();
        document.getElementById('nodeVersion').textContent = infoData.node;
        document.getElementById('platform').textContent = infoData.platform;

    } catch (error) {
        console.error('Error al actualizar dashboard:', error);
        document.getElementById('statusIcon').textContent = '⚠️';
        document.getElementById('statusValue').textContent = 'Error';
        document.getElementById('statusValue').style.color = '#ef4444';
    }
}

// Inicializar dashboard
document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard inicializado');

    // Inicializar gráficos
    initCharts();

    // Primera actualización
    updateDashboard();

    // Actualizar cada 5 segundos
    setInterval(updateDashboard, 5000);

    // Botón de refresh manual
    document.getElementById('refreshBtn').addEventListener('click', () => {
        updateDashboard();
        // Feedback visual
        const btn = document.getElementById('refreshBtn');
        btn.textContent = '⏳ Actualizando...';
        setTimeout(() => {
            btn.textContent = '🔄 Actualizar';
        }, 1000);
    });
});

// Log de inicio
console.log('Dashboard JavaScript cargado');
console.log('Chart.js version:', Chart.version);
