module.exports = {
    testEnvironment: 'node',
    coverageDirectory: 'coverage',
    collectCoverageFrom: [
        '**/*.js',
        '!**/node_modules/**',
        '!**/coverage/**',
        '!**/dist/**',
        '!**/build/**',
        '!jest.config.js'
    ],
    testMatch: [
        '**/__tests__/**/*.js',
        '**/?(*.)+(spec|test).js'
    ],
    // coverageThreshold: {
    //     global: {
    //         branches: 10,
    //         functions: 10,
    //         lines: 10,
    //         statements: 10
    //     }
    // },
    verbose: true
};
