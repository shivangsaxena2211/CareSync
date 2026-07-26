# CareSync Mobile App (Frontend)

Expo / React Native patient portal for **SRMS IMS Hospital**.

## Tech Stack

- Expo SDK 52 + React Native
- TypeScript + Expo Router
- NativeWind (Tailwind CSS)
- TanStack React Query (offline cache)
- React Hook Form + Zod
- Expo Secure Store + AsyncStorage
- Expo Notifications (appointment reminders)

## Quick Start

```bash
# From project root
npm install
copy .env.example .env
npx expo start
```

### API URL Configuration (`.env`)

| Platform | `EXPO_PUBLIC_API_URL` |
|----------|----------------------|
| Android Emulator | `http://10.0.2.2:5000/api/v1` |
| iOS Simulator | `http://localhost:5000/api/v1` |
| Physical Device | `http://<YOUR_PC_IP>:5000/api/v1` |

**Start the backend first** — see [backend/README.md](../backend/README.md).

## Demo Login

| Email | Password |
|-------|----------|
| `patient1@demo.com` | `Demo@1234` |

## Screens

| Screen | Route |
|--------|-------|
| Splash | `/` |
| Login / Register / Forgot Password | `/(auth)/*` |
| Home Dashboard | `/(app)/(tabs)/home` |
| Appointments + Book + Details + History | `/(app)/(tabs)/appointments`, `/(app)/appointment/*` |
| Doctors + Details | `/(app)/(tabs)/doctors`, `/(app)/doctor/[id]` |
| Follow-up Tracker | `/(app)/follow-ups` |
| Notifications | `/(app)/(tabs)/notifications` |
| Profile + Settings | `/(app)/(tabs)/profile`, `/(app)/settings` |

## Project Structure

```
app/                  # Expo Router screens
components/
  ui/                 # Design system primitives
  features/           # Domain cards (Appointment, Doctor, etc.)
providers/            # Auth, Theme, Network
hooks/                # React Query hooks
services/             # API clients, notification scheduler
utils/                # Validators, formatters, API errors, sanitize
constants/            # Design tokens, query keys
types/                # TypeScript interfaces
```

## Production Features

| Feature | Implementation |
|---------|----------------|
| JWT Auth | SecureStore tokens + auto refresh |
| Persistent Login | Token bootstrap on app launch |
| Offline Cache | React Query + AsyncStorage persister |
| Network Detection | `@react-native-community/netinfo` |
| Offline Banner | Shows when device is offline |
| Error Boundary | Catches render crashes |
| Retry | Query retry (3x) + ErrorState retry button |
| Loading Skeletons | Animated shimmer placeholders |
| API Errors | Centralized `utils/apiErrors.ts` |
| Input Sanitization | `utils/sanitize.ts` before API calls |
| Push Reminders | Expo Notifications 1hr before appointment |
| Success Animation | Reanimated checkmark overlay |
| Dark Mode | Light / Dark / System |
| Image Placeholders | Fallback avatars with loading spinner |

## Scripts

```bash
npx expo start          # Dev server
npx expo start --android
npx expo start --ios
npm run typecheck       # TypeScript check
```

## B.Tech Presentation Flow

1. Start backend → show seeded data (10 doctors, 30 patients, 50 appointments)
2. Login with demo credentials
3. Home dashboard → upcoming appointments + follow-ups
4. Book appointment → doctor availability validation + success animation
5. Notifications → appointment reminders
6. Profile → edit patient info
7. Settings → dark mode toggle
