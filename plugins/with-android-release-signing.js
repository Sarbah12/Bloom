const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Signs Android release builds with Bloom's upload key instead of the debug
 * key the Expo template uses.
 *
 * The key and its passwords never live in this repository. Gradle reads them
 * from ~/.gradle/gradle.properties (or -P flags):
 *
 *   BLOOM_UPLOAD_STORE_FILE=/absolute/path/to/bloom-upload.jks
 *   BLOOM_UPLOAD_STORE_PASSWORD=…
 *   BLOOM_UPLOAD_KEY_ALIAS=bloom-upload
 *   BLOOM_UPLOAD_KEY_PASSWORD=…
 *
 * Without them a release build falls back to the debug key, which is fine
 * for trying it on a phone but is rejected by Google Play. See docs/ANDROID.md.
 */
const MARKER = '// bloom: release signing';

module.exports = function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    let text = mod.modResults.contents;
    if (text.includes(MARKER)) return mod;

    const signingConfigs = 'signingConfigs {\n';
    if (!text.includes(signingConfigs)) {
      throw new Error('with-android-release-signing: signingConfigs block not found; the Expo template changed');
    }
    text = text.replace(
      signingConfigs,
      `${signingConfigs}        ${MARKER}
        if (findProperty('BLOOM_UPLOAD_STORE_FILE')) {
            release {
                storeFile file(findProperty('BLOOM_UPLOAD_STORE_FILE'))
                storePassword findProperty('BLOOM_UPLOAD_STORE_PASSWORD')
                keyAlias findProperty('BLOOM_UPLOAD_KEY_ALIAS')
                keyPassword findProperty('BLOOM_UPLOAD_KEY_PASSWORD')
            }
        }
`,
    );

    const releaseBlock = /(release \{[\s\S]*?)signingConfig signingConfigs\.debug/;
    if (!releaseBlock.test(text)) {
      throw new Error('with-android-release-signing: release signingConfig not found; the Expo template changed');
    }
    text = text.replace(
      releaseBlock,
      "$1signingConfig findProperty('BLOOM_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
    );

    mod.modResults.contents = text;
    return mod;
  });
};
