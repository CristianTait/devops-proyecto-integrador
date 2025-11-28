const request = require('supertest');
const express = require('express');

// Mock básico de la app para testing
const createTestApp = () => {
    const app = express();

    app.get('/health', (req, res) => {
        res.json({
            status: 'ok',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            version: '1.0.0'
        });
    });

    app.get('/info', (req, res) => {
        res.json({
            name: 'DevOps CI/CD Demo',
            version: '1.0.0',
            environment: 'test',
            node: process.version,
            platform: process.platform
        });
    });

    return app;
};

describe('Server Endpoints', () => {
    let app;

    beforeAll(() => {
        app = createTestApp();
    });

    describe('GET /health', () => {
        it('should return 200 and health status', async () => {
            const response = await request(app).get('/health');

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('status', 'ok');
            expect(response.body).toHaveProperty('timestamp');
            expect(response.body).toHaveProperty('uptime');
            expect(response.body).toHaveProperty('version');
        });

        it('should return valid timestamp format', async () => {
            const response = await request(app).get('/health');

            const timestamp = new Date(response.body.timestamp);
            expect(timestamp).toBeInstanceOf(Date);
            expect(timestamp.toString()).not.toBe('Invalid Date');
        });
    });

    describe('GET /info', () => {
        it('should return 200 and application info', async () => {
            const response = await request(app).get('/info');

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('name');
            expect(response.body).toHaveProperty('version');
            expect(response.body).toHaveProperty('environment');
            expect(response.body).toHaveProperty('node');
            expect(response.body).toHaveProperty('platform');
        });

        it('should return correct application name', async () => {
            const response = await request(app).get('/info');

            expect(response.body.name).toBe('DevOps CI/CD Demo');
        });
    });
});
