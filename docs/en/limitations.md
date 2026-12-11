# Limitations & Claim Boundaries — RouteDelay Classifier

1. **Metrics & Provenance Pending Local Extraction:** Exact values inside `reports/*.csv` and raw dataset provenance in the notebook must be synced locally before publishing specific numeric claims.
2. **Live UI Screenshots:** Not yet archived in `assets/screenshots/` at the time of this audit.
3. **Sample Triage Fallback:** If no example CSV matches model feature columns, `/api/v1/triage/sample` generates deterministic variations around default feature values.
4. **Production Readiness:** This application is a local research prototype without authentication, rate limiting, or CI/CD.
