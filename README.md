# FadFada (فَضفَضة): therapy platform (first version)

A working first version of the therapy platform from the product plan, built on **sample data**.
It is Arabic first (right-to-left, professional Modern Standard Arabic), with English as a switch in the top bar.

> This is a demo. Nothing is sent to a server: accounts, intake answers and bookings are saved
> only in your own browser. Do not use it with real patients yet.

## What works today

- **Header and footer** with the usual links: Home, Find a therapist, How it works, For therapists,
  About us, language switch, Sign in / Get started, an account menu, and a mobile menu.
- **Information pages**: How it works, About us, For therapists.
- **Sign up and sign in**, including anonymous mode (a nickname instead of your real name).
  Sign-up starts by choosing **client** or **professional**.
- **Professional applications** (`/signup/provider`): psychiatrists, psychotherapists and coaches
  apply in six steps. Required licences and documents depend on the profession
  (`src/core/policies/PractitionerPolicy.ts`), and the national ID number is checked automatically
  (`src/core/models/EgyptianNationalId.ts`). Applicants follow their verification at `/practitioner`.
- **Team review** (`/admin/applications`, preview only): verify each check (identity, Ministry of Health
  licence, Medical Syndicate, qualification, interview), then approve, request information or reject.
- **Intake questions**: a safety screen first, then concerns, goals and preferences.
  Answering "yes" on the safety screen shows crisis numbers instead of a booking page.
- **Therapist search** with filters, and **matching** from your intake answers.
  Clinical concerns (anxiety, depression, trauma, grief) only show licensed therapists, not coaches.
- **Therapist profiles** with verified credentials and the **Trust Score** breakdown
  (shown as "New" until 10 patients have shared check-ins).
- **Booking** a time, choosing video or audio-only.
- **My appointments** (`/bookings`): next session, upcoming sessions, and **session history with every call**
  (start, end, length, reconnections). The test **session room** (`/session/<id>`) records when a call
  starts and ends; real video comes later (`src/core/services/SessionCallService.ts`).

Not built yet, on purpose: real video, payments (Paymob or Fawry), AI session notes, a real database and real logins.

## How to run it

You need [Node.js](https://nodejs.org) (already installed on this computer).

1. Open this folder (`healthcare-app`) in VS Code: **File â†’ Open Folderâ€¦**
2. Open the terminal inside VS Code: **Terminal â†’ New Terminal**
3. The first time only, download the project's libraries:
   ```
   npm install
   ```
4. Start the app:
   ```
   npm run dev
   ```
5. Open **http://localhost:3000** in your browser.
6. To stop the app, click in the terminal and press **Ctrl + C**.

While `npm run dev` is running, any file you save updates the page in the browser automatically.

To start over with no accounts or bookings, open your browser's developer tools
(F12) â†’ Application â†’ Local Storage â†’ `http://localhost:3000` â†’ Clear.

## Connecting the real database (Supabase)

Without settings, the app runs in **preview mode**: data stays in your browser and test accounts
are added for you. With Supabase settings, accounts, bookings, call history and provider documents
are saved in a real database, with secure logins.

1. **Create the project:** on supabase.com, create a project (region closest to Egypt, e.g. Frankfurt).
2. **Create the tables:** in Supabase open **SQL Editor -> New query**, paste everything from
   `supabase/migrations/0001_init.sql`, and press **Run**. This creates the tables, the security
   rules (each person sees only their own data) and the private bucket for provider documents.
3. **For testing, turn off email confirmation:** **Authentication -> Sign In / Providers -> Email**,
   switch off **Confirm email**. (Turn it back on before launch.)
4. **Add the keys:** in **Project Settings -> API**, copy the **Project URL** and the
   **anon / publishable key** into `healthcare-app/.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
   Never put the **service_role / secret** key here or anywhere in the app.
5. **Restart the app** (Ctrl + C, then `npm run dev`). Test accounts disappear; sign up for real.
6. **Make yourself a reviewer:** after signing up, run this in the SQL Editor (with your email) to open
   `/admin/applications`:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
7. **Link an approved practitioner to a public profile** (until profiles are created in the app):
   ```sql
   update public.profiles set therapist_profile_id = 'th-nour' where email = 'doctor@example.com';
   ```

Where the data lives in the code: `src/core/repositories/supabase/` (database) and
`src/core/repositories/local/` (preview). `src/core/container.ts` picks one based on `.env.local`.

## How the code is organized

The code follows object-oriented design: each idea in the product is a class,
and each class has one job.

```
src/
  app/                 Pages (each folder is a web address, e.g. app/therapists â†’ /therapists)
  components/          Pieces of screen, grouped by feature
    ui/                Reusable building blocks: Button, Card, Badge, form fields
    layout/            Header and footer
    auth/  intake/  therapists/  booking/
  core/                The "brain" of the app, with no screen code in it
    models/            Classes for the main things: Patient, Therapist, Booking, TrustScore, IntakeAnswers, TimeSlot
    repositories/      Classes that save and load data (today: browser storage and sample data)
    services/          Classes with the business rules: AuthService, IntakeService,
                       TherapistSearchService, MatchingService, BookingService
    container.ts       Creates every service in one place
    types.ts           Shared names like Specialty, Gender, SessionMode
  i18n/                Languages: the Translator class and the Arabic and English text
  data/                Sample therapists (made up for the demo)
  config/              App settings and the crisis phone numbers
  hooks/               Small React helpers, e.g. "who is signed in"
  lib/utils/           Helper classes: DateUtils, Validator, IdGenerator
```

How the layers talk to each other:

```
Page  â†’  Component  â†’  Service (rules)  â†’  Repository (storage)  â†’  Model (data + behaviour)
```

Because screens only talk to services, we can later swap browser storage for a real
database by changing the repositories, without touching the screens.

### Where to change common things

| I want to changeâ€¦ | Edit this file |
| --- | --- |
| Arabic or English wording | `src/i18n/dictionaries/ar.ts` and `en.ts` |
| Sample therapists | `src/data/therapists.mock.ts` |
| Trust Score weights or bands | `src/core/models/TrustScore.ts` |
| Matching rules | `src/core/services/MatchingService.ts` |
| Booking rules (notice, cancellation) | `src/core/services/BookingService.ts`, `src/core/models/Booking.ts` |
| Crisis phone numbers | `src/config/crisis.ts` |
| App name or brand colours | `src/config/app.ts`, `src/app/globals.css` |

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app while you work on it |
| `npm run build` | Checks everything compiles and builds the final version |
| `npm run lint` | Checks the code for common mistakes |

## Before real patients use it

- Confirm the crisis numbers in `src/config/crisis.ts` with the General Secretariat of Mental Health.
- Have the Arabic clinical and legal text reviewed; use validated Arabic PHQ-9 and GAD-7.
- Add a secure server database, real logins with 2-factor, payments, and video.
- Get legal review under Egypt's Personal Data Protection Law before storing health data.


