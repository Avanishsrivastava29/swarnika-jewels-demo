# Swarnika Jewels: gold savings app demo

A working demo of a gold savings app for a jeweller, for iPhone and Android. It shows customers today's gold rate, lets them join a monthly gold scheme, pay instalments, keep a passbook, browse jewellery and book a showroom visit. There is also a preview of what the jeweller's staff would see.

**This is a demo.** Everything runs on the phone with invented data. There is no server, no real payment, no real SMS and no API key. It works fully offline. "Swarnika Jewels" and every name, number, rate and product in it are made up. Phone numbers are clearly fake (`+91 00000 0000x`).

- Login: any 10-digit Indian mobile number starting with 6, 7, 8 or 9.
- OTP: always **123456** (shown on the screen). Any other code shows an error.
- Payments are simulated. A switch on the payment screen simulates a failed payment.
- Profile → **Reset demo data** puts everything back to the start.

---

## 1. Install and run

You need [Node.js](https://nodejs.org) 20 or newer (22 LTS recommended).

```bash
npm install
```

```bash
npx expo start
```

This prints a QR code in the terminal. Open the app on a phone with Expo Go (below), or press `w` to open it in a web browser.

Checks:

```bash
npm run typecheck
```

```bash
npm test
```

## 2. Open it on a phone with Expo Go (free, quickest)

Expo Go is a free app that runs this project without building anything. The phone and the computer must be on the same Wi-Fi network.

**iPhone**

1. Install **Expo Go** from the App Store.
2. Run `npx expo start` on the computer.
3. Open the iPhone **Camera** app and point it at the QR code. Tap the banner to open in Expo Go.

**Android**

1. Install **Expo Go** from the Google Play Store.
2. Run `npx expo start` on the computer.
3. Open Expo Go and tap **Scan QR code**, then scan the QR code.

If the phone can't connect (office Wi-Fi often blocks it), start with a tunnel instead:

```bash
npx expo start --tunnel
```

The project uses Expo SDK 58. Use the latest Expo Go from the store.

## 3. Android APK (installable file)

An APK can be sent to any Android phone (WhatsApp, email, Google Drive) and installed directly. On the phone, allow "Install unknown apps" for the app you open it from when Android asks.

A ready-built APK, `SwarnikaJewels-demo.apk`, comes with this project. It runs on Android 7.0 or newer on real phones (ARM). It does not run on x86 emulators. Build a new one after rebranding or changing the code.

### Option A: build in the cloud with EAS (recommended)

Needs a free Expo account. No Android Studio required.

```bash
npm install -g eas-cli
```

```bash
eas login
```

```bash
eas init
```

```bash
npm run build:apk
```

`eas init` links the project to your Expo account (run it once). The build runs on Expo's servers and takes about 10–15 minutes. When it finishes you get a link and a QR code: open it on the Android phone to download and install the APK. The settings are in `eas.json` (profile `preview`).

### Option B: build on your own computer

Needs Android Studio, or the Android SDK with platform 37, build-tools 37.0.0, NDK 27.1.12297006 and CMake 3.22.1. Also needs Java 17 (the JDK bundled with Android Studio works).

```bash
npx expo prebuild --platform android
```

```bash
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a
```

The APK is written to `android/app/build/outputs/apk/release/app-release.apk`. The architectures flag builds for real phones only, which makes the build faster; leave it out to also support emulators. The APK is signed with the debug key, which is fine for a demo but not for the Play Store.

## 4. iPhone

Apple only lets apps be installed on an iPhone through the App Store, TestFlight or a registered-device build. An iPhone app also has to be built on a Mac or in the cloud. So, from easiest to most work:

1. **Expo Go** (section 2). Free, works on any iPhone, and is the right choice for showing the demo.
2. **iOS Simulator on a Mac.** No Apple account needed:
   ```bash
   npm run build:ios-simulator
   ```
   Download the build from the link EAS gives and drag it onto a running Simulator.
3. **Installable app on a real iPhone.** Needs a paid Apple Developer account (US$99 a year). Register each iPhone, then build:
   ```bash
   eas device:create
   ```
   ```bash
   npm run build:ios-device
   ```
   EAS asks for your Apple login and handles the certificates. Each registered iPhone installs the app from the link EAS gives.
4. **TestFlight** (for many testers): build with `eas build --platform ios --profile production`, then `eas submit --platform ios`.

On a Mac with Xcode you can also run it directly: `npx expo run:ios`.

## 5. Rebrand for a different jeweller

Almost everything is in **`src/config/brand.ts`**:

| What | Where in `brand.ts` |
| --- | --- |
| Shop name, short name, tagline | `name`, `shortName`, `tagline` |
| Colours | `colors` (primary maroon, gold accent, ivory background, text) |
| Logo | `logoSvg` (SVG markup; paste the jeweller's SVG logo here) |
| Phone, WhatsApp, email, head office address | `contact` |
| Showrooms (name, city, address, hours, phone) | `stores` |
| Receipt and account number prefix | `code` (e.g. `SWJ`) |

Then:

1. Regenerate the icons and splash image from the new logo and colours:
   ```bash
   npx playwright install chromium
   ```
   ```bash
   npm run icons
   ```
   Or replace the files in `assets/` by hand: `icon.png` (1024×1024, no transparency), `android-icon-foreground.png` and `android-icon-monochrome.png` (1024×1024, logo within the middle 66%), `splash-icon.png` (512×512, transparent) and `favicon.png` (48×48).
2. In `app.config.ts`, change `slug`, `scheme`, `ios.bundleIdentifier` and `android.package` to the jeweller's own (e.g. `in.shopname.gold`).
3. Check `src/config/demo.ts`: GST percentage (3%, **to be confirmed by the jeweller's accountant**), number of instalments, store visit slots.
4. Replace the invented content in `src/data/` (schemes and their terms, products, offers, FAQs).

Fonts are set in `src/config/theme.ts` (Cormorant Garamond for headings, Mukta for text; Mukta also covers Hindi if the app is translated later).

## 6. Three-minute demo script

Start from a fresh state (Profile → Reset demo data, or a fresh install).

| Time | Do this | Point out |
| --- | --- | --- |
| 0:00 | Open the app. Watch the logo, swipe one slide, tap **Skip**. | Their own name and colours. Onboarding only shows the first time. |
| 0:15 | Enter `98765 43210`, tap **Get OTP**. Type `111111`, then `123456`. Tap **Continue**. | OTP login like every Indian app. Wrong code shows an error. |
| 0:35 | On **Home**, point to today's rates, then the maroon scheme card. | Priya has paid 6 of 11, holds 2.605 g, next due in 5 days. |
| 0:50 | Tap **Chart**. Switch 24K / 22K / 18K. Drag on the chart. Type an amount in the calculator. | 30-day rate history and a rupees ↔ grams calculator. |
| 1:10 | Back on Home, tap **Pay ₹5,000 now**. Keep UPI, tap **Pay ₹5,000**. Then **View receipt** and **Share receipt**. | Gold is bought at today's rate: 0.416 g added. Receipt can be shared on WhatsApp. |
| 1:35 | Open the **Passbook** tab. | Every payment with the rate and grams of that day. Totals updated. |
| 1:50 | Open **Shop**, choose **Necklaces**, sort by price, open a design. Tap the heart, then **Book a store visit**, pick a time and confirm. | Price breakdown: gold + making + stone + GST, all from today's rate. No cart: enquiries come to the showroom. |
| 2:20 | **Profile → View as jeweller.** Show the totals and overdue customers. Tap **Update today's rate**, set 22K to `12350`, tap **Fill 24K and 18K from 22K**, then **Publish today's rate**. | The owner's view: collections, overdue list, cash payments. |
| 2:45 | **Back to customer app.** Show Home, a shop price and the Passbook. | New rate everywhere at once, but past instalments keep the rate they were bought at. |

Extras if there is time: the **Simulate failed payment** switch on the payment screen, **Schemes → Bonus Plus → Join** (5-step join with KYC and nominee), Notifications, and **Record cash instalment** in the jeweller view.

## 7. How the app is built

- **React Native + Expo SDK 58**, TypeScript (strict), **Expo Router** for screens.
- **Zustand** store saved on the phone with **AsyncStorage**, so data survives closing the app.
- **react-native-svg** for the rate chart, logo and jewellery artwork (all drawn for this demo, no photos).
- Only libraries that run in Expo Go.

```
app/                 Screens (one file per screen; (tabs) is the bottom tab bar)
src/config/          brand.ts (rebranding), demo.ts (demo settings, GST), theme.ts (fonts, sizes)
src/lib/             calculations.ts (all money and gold maths) + tests, formatting, dates, validation
src/services/        What screens call. Each file notes what the real version would use.
src/data/            Invented data: rates, schemes, products, customers, content, starting state
src/store/           The saved app state
src/components/      Shared UI pieces
scripts/make-icons.js  Icon generator for rebranding
```

Screens only talk to `src/services/`, never to `src/data/` directly. Connecting a real backend later means changing the services, not the screens.

### Gold and money rules (`src/lib/calculations.ts`, tested in `calculations.test.ts`)

- Gold bought = instalment ÷ that day's 22K rate, **rounded down** to 3 decimals (0.001 g).
- Paid instalments are stored with their rate and grams and are never recalculated.
- Average rate = total paid ÷ total grams. Current value = total grams × today's 22K rate.
- Jewellery price = gold value + making charge + stone charge + GST (3% of the three). Each line is rounded to the rupee and the total is the sum of the lines.
- Amounts use Indian grouping: ₹1,23,415.

## 8. Choices made for the demo

Where the brief left something open, the simplest sensible option was chosen:

- **Dates are relative to today.** Priya's 6 payments are in the past 6 months and her 7th is due in 5 days, whatever day you open the app. If the app is opened on a later day, all saved dates move forward by the same number of days, so the demo never goes stale.
- **After the first login** the name and city screen is pre-filled with Priya Sharma, Lucknow, so the demo data matches. You can change them.
- **Reset demo data** returns to the very first launch (onboarding, then login).
- **Maturity** is 11 months after the first instalment. A scheme with all 11 paid shows as matured.
- **Try again** after a simulated failure always succeeds.
- **WhatsApp and Call** open the phone's WhatsApp or dialler with the fake numbers. If WhatsApp is not installed, the app says so.
- **Store visit slots:** one slot per day is shown as full so the screen looks realistic.
- **Jeweller view:** the 12 other customers are sample rows calculated from today's date (3 of them have overdue instalments). Cash payments can be recorded for the logged-in customer (Priya), whose numbers then update everywhere.
- **Rate updates** by the jeweller change today's rate and the last point on the chart. Yesterday's rate and the history stay as they were.
- **The logo** is SVG markup inside `brand.ts`, so the app config can read the brand name and colours from the same file.

## 9. Moving to a real app

Each file in `src/services/` says what the real version would use. In short: an SMS OTP provider for login, a payment gateway (UPI, cards, net banking) with server-side confirmation, a database for customers, schemes and receipts, a staff login for the jeweller view, and a rate feed or a daily rate entry by the shop. Scheme terms, GST and KYC rules must be checked with the jeweller and their accountant before launch.
