# PB School Routine v1.0

School Admin-focused offline-first routine manager for Web and Android (Capacitor).

## Included in this starter release
- School profile wizard/settings (school name, HT/TIC, working days, periods and tiffin).
- Teacher records with role, stream, appointment group, subjects, class-teacher assignment, part-time attendance days and HT/TIC class preferences.
- Class/section and class-wise subject setup.
- Auto routine generator with teacher double-booking prevention, class-period collision prevention, same-day subject teacher consistency, workload balancing heuristics, and V–X weekly Sports/Computer/Drawing targets when enabled.
- Manual routine editor with red validation messages explaining conflicts.
- Dashboard with clock/date, teacher cards, absent marking, free-teacher substitute suggestions and green/red assignment status.
- Class-wise, section-wise, teacher-wise and master routine print/PDF using browser print.
- WhatsApp message text preparation/share. Generic WhatsApp group auto-posting is NOT included: WhatsApp group APIs have eligibility and membership restrictions. Use Share/Open WhatsApp to send the prepared group message manually, or integrate an eligible official provider later.
- Super Admin intentionally excluded for this version.

## Run locally
Requirements: Node.js 22+ and Java 21 for Android build.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build web
```bash
npm install
npm run build
```
Output: `dist/`

## Build Android APK
```bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```
APK: `android/app/build/outputs/apk/debug/app-debug.apk`

## GitHub Actions
The workflow is `.github/workflows/build.yml`. Push the project to a GitHub repository, then open **Actions**. Download either `pb-school-routine-web` or `pb-school-routine-debug-apk` from the successful run's Artifacts section.

## Data and limitations
This version stores school data locally in the app browser/WebView using localStorage. It does not provide cloud backup, multi-device sync, encrypted database storage, account registration, or remote administration. Do not uninstall/clear app data without exporting/backup; these capabilities should be added before production deployment. Local browser storage can be cleared by the operating system/browser.

Auto routine generation is a heuristic assistant, not a guaranteed mathematical optimizer. Review all generated periods and resolve red warnings before publishing. The app keeps the timetable editable.

WhatsApp: the app prepares the message and invokes the device share sheet. It cannot silently post to an arbitrary existing WhatsApp group using a normal WhatsApp account. A future official integration needs eligible WhatsApp Business Platform access and must be validated against current Meta requirements.

## Suggested production hardening before Play Store
- Add secure School Admin authentication and school-specific data backup.
- Move local storage to SQLite with migrations and export/restore.
- Add robust routine optimization and test suites against real school data.
- Add explicit consent, audit trail, and official WhatsApp integration if eligible.
- Test on multiple Android devices and browsers.


## Important GitHub upload instruction
Extract this ZIP and upload the **contents** of the extracted folder to the repository root. `package.json`, `index.html`, `src/`, and `.github/` should be visible at the top level. The workflow also searches a few directory levels for `package.json`, so it can tolerate a single enclosing project folder.
