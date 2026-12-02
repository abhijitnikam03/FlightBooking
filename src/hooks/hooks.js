const {
  After,
  Before,
  BeforeAll,
  setDefaultTimeout,
} = require('@cucumber/cucumber');
const { chromium } = require('playwright');
const { PoManager } = require('../../poManager/poManager');
const fs = require('fs');
const path = require('path');

const resultsDir = path.resolve(__dirname, '..', '..', 'test-results');
const screenshotDir = path.join(resultsDir, 'screenshots');
const videoDir = path.join(resultsDir, 'videos');

setDefaultTimeout(30_000);

BeforeAll(function () {
  for (const artifactDir of [screenshotDir, videoDir]) {
    fs.rmSync(artifactDir, { recursive: true, force: true });
    fs.mkdirSync(artifactDir, { recursive: true });
  }
});

Before(async function () {
  this.browser = await chromium.launch({ headless: process.env.HEADED !== 'true' });
  this.context = await this.browser.newContext({
    recordVideo: { dir: videoDir },
  });
  this.page = await this.context.newPage();
  this.poManager = new PoManager(this.page);
});

After(async function () {
  let video;
  try {
    if (this.page) {
      video = this.page.video();
      const screenshotPath = path.join(screenshotDir, `scenario-${Date.now()}.png`);
      const screenshot = await this.page.screenshot({
        path: screenshotPath,
        fullPage: true,
      });
      await this.attach(screenshot, 'image/png');
    }
  } finally {
    if (this.context) {
      await this.context.close();
    }
    if (this.browser) {
      await this.browser.close();
    }
  }

  if (video) {
    const videoPath = await video.path();
    await this.attach(fs.readFileSync(videoPath), 'video/webm');
  }
});
