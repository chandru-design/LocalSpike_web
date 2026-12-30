# Local Spike — Project Architecture Summary

Inspected from the workspace root (`localspike/`) without modifying any application source code.

## Repository Topology

| Directory | Stack | Git Status | Role |
| --- | --- | --- | --- |
| `frontend/` | React 18.3.1, Vite 6.0.5, React Router 7.1.1, lucide-react 0.469.0 | Git repo (`origin`: `https://github.com/chandru-design/LocalSpike_web.git`, branch `main`) | Web client (`localspike-web`) |
| `Backend/` | Node.js (ES modules), Express 5.2.1, Mongoose 9.1.1, bcrypt 6.0.0, jsonwebtoken 9.0.3, multer 2.0.2, cloudinary 2.8.0, cors 2.8.5 | Outside `frontend/` Git repo | REST API & MongoDB/Cloudinary integration |
| `app/` | Native Android (Java 11), Gradle Kotlin DSL, `minSdk 24`, `compileSdk/targetSdk 36`, Retrofit, Gson, OkHttp + logging-interceptor, Glide, Espresso, JUnit | Outside `frontend/` Git repo | Android mobile app (`com.example.localspike`) |

> Note: Because `frontend/` is the only initialized Git repository linked to `https://github.com/chandru-design/LocalSpike_web.git`, the `testing/` framework and `.github/workflows/` live inside `frontend/` so all deliverables are version-controlled and integrated with GitHub Actions without modifying `app/` or `Backend/`.

## Backend API Endpoints (`Backend/routers/`)

| Group | Method & Path | Auth Middleware | Controller |
| --- | --- | --- | --- |
| Health | `GET /ping` | None | Inline (`index.js`) |
| User Auth | `POST /api/user/register` | None | `createUser` |
| User Auth | `POST /api/user/login` | None | `getUser` |
| Password | `POST /api/password/rest` | None | `passwordReset` |
| User Profile | `GET /api/user/userdashboard` | `authenticateRequest` (Bearer JWT) | `userDashboard` |
| User Profile | `PUT /api/user/edit` | `authenticateRequest` | `userProfile` |
| User Profile | `POST /api/user/profile` | `authenticateRequest` + multer(`profile`) + Cloudinary | `photoUpload` |
| Admin Auth | `POST /api/owner/admin` | None | `admincontroller` |
| Admin Counts | `GET /api/owner/userCount` | None | `adminDataController` |
| Users List | `GET /api/owner/userlist` | None | `userAdminDatasController` |
| Tournaments List | `GET /api/owner/tournamentlist` | None | `tournamentAdminDatasController` |
| Teams List | `GET /api/owner/teamlist` | None | `teamAdminDatasController` |
| Registered Teams | `GET /api/owner/registerdteam` | None | `registerAdminDatasController` |
| Tournament Create | `POST /api/tournament/create` | None (multer `rq` + Cloudinary) | `createTournamentController` |
| Tournament Delete | `DELETE /api/tournament/delete` | None | `deleteTournamentController` |
| Tournament Register | `POST /api/reg/tournament/register` | `authMiddleware` + multer(`paymentScreenshot`) + Cloudinary | `tournamentRegisterController` |
| Team Create | `POST /api/team/create` | `authenticateRequest` | `teamCreateController` |
| Team Details | `GET /api/team/:teamId` | `authenticateRequest` | `getTeamDetailsRepository` |
| Team List (alt) | `GET /api/team/data/list` | `authenticateRequest` | `getTeamController` |
| Team Join | `POST /api/team/join/:teamId` | `authenticateRequest` | `joinTeamController` |
| Team Leave | `POST /api/team/leave/:teamId` | `authenticateRequest` | `leaveTeamController` |
| Fan Vote | `POST /api/voted/vote` | `authenication` | `voteController` |
| Gallery List | `GET /api/gallery/images` | None | `allImagesController` |
| Gallery Upload | `POST /api/gallery/upload` | `authenticateRequest` + multer(`image`) + Cloudinary | `galleryUploadController` |
| Match Create | `POST /api/owner/match` | None | `createMatch` |
| Match Update | `PUT /api/owner/match/:id` | None | `updateMatch` |
| Matches List | `GET /api/owner/matches` | None | `getAllMatches` |
| Match Get One | `GET /api/owner/match/:id` | None | `getMatchById` |

## Frontend Web Routes (`frontend/src/App.jsx`)

- Public: `/` (`SplashPage`), `/login` (`LoginPage`), `/signup` (`SignUpPage`)
- Authenticated User: `/home`, `/tournaments`, `/tournaments/details`, `/matches`, `/my-team`, `/my-team/create`, `/fan-vote`, `/gallery`, `/subscription`, `/profile`, `/profile/edit`
- Admin (`requiredRole="admin"`): `/admin`, `/admin/users`, `/admin/teams`, `/admin/tournaments`, `/admin/tournaments/details`, `/admin/registered-teams`, `/admin/matches`, `/admin/revenue`

## Android Activities (`app/app/src/main/AndroidManifest.xml`)

- Launcher: `SplashActivity` (`exported="true"`)
- Auth & User: `MainActivity` (Login), `SignUpActivity`, `HomeActivity`, `TournamentsActivity`, `PublicTournamentDetailsActivity`, `MatchesActivity`, `PlayerStatsActivity` (Android-only), `FanVoteActivity`, `GalleryActivity`, `MyTeamActivity`, `CreateTeamActivity`, `ProfileActivity`, `EditProfileActivity`, `SubscriptionActivity`
- Admin: `AdminPanelActivity`, `AllUsersActivity`, `AllTeamsActivity`, `AllTournamentsActivity`, `TournamentDetailsActivity`, `RegisteredTeamsActivity`, `AdminMatchManagementActivity`, `RevenueActivity`

## Existing Test Infrastructure

- **Website**: `frontend/tests/` contains 37 existing Playwright tests (`auth.spec.js`, `signup-profile.spec.js`, `user-features.spec.js`, `admin.spec.js`) mocking `/api/**` — preserved untouched.
- **Mobile**: `app/` includes default template `ExampleUnitTest.java` and `ExampleInstrumentedTest.java` with Espresso/JUnit configured in `build.gradle.kts`.
- **Backend**: `Backend/package.json` has no test framework configured (`"test": "echo \"Error: no test specified\" && exit 1"`).
