# 🐦 BIGMINECRAFT – Flappy Adventure (ציפור מפרפרת)

משחק ציפור מפרפרת בעברית: שלושה רמות קושי, מטבעות, חנות סקינים, הישגים, משימות יומיות וכוחות מיוחדים.
המשחק כתוב ב-HTML/JS/Canvas ועטוף כאפליקציית אנדרואיד באמצעות [Capacitor](https://capacitorjs.com).

## מבנה הפרויקט

```
www/                  ← המשחק עצמו (index.html, style.css, game.js)
icon.png              ← אייקון המקור (מועתק ל-www ונוצרים ממנו אייקוני האנדרואיד בבנייה)
capacitor.config.json ← הגדרות האפליקציה (שם, מזהה)
.github/workflows/    ← בניית APK אוטומטית
```

## איך מקבלים APK (הכי קל – דרך GitHub)

1. כל `push` ל-`main` מפעיל בנייה אוטומטית. אפשר גם ידנית: **Actions → Build Android APK → Run workflow**.
2. כשהבנייה מסתיימת, היכנסו לריצה וגללו ל-**Artifacts** → הורידו `flappy-adventure-apk`.
3. פתחו את ה-zip, העבירו את `flappy-adventure.apk` לטלפון והתקינו (יש לאשר "התקנה ממקורות לא ידועים").

**גרסה ב-Releases:** צרו תג כמו `v1.0.0` (`git tag v1.0.0 && git push --tags`) והקובץ יתפרסם אוטומטית בלשונית Releases.

> ה-APK נחתם בחתימת debug, מתאים להתקנה ישירה ולשיתוף עם חברים. להעלאה ל-Google Play צריך חתימת release ו-AAB.

## הרצה במחשב (לבדיקה)

```bash
npm install
npm start      # http://localhost:8080
```

## בנייה מקומית (אופציונלי)

נדרשים Node 20+‎, Java 21 ו-Android Studio / Android SDK.

```bash
npm install
cp icon.png www/icon.png
npx cap add android
mkdir -p assets && cp icon.png assets/icon-only.png
npx @capacitor/assets generate --android --assetPath assets
npx cap sync android
cd android && ./gradlew assembleDebug
# הקובץ: android/app/build/outputs/apk/debug/app-debug.apk
```

## התאמות נפוצות

- **שם האפליקציה / מזהה חבילה:** `capacitor.config.json` (`appName`, `appId`).
- **אייקון:** החליפו את `icon.png` בשורש הפרויקט.
- **לשנות את המשחק:** ערכו את `www/game.js` ו-`www/style.css`.
- **שיאים ומטבעות** נשמרים במכשיר ב-localStorage.
