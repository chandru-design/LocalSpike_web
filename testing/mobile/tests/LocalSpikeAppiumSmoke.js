/**
 * Appium smoke script specification for Local Spike Android APK (com.example.localspike).
 * Requires a running Appium 2 server and Android emulator/device.
 *
 * Usage:
 *   APPIUM_SERVER_URL=http://127.0.0.1:4723 \
 *   ANDROID_APK_PATH=/path/to/app-debug.apk \
 *   ANDROID_DEVICE_NAME="Pixel_8_API_34" \
 *   node testing/mobile/tests/LocalSpikeAppiumSmoke.js
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const capsPath = path.resolve(__dirname, '../config/appium.capabilities.json');

export function loadCapabilities() {
  const raw = fs.readFileSync(capsPath, 'utf-8');
  return JSON.parse(raw);
}

async function run() {
  const serverUrl = process.env.APPIUM_SERVER_URL;
  const apkPath = process.env.ANDROID_APK_PATH;
  const caps = loadCapabilities();

  if (!serverUrl || !apkPath) {
    console.log(
      JSON.stringify(
        {
          status: 'SKIPPED',
          reason: 'APPIUM_SERVER_URL and ANDROID_APK_PATH are required to execute Appium sessions on a real device/emulator.',
          package: caps['appium:appPackage'],
          launchActivity: caps['appium:appActivity'],
        },
        null,
        2
      )
    );
    return;
  }

  // Dynamic import keeps the repo lightweight when Appium/webdriverio is not installed locally.
  const { remote } = await import('webdriverio');
  const resolvedCaps = {
    ...caps,
    'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
    'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION || '14',
    'appium:app': apkPath,
  };

  const url = new URL(serverUrl);
  const driver = await remote({
    hostname: url.hostname,
    port: Number(url.port || 4723),
    path: url.pathname || '/',
    capabilities: resolvedCaps,
  });

  try {
    const currentActivity = await driver.getCurrentActivity();
    console.log('Launched activity:', currentActivity);
  } finally {
    await driver.deleteSession();
  }
}

run().catch((err) => {
  console.error('Appium smoke error:', err.message);
  process.exit(1);
});
