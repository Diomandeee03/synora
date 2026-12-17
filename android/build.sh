#!/usr/bin/env bash
# Build an installable, aligned and signed APK using the standalone Android SDK.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
bt="${BUILD_TOOLS:-$sdk/build-tools/35.0.0}"
jar="${ANDROID_JAR:-$sdk/platforms/android-35/android.jar}"
test -f "$jar" && test -x "$bt/d8" || { echo "Install Android SDK Platform 35 and Build Tools 35.0.0 or set ANDROID_JAR and BUILD_TOOLS."; exit 1; }
mkdir -p build
out="$(mktemp -d "$PWD/build/compile-XXXXXXXX")"
mkdir -p "$out"/{classes,dex,assets}
cp -R assets index.html manifest.webmanifest icon-*.png synora-clean-loop.wav synora-gameplay-018.webp synora-menu-015.webp "$out/assets/"
mkdir -p "$out/assets/src"
cp src/*.css "$out/assets/src/"
node_modules/.bin/esbuild src/*.js --target=chrome65 --outdir="$out/assets/src"
cp -R android/res "$out/res"
cp icon-192.png "$out/res/drawable-nodpi/icon.png"
"$bt/aapt2" compile --dir "$out/res" -o "$out/res.zip"
"$bt/aapt2" link -I "$jar" --manifest android/AndroidManifest.xml -A "$out/assets" -0 wav -0 webp -0 png -o "$out/unsigned.apk" "$out/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -bootclasspath "$jar:$bt/core-lambda-stubs.jar" -d "$out/classes" android/*.java
"$bt/d8" --release --min-api 26 --lib "$jar" --output "$out/dex" "$out"/classes/it/synora/neuralflow/*.class
(cd "$out/dex" && zip -q "$out/unsigned.apk" classes.dex)
"$bt/zipalign" -f -p 4 "$out/unsigned.apk" "$out/aligned.apk"
if [[ -z "${SYNORA_KEYSTORE:-}" ]]; then
    export SYNORA_KEYSTORE="$PWD/build/local.p12" SYNORA_PASSWORD=android
    if [[ ! -f "$SYNORA_KEYSTORE" ]]; then
        keytool -genkeypair -alias synora -keystore "$SYNORA_KEYSTORE" -storepass:env SYNORA_PASSWORD -keyalg RSA -keysize 3072 -dname "CN=Synora Local" -validity 10000
    fi
    echo "Local development key. Use the original signing key to update an installed release."
fi
: "${SYNORA_PASSWORD:?Set SYNORA_PASSWORD for signing}"
"$bt/apksigner" sign --ks "$SYNORA_KEYSTORE" --ks-key-alias synora --ks-pass env:SYNORA_PASSWORD --v4-signing-enabled false --out build/Synora.apk "$out/aligned.apk"
"$bt/apksigner" verify --verbose --print-certs build/Synora.apk
"$bt/zipalign" -c -p 4 build/Synora.apk
sha256sum build/Synora.apk
