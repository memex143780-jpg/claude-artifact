#!/bin/bash
# الاستخدام: ANDROID_JAR=... KEYSTORE=... KEYPASS=... ./build.sh   (يحتاج aapt2, dalvik-exchange, zipalign, apksigner)
set -euo pipefail
cd "$(dirname "$0")"; O=build; rm -rf $O; mkdir -p $O/gen $O/cls
aapt2 compile --dir res -o $O/res.zip
aapt2 link -o $O/base.apk -I "$ANDROID_JAR" --manifest AndroidManifest.xml --java $O/gen -A ../docs --auto-add-overlay $O/res.zip
javac -nowarn --release 8 -encoding UTF-8 -classpath "$ANDROID_JAR" -d $O/cls $(find src $O/gen -name "*.java") 2> $O/javac.log || { cat $O/javac.log; exit 1; }
dalvik-exchange --dex --min-sdk-version=24 --output=$O/classes.dex $O/cls
(cd $O && zip -qj base.apk classes.dex)
zipalign -f 4 $O/base.apk $O/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out ../talab-ilm.apk $O/aligned.apk
apksigner verify --verbose --min-sdk-version 24 ../talab-ilm.apk | head -5
