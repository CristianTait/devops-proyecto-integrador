const express = require('express');
const path = require('path');
const promClient = require('prom-client');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar Prometheus metrics
const register = new promClient.Registry();
promClient.collectDefaultMetrics({ register });

// Contador de requests
const httpRequestCounter = new promClient.Counter({
    name: 'http_requests_total',
    help: 'Total de requests HTTP',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
});

// Histograma de duración de requests
const httpRequestDuration = new promClient.Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duración de requests HTTP en segundos',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
});

// Almacenar histórico de métricas para el dashboard
const metricsHistory = {
    requests: [],
    memory: [],
    cpu: [],
    timestamps: []
};

const MAX_HISTORY = 60; // Últimos 60 puntos

// Función para actualizar histórico
function updateMetricsHistory() {
    const now = new Date();
    const mem = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    metricsHistory.timestamps.push(now.toISOString());
    metricsHistory.memory.push(Math.round(mem.rss / 1024 / 1024)); // MB
    metricsHistory.cpu.push(Math.round((cpuUsage.user + cpuUsage.system) / 1000)); // ms

    // Obtener total de requests del contador
    const metrics = register.getSingleMetric('http_requests_total');
    let totalRequests = 0;
    if (metrics) {
        const metricData = metrics.get();
        if (metricData && metricData.values && Array.isArray(metricData.values)) {
            totalRequests = metricData.values.reduce((sum, val) => sum + val.value, 0);
        }
    }
    metricsHistory.requests.push(totalRequests);

    // Mantener solo los últimos MAX_HISTORY puntos
    if (metricsHistory.timestamps.length > MAX_HISTORY) {
        metricsHistory.timestamps.shift();
        metricsHistory.memory.shift();
        metricsHistory.cpu.shift();
        metricsHistory.requests.shift();
    }
}

// Actualizar métricas cada 2 segundos
setInterval(updateMetricsHistory, 2000);

// Middleware para métricas
app.use((req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
        const duration = (Date.now() - start) / 1000;
        httpRequestCounter.inc({
            method: req.method,
            route: req.route ? req.route.path : req.path,
            status: res.statusCode
        });
        httpRequestDuration.observe({
            method: req.method,
            route: req.route ? req.route.path : req.path,
            status: res.statusCode
        }, duration);
    });

    next();
});

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.APP_VERSION || '1.0.0'
    });
});

// Metrics endpoint para Prometheus
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
});

// Endpoint de información
app.get('/info', (req, res) => {
    res.json({
        name: 'DevOps CI/CD Demo',
        version: process.env.APP_VERSION || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        node: process.version,
        platform: process.platform
    });
});

// API Stats endpoint para el dashboard
app.get('/api/stats', async (req, res) => {
    const mem = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    // Obtener métricas de Prometheus
    const metrics = await register.getMetricsAsJSON();

    // Calcular totales
    let totalRequests = 0;
    const requestsByStatus = {
        '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0
    };

    const requestMetric = metrics.find((m) => m.name === 'http_requests_total');
    if (requestMetric && requestMetric.values) {
        requestMetric.values.forEach((val) => {
            totalRequests += val.value;
            const { status } = val.labels;
            if (status >= 200 && status < 300) requestsByStatus['2xx'] += val.value;
            else if (status >= 300 && status < 400) requestsByStatus['3xx'] += val.value;
            else if (status >= 400 && status < 500) requestsByStatus['4xx'] += val.value;
            else if (status >= 500) requestsByStatus['5xx'] += val.value;
        });
    }

    // Calcular tasa de error
    const errorRate = totalRequests > 0
        ? (((requestsByStatus['4xx'] + requestsByStatus['5xx']) / totalRequests) * 100).toFixed(2)
        : 0;

    // Respuesta formateada
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
        version: process.env.APP_VERSION || '1.0.0',
        system: {
            memory: {
                rss: Math.round(mem.rss / 1024 / 1024), // MB
                heapTotal: Math.round(mem.heapTotal / 1024 / 1024),
                heapUsed: Math.round(mem.heapUsed / 1024 / 1024),
                external: Math.round(mem.external / 1024 / 1024),
                percentUsed: Math.round((mem.heapUsed / mem.heapTotal) * 100)
            },
            cpu: {
                user: Math.round(cpuUsage.user / 1000), // ms
                system: Math.round(cpuUsage.system / 1000),
                total: Math.round((cpuUsage.user + cpuUsage.system) / 1000)
            }
        },
        http: {
            totalRequests,
            requestsByStatus,
            errorRate: parseFloat(errorRate)
        },
        history: metricsHistory
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🏠 Home: http://localhost:${PORT}`);
    console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard.html`);
    console.log(`💚 Health: http://localhost:${PORT}/health`);
    console.log(`📈 Metrics: http://localhost:${PORT}/metrics`);
    console.log(`📉 Stats API: http://localhost:${PORT}/api/stats`);
});

// Manejo de errores
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    process.exit(1);
});
