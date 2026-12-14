# SERO — Web app

Front end of **SERO**, a telemedicine platform connecting patients, doctors and pharmacies.

- **Patients** find a specialist, send a consultation request, chat with the doctor, join video calls and get their prescriptions.
- **Doctors** complete a verified onboarding, accept or refuse requests, read the patient file, write prescriptions and attach PDFs.
- **Pharmacies** scan the prescription's QR code to check it is authentic and mark it as dispensed — no account needed.

API: [DgnSid/SERO-BACKEND](https://github.com/DgnSid/SERO-BACKEND)

## Stack

- **React 18**, React Router v6
- **Tailwind CSS** + styled-components through `twin.macro`, Framer Motion
- **Supabase** client for authentication
- **WebRTC** video and audio calls through a custom `useWebRTC` hook, with signaling over Supabase Realtime
- **qrcode** + **jsPDF** to generate printable prescriptions with a verification QR code
- Deployed on **Vercel**

## How a consultation works

1. The patient browses specialists and sends a request with their symptoms.
2. The doctor accepts it; a consultation space opens with chat, file sharing and calls.
3. The doctor writes a prescription. It is stored with a unique verification token and rendered as a PDF with a QR code.
4. At the pharmacy, scanning the QR code opens the public verification page, which confirms the prescription and lets the pharmacist mark it as dispensed.

## Run locally

```bash
yarn install
cp .env.example .env   # set REACT_APP_API_URL to your running API
yarn start             # http://localhost:3000
```

The API must be running too (see SERO-BACKEND).

## Author

**Sid Deguenon**, full stack developer — [GitHub](https://github.com/DgnSid) · [LinkedIn](https://linkedin.com/in/sid-deguenon368561313)
