const fs = require('fs');
const path = require('path');

const playwrightReportDir = path.resolve(__dirname, 'test-results', 'playwright-report');
const allureResultsDir = path.resolve(__dirname, 'test-results', 'allure-results');
fs.mkdirSync(playwrightReportDir, { recursive: true });
fs.rmSync(allureResultsDir, { recursive: true, force: true });
fs.mkdirSync(allureResultsDir, { recursive: true });

module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    require: ['src/hooks/**/*.js', 'src/step-definitions/**/*.js'],
    format: [
      'progress',
      'html:test-results/playwright-report/cucumber-report.html',
      'allure-cucumberjs/reporter',
    ],
    formatOptions: {
      resultsDir: 'test-results/allure-results',
      environmentInfo: {
        base_url: require('./helper/appConfig').baseURL,
        browser: 'Chromium',
      },
    },
    publishQuiet: true,
  },
};
