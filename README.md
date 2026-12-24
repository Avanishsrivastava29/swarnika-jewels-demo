# Swarnika Jewels: gold savings app demo

A working demo of a gold savings app for a jeweller, for iPhone and Android. Anyone can open it and browse today's gold rate, the jewellery collections, the savings plans, the showrooms and customer care. Customers log in with their mobile number only when they join a plan, pay an instalment or open their own plans, receipts and profile. There is also a preview of what the jeweller's staff would see.

**This is a demo.** Everything runs on the phone with invented data. There is no server, no real payment, no real SMS and no API key. It works fully offline. "Swarnika Jewels" and every name, number, rate and plan in it are made up. Phone numbers are clearly fake (`+91 00000 0000x`). The jewellery photos are licensed stock photos from Pexels (see [`assets/photos/CREDITS.md`](assets/photos/CREDITS.md)), not the jeweller's own products.

- Browse without logging in. Tap **Login** on Home, or **Join Plan** on any plan, to log in.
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
| Colour theme | `ACTIVE_THEME`: `'maroon'` (default), `'crimson'` or `'emerald'`. Add your own next to them in `THEMES`. |
| Logo | `logoSvg` (SVG markup; paste the jeweller's SVG logo here) |
| Phone, WhatsApp, email, care hours, head office address | `contact` |
| Social pages | `social` |
| Showrooms (name, city, address, hours, phone, map position) | `stores` |
| Receipt and account number prefix | `code` (e.g. `SWJ`) |

Photos are listed in **`src/config/photos.ts`**: one line per product, collection, plan card and banner. Put the jeweller's own photos in `assets/photos` and point the lines at them. Anything without a photo shows a drawing instead, so photos can be added one at a time. The stock photos in the demo must be replaced with the jeweller's own before launch.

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
4. Replace the invented content in `src/data/` (plans and their terms, products, offers, vouchers, FAQs, About text).

Fonts are set in `src/config/theme.ts` (Roboto for text, Cormorant Garamond for plan names and banners). The look (white pages, black-outlined cards and buttons with a hard shadow) comes from `src/components/Raised.tsx`.

## 6. Three-minute demo script

Start from a fresh state (Profile → Reset demo data, or a fresh install).

| Time | Do this | Point out |
| --- | --- | --- |
| 0:00 | Open the app. Watch the logo, swipe one slide, tap **Skip**. Close the pop-up. | Their own name and colours. Anyone can browse; no login wall. |
| 0:15 | On **Home**, point to the Gold Rate card, then tap it. Switch **1W / 1M / 3M / 1Y** and drag on the chart. | Live rate with history and a date-by-date table. |
| 0:40 | Back on Home, tap the **Necklaces** circle. Tap through the story, then **View this design**. | Collections as stories. Price breakdown: gold + making + stone + GST at today's rate. |
| 1:00 | Tap **Schemes**. Open **Swarna Monthly**, then tap **Join Plan**. | Plans can be read by anyone; joining asks for login. |
| 1:15 | Enter `98765 43210`, **Get OTP**, type `123456`, tap **Next** on Complete Your Profile. | Login returns straight to the plan being joined. |
| 1:35 | Join flow: **Next** (profile), **Next** (Aadhaar already added), pick **₹2,000**, tick the terms, **Continue**, **Pay ₹2,000**. | Identification, nominee, preferred store, first instalment at today's rate. |
| 2:00 | **View my scheme**, then back to Home. Pay Priya's **₹5,000** instalment from her plan card. | My Plans on Home; each payment adds grams at that day's rate. |
| 2:20 | Open the **Stores** tab (pins, Call, Directions), then **Customer care**. | Showrooms on a map; WhatsApp, call, email and request forms. |
| 2:35 | **Profile → View as jeweller.** **Update today's rate**: 22K `12350`, **Fill 24K and 18K**, **Publish**. Back to the customer app. | The owner's view. New rate everywhere at once; past instalments keep the rate they were bought at. |

Extras if there is time: **Simulate failed payment** on the payment screen, **Vouchers**, **My Profile → Identification**, Notifications, and **Record cash instalment** in the jeweller view.

## 7. How the app is built

- **React Native + Expo SDK 58**, TypeScript (strict), **Expo Router** for screens.
- **Zustand** store saved on the phone with **AsyncStorage**, so data survives closing the app.
- **react-native-svg** for the rate chart, map, icons and fallback jewellery drawings. Photos are plain image files listed in `src/config/photos.ts`.
- Only libraries that run in Expo Go.

```
app/                 Screens (one file per screen; (tabs) is the bottom tab bar: Home, Stores, Customer care, Profile)
src/config/          brand.ts (rebranding, colour themes), photos.ts (photos), demo.ts (demo settings, GST), theme.ts (fonts, sizes)
src/lib/             calculations.ts (all money and gold maths) + tests, formatting, dates, validation
src/services/        What screens call. Each file notes what the real version would use.
src/data/            Invented data: rates, schemes, products, customers, content, starting state
src/store/           The saved app state
src/components/      Shared UI pieces
assets/photos/       Stock photos used in the demo, with CREDITS.md
scripts/make-icons.js  Icon generator for rebranding
```

Screens only talk to `src/services/`, never to `src/data/` directly. Connecting a real backend later means changing the services, not the screens.

### Checking the look on a phone

Browsers and phones size boxes differently, so check layout changes on a phone or emulator, not only in the web preview. The shared outlined box (`src/components/Raised.tsx`) must take its size from its content: `flex` or `flexGrow` on it turns buttons into full-height bars on Android and iOS only (`Raised.test.tsx` guards this). Also check with large system text (Android: Settings → Display → Font size), which many older customers use.

### Gold and money rules (`src/lib/calculations.ts`, tested in `calculations.test.ts`)

- Gold bought = instalment ÷ that day's 22K rate, **rounded down** to 3 decimals (0.001 g).
- Paid instalments are stored with their rate and grams and are never recalculated.
- Average rate = total paid ÷ total grams. Current value = total grams × today's 22K rate.
- Jewellery price = gold value + making charge + stone charge + GST (3% of the three). Each line is rounded to the rupee and the total is the sum of the lines.
- Amounts use Indian grouping: ₹1,23,415.

## 8. Choices made for the demo

Where the brief or the screenshots left something open, the simplest sensible option was chosen:

- **Guest browsing.** Rates, collections, plans, stores, customer care, wishlist and store visits work without login. Joining a plan, paying, My Plans, payment history, receipts, vouchers, notifications and the profile pages ask for login, then return to where the customer was. Guests booking a store visit give a name and mobile number.
- **The reference screenshots** set the layout and style (four icon tabs, outlined cards with a hard shadow, story-style collections, plan cards, the join steps). Names, text, photos and the logo are this demo's own, not copied from any real jeweller.
- **Dates are relative to today.** Priya's 6 payments are in the past 6 months and her 7th is due in 5 days, whatever day you open the app. If the app is opened on a later day, all saved dates move forward by the same number of days, so the demo never goes stale.
- **After the first login** the Complete Your Profile screen is pre-filled with Priya Sharma (born 1990-08-14, Lucknow), so the demo data matches. Customers must be 18 or older.
- **Identification:** any one of Aadhaar, Voter ID, passport or driving licence is enough to join. Numbers are checked for format only and kept masked (last 4 characters).
- **Reset demo data** and **Delete Account** both return to the very first launch.
- **Plan status filter:** Active, Matured (all 11 paid), Lapsed (3 or more instalments missed), Closed (redeemed at a showroom; none in the demo).
- **Maturity** is 11 months after the first instalment. **Try again** after a simulated failure always succeeds.
- **Gold rate history:** the last 30 days are the fixed figures from the brief; the 11 months before them are a fixed, gently rising series, the same on every phone. A rate update by the jeweller changes today's point only.
- **The Stores map** is drawn in the app, so it works offline and needs no map key. **Directions** opens the phone's maps app at the showroom's city.
- **The launch pop-up** shows once each time the app is opened.
- **Language:** the picker shows English, Hindi and Urdu; the demo itself is in English and explains this when another language is tapped.
- **WhatsApp, Call, email and social links** open the phone's apps with the fake contact details, or explain what they would do.
- **Store visit slots:** one slot per day is shown as full so the screen looks realistic.
- **Jeweller view:** the 12 other customers are sample rows calculated from today's date (3 of them have overdue instalments). Cash payments can be recorded for the logged-in customer (Priya), whose numbers then update everywhere.
- **Coins** are shown as drawings (with weight and purity on the coin) rather than photos, because no licensed photo matched the designs.
- **The logo** is SVG markup inside `brand.ts`, so the app config can read the brand name and colours from the same file.

## 9. Moving to a real app

Each file in `src/services/` says what the real version would use. In short: an SMS OTP provider for login, a payment gateway (UPI, cards, net banking) with server-side confirmation, a database for customers, schemes and receipts, a staff login for the jeweller view, and a rate feed or a daily rate entry by the shop. Scheme terms, GST and KYC rules must be checked with the jeweller and their accountant before launch.
