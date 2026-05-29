module.exports = {
  testEnvironment: "node",
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/*.test.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/**/*.d.js',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  verbose: true,
  clearMocks: true,
  restoreMocks: true,
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 83,
      lines: 90,
      statements: 90,
    },
  },
};
