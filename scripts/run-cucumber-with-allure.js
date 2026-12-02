const { spawnSync } = require('child_process');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const cucumberCli = path.join(
  projectRoot,
  'node_modules',
  '@cucumber',
  'cucumber',
  'bin',
  'cucumber.js'
);
const allureCli = path.join(
  projectRoot,
  'node_modules',
  'allure-commandline',
  'bin',
  'allure'
);

function runNodeScript(scriptPath, args = []) {
  const result = spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: projectRoot,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(`Could not run "${scriptPath}": ${result.error.message}`);
    return 1;
  }

  return typeof result.status === 'number' ? result.status : 1;
}

const cucumberExitCode = runNodeScript(cucumberCli);
const reportExitCode = runNodeScript(allureCli, [
  'generate',
  'test-results/allure-results',
  '--clean',
  '-o',
  'test-results/playwright-report/allure-report',
]);

process.exitCode = reportExitCode || cucumberExitCode;
