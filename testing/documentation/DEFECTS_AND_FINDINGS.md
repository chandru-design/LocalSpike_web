# Discovered Defects & Security Findings (Read-Only Audit)

All findings below were identified via static inspection during testing-framework creation. No application source files were modified.

## Critical / High Security Findings

| ID | Severity | Location | Finding & Evidence | Recommended Fix |
| --- | --- | --- | --- | --- |
| SEC-FIND-01 | Critical | `Backend/routers/adminRouter.js`, `tournamentRouter.js` | Admin & owner endpoints (`/api/owner/userCount`, `/userlist`, `/teamlist`, `/registerdteam`, `/match`, `/match/:id`, `/api/tournament/create`, `/delete`) have **no authentication or role middleware**. | Add JWT verification + `admin` role authorization middleware on all owner/admin mutation and PII routes. |
| SEC-FIND-02 | Critical | `Backend/routers/passwordRouter.js`, `controller/userController.js` | `POST /api/password/rest` resets any user's password by email with **no OTP, current password, or reset token verification**. | Require time-limited signed reset token sent via verified email channel. |
| SEC-FIND-03 | High | `Backend/schema/adminSchema.js`, `repository/adminRepository.js`, `frontend/src/pages/LoginPage.jsx` | Default admin credentials (`adminlogin@gmail.com` / `admin`) are hardcoded in schema; passwords are compared in plaintext and returned in API JSON; frontend validates admin password client-side. | Hash admin passwords with bcrypt, issue signed admin JWTs, remove default credentials, never return `password` field. |
| SEC-FIND-04 | High | `Backend/config/ServerConfig.js` | Hardcoded fallback JWT signing key (`'Nothing'`) and fallback MongoDB URI if environment variables are missing. | Fail fast at startup when required env vars (`JWT_SECRET_KEY`, `DB_URL`) are absent. |
| SEC-FIND-05 | High | `app/app/src/main/java/com/example/localspike/network/RetrofitClient.java` | `HttpLoggingInterceptor.Level.BODY` is enabled unconditionally, logging credentials, JWTs, and request/response bodies to Logcat. | Guard body logging behind `BuildConfig.DEBUG` or use `Level.NONE` in release builds. |
| SEC-FIND-06 | High | `app/app/src/main/AndroidManifest.xml` | `android:usesCleartextTraffic="true"` and `android:allowBackup="true"` enabled globally. | Enforce HTTPS via Network Security Config in release; disable backup or exclude `LocalSpikePrefs`. |
| SEC-FIND-07 | Medium | `app/app/src/main/java/com/example/localspike/network/SessionManager.java` | JWT token is stored in unencrypted `SharedPreferences` (`LocalSpikePrefs`). | Migrate to `EncryptedSharedPreferences` backed by Android Keystore. |
| SEC-FIND-08 | Medium | `Backend/index.js` | Wide-open `app.use(cors())`, no `helmet` security headers, and no rate limiting (`express-rate-limit`). | Configure explicit CORS origin allowlist, `helmet()`, and rate limiting on auth/reset/upload endpoints. |
| SEC-FIND-09 | Medium | `Backend/helper/multer.js`, `Backend/helper/Upload.js` | No MIME-type allowlist or `limits.fileSize` configured on Multer memory storage; unbounded uploads risk DoS/invalid files. | Enforce `fileSize` limit (e.g., 5 MB) and image MIME/extension allowlist. |
| SEC-FIND-10 | Medium | `Backend/helper/jwtToken.js`, `Backend/helper/authenication.js` | `verifyToken()` re-throws on invalid/expired JWT, causing `authenticateRequest` to return `500 Internal Server Error` instead of `401 Unauthorized`. | Catch JWT errors and respond with `401 Unauthorized`. |
| SEC-FIND-11 | Low | `app/app/build.gradle.kts` | Release build sets `isMinifyEnabled = false` (no R8/ProGuard shrinking or obfuscation). | Enable `isMinifyEnabled = true` and verify ProGuard rules for Retrofit/Gson models. |
| SEC-FIND-12 | Medium | `Backend/controller/userController.js` (`createUser`) | Returns `result.user` directly after creation; verify `password` hash is stripped via `.select('-password')` or schema `toJSON`. | Explicitly project safe user fields before returning JSON. |

## Functional / Reliability Defects

| ID | Severity | Location | Finding & Evidence |
| --- | --- | --- | --- |
| FUNC-FIND-01 | Medium | `Backend/helper/Upload.js:1` | Imports `../config/Cloudinaryconfig.js`, whereas actual filename is `cloudinaryConfig.js` (breaks on case-sensitive Linux hosts). |
| FUNC-FIND-02 | Medium | `Backend/controller/userController.js:114` | `userProfile()` executes `return null;` when `email`/`name`/`age` is missing without sending a response, causing client requests to hang. |
| FUNC-FIND-03 | Medium | `frontend/src/pages/TournamentsPage.jsx:74` | `handleCardClick()` calls `registrations.find((r) => r.tournamentName === t.name)` without matching `currentUserId`, potentially displaying another user's team name. |
| FUNC-FIND-04 | Low | `frontend/src/pages/admin/AllTeamsPage.jsx:50` | Displays `/11 members` even though `TeamSchema.js`, `MyTeamPage.jsx`, and `CreateTeamPage.jsx` enforce a maximum of `6`. |
| FUNC-FIND-05 | Medium | `frontend/src/pages/FanVotePage.jsx:33` | Initializes all team votes/percentages to `0` on load; real totals only appear after casting a vote in the current session. |
| FUNC-FIND-06 | Medium | `Backend/controller/adminController.js`, `frontend/src/pages/admin/AdminMatchManagementPage.jsx` | Allows scheduling a match with `teamA === teamB` and submitting negative scores. |
| FUNC-FIND-07 | Low | `frontend/src/pages/PublicTournamentDetailsPage.jsx`, `AdminTournamentDetailsPage.jsx` | Depend only on React Router `location.state`, so direct URL visits show unavailable/empty state. |
| FUNC-FIND-08 | Low | `frontend/src/pages/admin/RevenuePage.jsx`, `app/.../RevenueActivity.java` | Placeholder screens with no live revenue aggregation endpoint. |
| FUNC-FIND-09 | Low | `frontend/src/pages/TournamentsPage.jsx:254` | Free tournament modal displays `"Upload confirmation screenshot"`, though screenshot upload is optional for Free tournaments. |
| FUNC-FIND-10 | Low | `Backend/routers/userRouter.js`, `teamRouter.js`, `adminRouter.js` | Minor route spelling typos (`/api/password/rest`, `/api/owner/registerdteam`) and inconsistent request key `Teamname`. |
