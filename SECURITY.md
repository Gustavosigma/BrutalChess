# Security and release notes

## Firebase

`firebase.json` points Firebase CLI at `dev/firestore.rules`. After reviewing the rules, deploy them with `firebase deploy --only firestore:rules` from an authenticated operator workstation. This repository change does not by itself update the rules already active in the Firebase project.

The Firebase web API key and project identifiers in the client are public configuration, not credentials. Restrict the API key to the Firebase APIs this app uses in Google Cloud, keep Firestore rules enabled, and add Firebase App Check before enforcing App Check on production services. Do not publish service account keys in this repository.

## Analysis API

The server binds to loopback by default. Expose it only behind HTTPS and a reverse proxy; list the exact frontend origins in `ALLOWED_ORIGINS`. `TRUST_PROXY=1` assumes one trusted reverse proxy that writes the rightmost client address in `X-Forwarded-For`. The Wi-Fi launcher intentionally binds to the local network for that mode.

## Android signing

The former APK workflow signed public releases with a debug keystore committed in the repository. Treat that signing key as public. The current workflow only builds an unsigned artifact by default; publishing is an explicit manual step that requires a production key. Replacing the key changes which APKs Android accepts as updates. Do not publish a new signed APK until the owner has chosen the migration path and stored the production keystore and passwords as protected GitHub Actions secrets/environment values.

## Launch details to fill in

`dev/index.full.html` still contains placeholders for the legal responsible person and privacy contact email. Supply accurate contact details before presenting those pages as final legal terms. Confirm the active Firebase rules, API-key restrictions, HTTPS certificate, backups, and alerting in the service consoles before public launch.
