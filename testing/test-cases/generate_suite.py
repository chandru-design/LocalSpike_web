"""
Generates Complete_Software_Testing_Suite.xlsx with exactly 1,200 unique,
project-specific test cases for Local Spike:
  - 300 Mobile Application Testing (MOB-001 .. MOB-300)
  - 300 Website Testing            (WEB-001 .. WEB-300)
  - 300 Security Testing           (SEC-001 .. SEC-300)
  - 300 Load and Performance       (PERF-001 .. PERF-300)
  - Summary Dashboard              (formula-driven)
"""

import csv
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.chart import BarChart, Reference
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

OUT_DIR = Path(__file__).parent
HEADERS = [
    "Test Case ID",
    "Platform",
    "Module",
    "Testing Type",
    "Test Scenario",
    "Preconditions",
    "Test Steps",
    "Test Data",
    "Expected Result",
    "Actual Result",
    "Execution Status",
    "Priority",
    "Severity",
    "Automation Status",
    "Evidence Reference",
    "Remarks",
]


def _make_cases(prefix, platform, groups):
    """Build exactly 300 unique cases from 20 groups x 15 scenarios."""
    rows = []
    seen = set()
    idx = 1
    for module, test_type, precond, target, auto_default, scenarios in groups:
        assert len(scenarios) == 15, f"{prefix} {module} has {len(scenarios)} scenarios (expected 15)"
        for scenario, steps, data, expected, prio, sev, auto, remark in scenarios:
            key = (module.lower(), scenario.lower())
            assert key not in seen, f"Duplicate scenario in {prefix}: {key}"
            seen.add(key)
            tc_id = f"{prefix}-{idx:03d}"
            rows.append([
                tc_id,
                platform,
                module,
                test_type,
                scenario,
                precond,
                steps,
                data,
                expected,
                "",
                "Not Executed",
                prio,
                sev,
                auto or auto_default,
                f"testing/reports/{prefix.lower()}/{tc_id}",
                remark or f"Target: {target}",
            ])
            idx += 1
    assert len(rows) == 300, f"{prefix} produced {len(rows)} rows (expected 300)"
    return rows


# ---------------------------------------------------------------------------
# 1. MOBILE APPLICATION TESTING (300 cases — Android Java com.example.localspike)
# ---------------------------------------------------------------------------
def build_mobile_cases():
    checks_template = [
        ("Cold launch renders UI within 3s", "Launch activity from clean process start", "Android 14 / API 34", "Screen renders without ANR or crash", "High", "High", "Automated", ""),
        ("Warm resume restores visible state", "Press Home, wait 5s, reopen app from Recents", "Existing session active", "Previous view state and data remain intact", "Medium", "Medium", "Automatable", ""),
        ("Portrait and landscape rotation stability", "Rotate device portrait -> landscape -> portrait", "Active screen open", "Layout remains usable with no crash or clipping", "Medium", "Medium", "Automatable", ""),
        ("Back button navigation follows activity stack", "Press system Back button on screen", "Opened from parent activity", "Navigates cleanly to parent activity without loop", "High", "Medium", "Automated", ""),
        ("Toolbar back arrow returns to caller", "Tap toolbar back icon", "Parent activity on stack", "Closes current screen and returns to caller", "Medium", "Low", "Automatable", ""),
        ("Empty input / empty dataset state handled", "Open screen with empty input or empty API array", "Mock empty response []", "Shows clear empty message or validation error", "High", "Medium", "Automated", ""),
        ("Network timeout displays user-friendly error", "Simulate slow network exceeding OkHttp timeout", "Delay > 30s on endpoint", "Shows error Toast/message instead of freezing", "High", "High", "Automatable", ""),
        ("Airplane mode offline handling", "Enable Airplane Mode before triggering action", "No connectivity", "Handles IOException gracefully without crash", "High", "High", "Manual", ""),
        ("HTTP 500 server error recovery", "Return HTTP 500 from API endpoint", "Mock 500 JSON error", "Displays failure feedback and permits retry", "High", "High", "Automatable", ""),
        ("Rapid double-tap prevention on action", "Tap primary CTA twice within 200ms", "Valid inputs ready", "No duplicate API request or double navigation", "Medium", "Medium", "Automatable", ""),
        ("Font scaling 1.3x readability", "Set Android Display Font Size to Largest", "Screen loaded with data", "Labels wrap cleanly without truncation/overlap", "Low", "Low", "Manual", ""),
        ("TalkBack accessibility labels present", "Enable TalkBack and swipe through controls", "Screen active", "Interactive buttons announce meaningful labels", "Medium", "Medium", "Manual", ""),
        ("Dark/night theme contrast check", "Switch device to Dark Mode (values-night)", "Screen active", "Text and icons meet readable contrast ratio", "Low", "Low", "Manual", ""),
        ("Low-memory process death recovery", "Background app, enable Don't Keep Activities, resume", "Android Developer Options", "App restores session or safely returns to Login", "Medium", "High", "Manual", ""),
        ("Android API 24 (minSdk) compatibility", "Open screen on Android 7.0 (API 24) emulator", "minSdkVersion=24", "No NoSuchMethodError or layout crash occurs", "Medium", "Medium", "Manual", ""),
    ]

    def expand_mobile_group(module, test_type, precond, target, auto_default, specific_pairs):
        assert len(specific_pairs) == 15
        return [
            (f"{module}: {s}", st, d, e, p, sv, a, r or f"Activity/API: {target}")
            for (s, st, d, e, p, sv, a, r) in specific_pairs
        ]

    # Define 20 genuine Android modules from AndroidManifest.xml with 15 specific checks each
    modules = [
        ("Splash & Install", "Smoke", "APK built from com.example.localspike", "SplashActivity", "Automated", [
            ("Fresh install displays launcher icon and app name", "Install APK and locate Local Spike on launcher", "API 34 emulator", "App icon and label 'Local Spike' appear", "Critical", "High", "Automated", "Manifest launcher"),
            ("Cold launch shows SplashActivity branding", "Launch app from launcher icon", "Logged out", "SplashActivity displays 'Local Spike' title", "Critical", "Critical", "Automated", ""),
            ("Logged-out splash redirects to MainActivity", "Launch app with empty SessionManager", "token=null", "Navigates to MainActivity after splash timer", "Critical", "Critical", "Automated", ""),
            ("Logged-in splash redirects to HomeActivity", "Save valid user token in LocalSpikePrefs and launch", "Valid user JWT", "Navigates directly to HomeActivity", "Critical", "High", "Automatable", ""),
            ("Tapping splash skips delay immediately", "Tap SplashActivity root view on launch", "Cold start", "Immediately navigates without waiting full timer", "Medium", "Low", "Automatable", ""),
            ("Splash clears itself from back stack", "Press Back after redirect to MainActivity", "Post-splash", "App exits instead of returning to splash", "High", "Medium", "Automated", ""),
            ("Upgrade install preserves SharedPreferences", "Install v1.0 over prior debug build", "Existing prefs", "Session preferences remain intact", "Medium", "High", "Manual", ""),
            ("Uninstall removes LocalSpikePrefs cleanly", "Uninstall APK and reinstall fresh", "Prior session saved", "User starts logged out with clean storage", "Medium", "Medium", "Manual", ""),
            ("App icon adaptive shape renders properly", "Inspect launcher on Pixel/Samsung shapes", "API 34", "mipmap-anydpi-v26 foreground not clipped", "Low", "Low", "Manual", ""),
            ("Launch works with Airplane Mode enabled", "Turn on Airplane Mode and launch APK", "Offline", "Splash routes cleanly without crash", "High", "Medium", "Manual", ""),
            ("Process kill during splash relaunches cleanly", "Force-stop during timer and reopen", "adb shell am force-stop", "Splash restarts cleanly with no stale task", "Medium", "Medium", "Manual", ""),
            ("Multi-window split screen launch", "Open app in Android split-screen mode", "API 34 tablet/phone", "Splash centers correctly without overlap", "Low", "Low", "Manual", ""),
            ("Cold launch time stays under 2 seconds", "Measure TotalTime via adb am start -W", "Release/debug APK", "Splash displayed in <2000 ms", "Medium", "Medium", "Automatable", ""),
            ("Deep cold start from recents after reboot", "Reboot emulator and launch from launcher", "Post-boot", "Starts cleanly and loads expected activity", "Medium", "Medium", "Manual", ""),
            ("APK signature verifies cleanly for install", "Run apksigner verify on built APK", "Debug/Release APK", "Signature valid on minSdk 24–targetSdk 36", "High", "High", "Automatable", ""),
        ]),
        ("Login (MainActivity)", "Functional", "User on MainActivity", "MainActivity + POST /api/user/login", "Automated", [
            ("Valid user credentials open HomeActivity", "Select User role, enter valid email/password, tap Sign In", "Valid user account", "Saves JWT in SessionManager and opens HomeActivity", "Critical", "Critical", "Automated", ""),
            ("Valid admin credentials open AdminPanelActivity", "Select Admin role, enter admin creds, tap Sign In", "Valid admin account", "Opens AdminPanelActivity with welcome header", "Critical", "Critical", "Automated", ""),
            ("Empty email shows validation error", "Leave email empty, enter password, tap Sign In", "email=''", "Shows inline error on email field", "High", "Medium", "Automated", ""),
            ("Malformed email rejected before network call", "Enter 'user@' and tap Sign In", "email='user@'", "Shows invalid email error; no API request sent", "High", "Medium", "Automated", ""),
            ("Empty password shows validation error", "Enter valid email, leave password blank, tap Sign In", "password=''", "Shows inline password required error", "High", "Medium", "Automated", ""),
            ("Invalid password shows server error Toast", "Enter valid email and wrong password", "Wrong password", "Remains on MainActivity and shows error message", "Critical", "High", "Automated", ""),
            ("Password visibility toggle hides and reveals text", "Tap password end-icon twice", "Sample secret", "Switches inputType between masked and visible", "Medium", "Low", "Automated", ""),
            ("Role toggle switches between User and Admin", "Tap User then Admin toggle buttons", "Toggle group", "Active role indicator updates and clears errors", "High", "Medium", "Automated", ""),
            ("Forgot Password dialog opens and cancels cleanly", "Tap Forgot Password link, then Cancel", "dialog_forgot_password", "Dialog opens and dismisses without API call", "Medium", "Low", "Automatable", ""),
            ("Forgot Password rejects mismatched passwords", "Enter different New and Confirm passwords", "mismatch pair", "Shows inline mismatch validation error", "High", "Medium", "Automatable", ""),
            ("Forgot Password calls /api/password/rest", "Submit valid email with matching new password", "Existing email", "Calls POST /api/password/rest and shows success Toast", "High", "High", "Automatable", ""),
            ("Sign Up link navigates to SignUpActivity", "Tap 'Sign up' text link", "Logged out", "Opens SignUpActivity cleanly", "High", "Medium", "Automated", ""),
            ("Soft keyboard adjustResize keeps Sign In visible", "Focus password field on 5.5\" screen", "windowSoftInputMode=adjustResize", "Input and Sign In button remain scrollable/visible", "Medium", "Medium", "Manual", ""),
            ("Network unavailable on Sign In shows Toast", "Enable Airplane Mode and tap Sign In", "Offline", "Shows network error Toast; button re-enables", "High", "High", "Manual", ""),
            ("Whitespace trimmed from email before login", "Enter ' user@test.com ' with spaces", "Padded email", "Trimmed email authenticates successfully", "Medium", "Low", "Automatable", ""),
        ]),
        ("Sign Up (SignUpActivity)", "Functional", "User on SignUpActivity", "SignUpActivity + POST /api/user/register", "Automatable", [
            ("Valid registration creates user and returns to Login", "Fill email, password, full name, age=22, tap Sign Up", "Unique email", "Shows success Toast and routes to MainActivity", "Critical", "Critical", "Automatable", ""),
            ("Empty full name triggers validation error", "Leave Full Name empty and submit", "name=''", "Shows required name error", "High", "Medium", "Automatable", ""),
            ("Invalid email format blocked on Sign Up", "Enter 'abc.com' in email field", "Invalid email", "Inline error shown; request blocked", "High", "Medium", "Automatable", ""),
            ("Zero or negative age blocked on Sign Up", "Enter age '0' then '-3' and submit", "age=0,-3", "Shows invalid age error", "High", "Medium", "Automatable", ""),
            ("Non-numeric age rejected by keyboard/input", "Attempt entering 'abc' in age field", "inputType=number", "Field rejects non-digit characters", "Medium", "Low", "Automatable", ""),
            ("Duplicate email shows 409 error Toast", "Submit email already registered in MongoDB", "Existing email", "Displays 'User already exists' Toast", "High", "High", "Automatable", ""),
            ("Password visibility toggle works on Sign Up", "Tap eye icon on password input", "Non-empty text", "Toggles mask state accurately", "Medium", "Low", "Automatable", ""),
            ("Empty password rejected on Sign Up", "Leave password blank and submit", "password=''", "Displays empty password validation error", "High", "Medium", "Automatable", ""),
            ("Special characters in name accepted safely", "Enter \"O'Connor-Raj Jr.\"", "Punctuated name", "Registration succeeds and renders name correctly", "Low", "Low", "Automatable", ""),
            ("Back arrow returns to MainActivity", "Tap Back on SignUpActivity", "From login", "Returns to MainActivity without creating user", "Medium", "Low", "Automatable", ""),
            ("API 500 failure keeps user inputs intact", "Simulate 500 response on register", "Server error", "Shows error Toast; entered fields are preserved", "Medium", "Medium", "Automatable", ""),
            ("Already have account link returns to Login", "Tap 'Sign in' link at bottom", "On SignUpActivity", "Navigates back to MainActivity", "Medium", "Low", "Automatable", ""),
            ("Age boundary 13 and 100 accepted", "Submit valid user with age 13 and 100", "Boundary ages", "Both boundary ages handled cleanly by client", "Low", "Low", "Automatable", ""),
            ("Very long full name handled without crash", "Enter 120-character name", "Long string", "Submits or validates cleanly with no layout break", "Low", "Low", "Manual", ""),
            ("Button disables during registration request", "Tap Sign Up while network delayed 3s", "Slow network", "Prevents duplicate POST /api/user/register", "Medium", "Medium", "Automatable", ""),
        ]),
        ("Home Dashboard", "Functional", "Authenticated user", "HomeActivity + GET /api/user/userdashboard", "Automated", [
            ("Displays welcome greeting with user's name", "Land on HomeActivity after login", "User dashboard JSON", "Shows 'Welcome, <name>' accurately", "Critical", "High", "Automated", ""),
            ("Loads profile photo via Glide when present", "User has valid Cloudinary photo URL", "photo URL set", "Circular avatar renders photo smoothly", "Medium", "Low", "Automatable", ""),
            ("Shows default avatar icon when photo is null", "User has photo=null", "photo=null", "Displays fallback placeholder icon without crash", "Medium", "Low", "Automatable", ""),
            ("Tournaments card opens TournamentsActivity", "Tap Tournaments tile", "Home screen", "Navigates to TournamentsActivity", "Critical", "High", "Automated", ""),
            ("Matches card opens MatchesActivity", "Tap Matches tile", "Home screen", "Navigates to MatchesActivity", "Critical", "High", "Automated", ""),
            ("My Team card opens MyTeamActivity", "Tap My Team tile", "Home screen", "Navigates to MyTeamActivity", "High", "High", "Automated", ""),
            ("Fan Vote card opens FanVoteActivity", "Tap Fan Voting tile", "Home screen", "Navigates to FanVoteActivity", "High", "Medium", "Automated", ""),
            ("Gallery card opens GalleryActivity", "Tap Gallery tile", "Home screen", "Navigates to GalleryActivity", "High", "Medium", "Automated", ""),
            ("Subscribe card opens SubscriptionActivity", "Tap Subscribe tile", "Home screen", "Navigates to SubscriptionActivity", "Medium", "Low", "Automated", ""),
            ("Toolbar Profile icon opens ProfileActivity", "Tap profile menu item in home_toolbar_menu", "Home screen", "Navigates to ProfileActivity", "High", "Medium", "Automated", ""),
            ("Toolbar Logout clears SessionManager token", "Tap Logout menu icon", "Valid token saved", "Clears LocalSpikePrefs and routes to MainActivity", "Critical", "Critical", "Automated", ""),
            ("Dashboard handles 401 expired token safely", "Return 401 from /api/user/userdashboard", "Expired JWT", "Shows error feedback and avoids crash", "High", "High", "Automatable", ""),
            ("Returning from EditProfile refreshes greeting", "Edit name on EditProfileActivity and return", "Updated name", "Home greeting displays updated user name", "Medium", "Medium", "Automatable", ""),
            ("Grid layout stays balanced on small 4.7\" screen", "Open HomeActivity on 720x1280 emulator", "Compact viewport", "All 6 cards visible via scroll without clipping", "Medium", "Low", "Manual", ""),
            ("PlayerStatsActivity reachable if launched", "Launch PlayerStatsActivity from navigation/intent", "Valid session", "Screen opens cleanly and renders player stats", "Medium", "Medium", "Manual", "Android-only feature"),
        ]),
        ("Tournaments List", "Functional", "Authenticated user", "TournamentsActivity + GET /api/owner/tournamentlist", "Automatable", [
            ("Displays all tournaments with Free/Paid badges", "Open TournamentsActivity", "2+ tournaments", "Cards show name, type, prize, date, location, count", "Critical", "High", "Automatable", ""),
            ("Shows formatted date MM/DD/YYYY from ISO string", "Seed tournament with ISO date", "2025-12-20T00:00:00.000Z", "Displays formatted date cleanly", "Medium", "Low", "Automatable", ""),
            ("Shows accurate registered team count per tournament", "Seed registrations for tour1", "1 registration", "Displays '1 teams registered'", "High", "Medium", "Automatable", ""),
            ("Empty tournament list displays empty state", "Return tournamentData: []", "Empty list", "Displays empty message without blank crash", "Medium", "Medium", "Automatable", ""),
            ("Free tournament registration opens payment dialog", "Tap Register Team on Free tournament", "Free tournament", "Opens dialog_payment with ₹0 fee", "High", "High", "Automatable", ""),
            ("Paid tournament dialog renders QR code image", "Tap Register Team on Paid tournament", "qrCode URL set", "Glide renders QR code and Download button", "High", "High", "Automatable", ""),
            ("Empty team name blocked in registration dialog", "Submit dialog with blank team name", "teamName=''", "Shows Toast requesting team name", "High", "Medium", "Automatable", ""),
            ("Paid tournament requires payment screenshot", "Enter team name without uploading screenshot", "type='Paid'", "Shows error requiring screenshot upload", "Critical", "High", "Automatable", ""),
            ("Valid registration calls /api/reg/tournament/register", "Enter team name, attach image, confirm", "Multipart request", "Calls API and updates card to 'Registered'", "Critical", "Critical", "Automatable", ""),
            ("Duplicate registration surfaces 409 Toast", "Register same team name for same tournament", "HTTP 409", "Displays already registered error Toast", "High", "Medium", "Automatable", ""),
            ("Already-registered card displays green badge", "User already registered in tour1", "Matching user ID", "Shows 'Registered' state instead of button", "High", "Medium", "Automatable", ""),
            ("Clicking registered card displays user team name", "Tap card marked Registered", "Registered user", "Toast displays correct user's team name (see FUNC-FIND-03)", "Medium", "Medium", "Manual", "Known defect check"),
            ("Details button opens PublicTournamentDetailsActivity", "Tap Details button on card", "Tournament parcel/extra", "Navigates with full tournament details", "High", "Medium", "Automatable", ""),
            ("QR Download saves image or invokes download", "Tap Download QR Code in dialog_payment", "Storage/MediaStore", "Downloads QR image without permission crash", "Medium", "Medium", "Manual", ""),
            ("Dialog Cancel clears selected screenshot and text", "Fill fields, tap Cancel, reopen dialog", "Reopen check", "Form fields reset to blank state", "Medium", "Low", "Automatable", ""),
        ]),
        ("Tournament Details (Public)", "Functional", "Navigated from TournamentsActivity", "PublicTournamentDetailsActivity", "Automatable", [
            ("Displays tournament title and type badge", "Open Details from tournament card", "Paid tournament", "Shows exact title and Paid badge", "High", "Medium", "Automatable", ""),
            ("Displays date, time, location, and count", "Inspect detail rows", "Seeded metadata", "All 4 metadata fields match list card", "High", "Medium", "Automatable", ""),
            ("Renders Win Possibility RecyclerView list", "Inspect WinPossibilityAdapter section", "5 generated teams", "Shows team names and percentage progress bars", "Medium", "Low", "Automatable", ""),
            ("Progress bars sorted descending by percentage", "Inspect bar order", "Random 0–100%", "Top team has highest displayed win percentage", "Low", "Low", "Automatable", ""),
            ("Handles missing Intent extras gracefully", "Launch activity with null tournament extra", "No extras", "Shows fallback message without NullPointerException", "High", "High", "Automatable", ""),
            ("Scrolls smoothly on short viewports", "Open on 4.7\" screen and scroll", "Small screen", "All cards and bars reachable via scroll", "Medium", "Low", "Manual", ""),
            ("Back arrow returns to TournamentsActivity", "Tap toolbar back arrow", "Opened from list", "Returns to list preserving scroll position", "Medium", "Low", "Automatable", ""),
            ("Long tournament name wraps without overlap", "Use 80-character tournament title", "Long string", "Title wraps cleanly beside badge", "Low", "Low", "Manual", ""),
            ("Zero registered teams displays '0 teams registered'", "Open Free tournament with 0 regs", "count=0", "Correctly renders 0 count", "Low", "Low", "Automatable", ""),
            ("Win percentage values remain within 0%–100%", "Inspect all WinPossibility items", "Adapter items", "No negative or >100% progress values", "Low", "Low", "Automatable", ""),
            ("Orientation change preserves displayed details", "Rotate phone landscape and back", "Details open", "No crash or empty screen after rotation", "Medium", "Medium", "Automatable", ""),
            ("System font scaling 1.3x keeps percentages readable", "Set large font scale", "Accessibility setting", "No clipped percentage labels", "Low", "Low", "Manual", ""),
            ("Dark mode renders cards and progress track clearly", "Switch device theme to Night", "Dark mode", "Sufficient contrast on track and text", "Low", "Low", "Manual", ""),
            ("TalkBack announces tournament metadata sequentially", "Swipe with TalkBack", "Accessibility", "Reads title, date, location, and win bars", "Low", "Low", "Manual", ""),
            ("Memory stays stable after repeated open/close", "Open and close details 10 times", "Leak check", "No OutOfMemoryError or lag", "Low", "Medium", "Manual", ""),
        ]),
        ("Matches (User)", "Functional", "Authenticated user", "MatchesActivity + GET /api/owner/matches", "Automatable", [
            ("Fetches and renders all matches on open", "Open MatchesActivity", "Upcoming + Completed", "All matches appear in RecyclerView", "Critical", "High", "Automatable", ""),
            ("Upcoming match shows Winning Possibility text", "Inspect Upcoming match card", "predict field set", "Displays predicted winner and Upcoming status", "High", "Medium", "Automatable", ""),
            ("Upcoming match hides final score", "Inspect Upcoming match card", "status=Upcoming", "Score line is hidden until completed", "Medium", "Low", "Automatable", ""),
            ("Completed match displays final score", "Inspect Completed match card", "3 vs 1", "Shows '3 - 1' prominently", "Critical", "High", "Automatable", ""),
            ("Completed match displays Winner team name", "Inspect Completed match where A > B", "3 vs 1", "Displays 'Winner: <teamA>' in green", "High", "Medium", "Automatable", ""),
            ("Completed match with equal score shows Draw", "Inspect Completed match 2 vs 2", "2 vs 2", "Displays 'Winner: Draw'", "High", "Medium", "Automatable", ""),
            ("Completed match hides prediction text", "Inspect Completed match with predict set", "status=Completed", "Prediction label is not shown", "Medium", "Low", "Automatable", ""),
            ("Empty match list displays empty state", "Return data: []", "No matches", "Displays 'No matches found' without crash", "Medium", "Medium", "Automatable", ""),
            ("Filter tab Upcoming shows only upcoming matches", "Select Upcoming filter", "Mixed statuses", "Only Upcoming items visible", "High", "Medium", "Automatable", ""),
            ("Filter tab Completed shows only completed matches", "Select Completed filter", "Mixed statuses", "Only Completed items visible", "High", "Medium", "Automatable", ""),
            ("All filter restores full match list", "Switch back to All", "Mixed statuses", "Both Upcoming and Completed items return", "Medium", "Low", "Automatable", ""),
            ("Long team names wrap cleanly inside VS layout", "Team name 40 chars", "Long team names", "Team A/B do not overlap central VS label", "Low", "Low", "Manual", ""),
            ("Tournament name header renders above each match", "Inspect match card header", "tournamentName set", "Exact tournament name displayed", "Medium", "Low", "Automatable", ""),
            ("API error displays failure Toast gracefully", "Simulate HTTP 500 on /api/owner/matches", "Server error", "Toast shown; app stays responsive", "High", "High", "Automatable", ""),
            ("RecyclerView scrolls smoothly with 50+ matches", "Load 50 seeded matches and fling", "50 items", "Smooth scrolling without frame drops/crash", "Medium", "Medium", "Manual", ""),
        ]),
        ("My Team & Create Team", "Functional", "Authenticated user", "MyTeamActivity, CreateTeamActivity + /api/team/*", "Automatable", [
            ("User with no team sees Available Teams list", "Open MyTeamActivity as unassigned user", "teamInformation=null", "Renders AvailableTeamAdapter list and Create button", "Critical", "High", "Automatable", ""),
            ("User in team sees My Team roster and count", "Open MyTeamActivity as team member", "2/6 members", "Shows team name, members list, '2/6', active banner", "Critical", "High", "Automatable", ""),
            ("Join button opens confirmation AlertDialog", "Tap Join on available team", "Members < 6", "Displays 'Join <teamName>?' dialog", "High", "Medium", "Automatable", ""),
            ("Confirming Join calls POST /api/team/join/:id", "Tap confirm in Join dialog", "Valid teamId", "Shows success Toast and switches to My Team view", "Critical", "Critical", "Automatable", ""),
            ("Canceling Join leaves user unassigned", "Tap Cancel in Join dialog", "Available teams", "No API call made; user stays unassigned", "Medium", "Low", "Automatable", ""),
            ("Full team (6/6) disables Join and shows label", "Load team with 6 members", "members.length=6", "Shows 'Team Full' instead of Join button", "High", "High", "Automatable", ""),
            ("Leave Team dialog confirms member exit", "Tap Leave Team -> confirm as non-captain", "Non-captain member", "Calls POST /api/team/leave/:id and reloads list", "Critical", "High", "Automatable", ""),
            ("Captain blocked from leaving own team", "Tap Leave Team -> confirm as captain", "captain===userId", "Displays 'Captain cannot leave the team' error", "High", "High", "Automatable", ""),
            ("Create Team button opens CreateTeamActivity", "Tap Create Team button", "Unassigned user", "Navigates to CreateTeamActivity", "High", "Medium", "Automatable", ""),
            ("Create Team validates empty team name", "Submit blank team name", "Teamname=''", "Shows inline error; blocks API call", "High", "Medium", "Automatable", ""),
            ("Create Team sends exact Teamname JSON field", "Enter 'Arcot Thunder' and submit", "Teamname key", "Calls POST /api/team/create and navigates back", "Critical", "Critical", "Automatable", ""),
            ("Duplicate team name shows error Toast", "Submit existing team name", "Unique index error", "Shows failure feedback without crash", "High", "Medium", "Automatable", ""),
            ("Create Team displays logged-in captain name", "Open CreateTeamActivity", "Dashboard loaded", "Shows 'Captain: <user.name>'", "Medium", "Low", "Automatable", ""),
            ("Create Team displays max player cap as 6", "Inspect max players text", "Rule check", "Shows 'Maximum Players: 6'", "Medium", "Low", "Automatable", ""),
            ("Empty available teams list prompts user to create", "Return teamData: []", "No teams", "Shows friendly empty message and Create Team CTA", "Medium", "Low", "Automatable", ""),
        ]),
        ("Fan Voting", "Functional", "Authenticated user", "FanVoteActivity + POST /api/voted/vote", "Automatable", [
            ("Displays Team of the Month header and list", "Open FanVoteActivity", "Seeded teams", "Renders ranked team cards with vote button", "High", "Medium", "Automatable", ""),
            ("Casting vote calls POST /api/voted/vote", "Tap Vote for a team with valid JWT", "Valid teamName", "Shows 'Vote recorded successfully' Toast", "Critical", "High", "Automatable", ""),
            ("Vote updates counts and percentages immediately", "Inspect card after voting", "API result.teams", "Shows updated vote count and percentage bar", "High", "High", "Automatable", ""),
            ("Buttons disable after voting to prevent double click", "Inspect vote buttons post-vote", "hasVoted=true", "All buttons show disabled 'Voted' state", "High", "Medium", "Automatable", ""),
            ("hasVoted flag persists in SessionManager on relaunch", "Close and reopen FanVoteActivity", "SharedPreferences", "Buttons remain disabled across app restart", "High", "Medium", "Automatable", ""),
            ("Already-voted user sees Toast if re-triggered", "Attempt vote when hasVoted=true", "Local guard", "Shows 'You have already voted!'", "Medium", "Low", "Automatable", ""),
            ("Unauthenticated vote attempt prompts login", "Clear token and trigger vote", "token=null", "Shows login-required error Toast", "High", "High", "Automatable", ""),
            ("Progress bar width capped at 100%", "Return percentage='100.00'", "100%", "Bar fills cleanly with no layout overflow", "Low", "Low", "Automatable", ""),
            ("Rank badges number sequentially (#1, #2, #3)", "Inspect ranked badges", "3 teams", "Displays 1, 2, 3 in circular badges", "Low", "Low", "Automatable", ""),
            ("Initial load vote count matches backend (defect check)", "Open before voting when DB has 14 votes", "Existing DB votes", "Verify whether counts load or reset to 0 (FUNC-FIND-05)", "Medium", "Medium", "Manual", "Known defect check"),
            ("Backend upsert replaces vote when called via API", "Verify server upsertVote consistency vs UI lock", "API vs UI", "Document discrepancy between server upsert and client lock", "Medium", "Medium", "Manual", ""),
            ("Handles empty teams list safely", "Return teamData: []", "No teams", "Displays no crash and empty state", "Medium", "Low", "Automatable", ""),
            ("Logout clears hasVoted flag for next user", "Log out and log in as second user", "SessionManager.clear", "Second user can vote freshly", "High", "High", "Automatable", ""),
            ("Network error during vote leaves hasVoted false", "Simulate 500 on /api/voted/vote", "Server error", "Shows error Toast and keeps Vote button enabled", "High", "High", "Automatable", ""),
            ("Long team name wraps inside vote card", "Use 35-char team name", "Long string", "Name does not overlap vote count/star", "Low", "Low", "Manual", ""),
        ]),
        ("Gallery & Media Upload", "Functional", "Authenticated user", "GalleryActivity + /api/gallery/*", "Manual", [
            ("Displays existing gallery photos in grid", "Open GalleryActivity", "3+ image URLs", "Glide renders thumbnails in GridLayoutManager", "High", "Medium", "Automatable", ""),
            ("Empty gallery displays friendly empty message", "Return result: []", "No photos", "Shows empty prompt instead of blank screen", "Medium", "Low", "Automatable", ""),
            ("Toolbar upload button opens Android photo picker", "Tap Upload icon in gallery_toolbar_menu", "API 34", "Launches Photo Picker / ACTION_GET_CONTENT", "High", "High", "Manual", ""),
            ("Android 13+ uses READ_MEDIA_IMAGES permission", "Test upload on API 33/34 device", "READ_MEDIA_IMAGES", "Grants media access without legacy storage error", "High", "High", "Manual", ""),
            ("Android 12- uses READ_EXTERNAL_STORAGE permission", "Test upload on API 28–32 device", "READ_EXTERNAL_STORAGE", "Handles runtime permission dialog properly", "High", "High", "Manual", ""),
            ("Denied storage permission shows rationale gracefully", "Tap Deny on permission dialog", "Denied permission", "App does not crash; informs user cleanly", "High", "Medium", "Manual", ""),
            ("Valid PNG/JPEG uploads via multipart 'image'", "Select 1 MB JPEG image", "Multipart upload", "Calls POST /api/gallery/upload and refreshes grid", "Critical", "High", "Automatable", ""),
            ("Canceling photo picker keeps gallery unchanged", "Open picker and press Back", "No file selected", "No upload triggered; grid stays intact", "Medium", "Low", "Manual", ""),
            ("Tapping thumbnail opens full-screen preview", "Tap first image tile", "Loaded image", "Shows enlarged preview modal/view", "Medium", "Low", "Automatable", ""),
            ("Broken image URL shows fallback placeholder", "Return invalid URL in result array", "404 image URL", "Glide handles error without crash", "Medium", "Low", "Automatable", ""),
            ("Large 15 MB photo handled cleanly", "Select high-res camera photo", "15 MB JPEG", "Compresses or shows size error without OOM", "Medium", "High", "Manual", ""),
            ("Non-image file rejected or error Toast shown", "Attempt picking PDF or TXT file", "MIME validation", "Backend/client rejects unsupported type cleanly", "High", "Medium", "Manual", ""),
            ("Unauthenticated upload attempt shows error", "Clear token and try upload", "No JWT", "Shows 401/login-required feedback", "High", "High", "Automatable", ""),
            ("Fast scrolling through 100 thumbnails stays smooth", "Load 100 gallery URLs and scroll", "Memory/cache", "Glide caches efficiently without OOM", "Medium", "Medium", "Manual", ""),
            ("Offline upload failure restores button state", "Enable Airplane Mode and upload", "Offline", "Shows error Toast and re-enables upload icon", "High", "Medium", "Manual", ""),
        ]),
        ("Profile & Edit Profile", "Functional", "Authenticated user", "ProfileActivity, EditProfileActivity", "Automatable", [
            ("Displays Name, Email, Age, Role, Team", "Open ProfileActivity", "User JSON", "All 5 fields match dashboard API response", "Critical", "High", "Automatable", ""),
            ("Displays 'No Team' and 0 members when unassigned", "Open as user without team", "teamInformation=null", "Team Name shows 'No Team', Total Members shows 0", "High", "Medium", "Automatable", ""),
            ("Profile photo camera button opens image picker", "Tap camera icon on avatar", "Media permission", "Opens photo chooser cleanly", "High", "Medium", "Manual", ""),
            ("Uploading profile photo sends multipart 'profile'", "Select valid PNG image", "POST /api/user/profile", "Updates avatar and shows success Toast", "High", "High", "Automatable", ""),
            ("Updated profile photo persists after restart", "Force-stop and reopen ProfileActivity", "Saved Cloudinary URL", "Glide loads updated photo from server", "High", "Medium", "Automatable", ""),
            ("Edit button opens EditProfileActivity pre-filled", "Tap Edit on ProfileActivity", "Current name & age", "Name and age inputs pre-populated", "High", "Medium", "Automatable", ""),
            ("Empty name or age blocked on Save Changes", "Clear Name field and tap Save", "Empty string", "Shows validation error Toast", "High", "Medium", "Automatable", ""),
            ("Zero or negative age blocked on EditProfile", "Enter age=0 and tap Save", "Invalid age", "Shows valid age required error", "High", "Medium", "Automatable", ""),
            ("Valid edit sends PUT /api/user/edit", "Change name and age=25, tap Save", "JSON body", "Returns to ProfileActivity showing updated data", "Critical", "High", "Automatable", ""),
            ("Email field cannot be edited on EditProfileActivity", "Inspect EditProfileActivity fields", "Read-only email", "Only Name and Age are editable", "Medium", "Low", "Automatable", ""),
            ("Logout button clears session and navigates to Login", "Tap Logout on ProfileActivity", "Active session", "Clears LocalSpikePrefs and opens MainActivity", "Critical", "Critical", "Automatable", ""),
            ("API 500 on profile update keeps form open", "Simulate HTTP 500 on PUT /api/user/edit", "Server error", "Shows error Toast and keeps user input", "Medium", "Medium", "Automatable", ""),
            ("Long email address truncates/ellipsizes gracefully", "Use 50-char email", "Long string", "Does not overflow card boundary", "Low", "Low", "Manual", ""),
            ("Profile photo displays circular crop cleanly", "Use non-square 16:9 image", "Landscape JPEG", "Avatar crops cleanly without stretching", "Low", "Low", "Manual", ""),
            ("Back arrow from EditProfile discards unsaved edits", "Modify name, press Back without saving", "Unsaved state", "Profile retains original saved name", "Medium", "Low", "Automatable", ""),
        ]),
        ("Subscription", "Functional", "Authenticated user", "SubscriptionActivity", "Automatable", [
            ("Displays LocalSpike Premium heading and badge", "Open SubscriptionActivity", "Active user", "Shows heading and gold PREMIUM label", "Medium", "Low", "Automatable", ""),
            ("Lists Ad-Free Experience feature card", "Inspect feature cards", "UI copy", "Card visible with green check icon", "Low", "Low", "Automatable", ""),
            ("Lists Exclusive Tools feature card", "Inspect feature cards", "UI copy", "Card visible with icon and checkmark", "Low", "Low", "Automatable", ""),
            ("Displays ₹100 / Month pricing card", "Inspect pricing card", "Price copy", "Shows '₹100', '/ Month', 'Cancel anytime'", "Medium", "Low", "Automatable", ""),
            ("Start Premium button triggers initiation Toast", "Tap Start Premium CTA", "Click event", "Shows 'Subscription process initiated' Toast", "Medium", "Low", "Automatable", ""),
            ("Terms & Privacy Policy footer text visible", "Scroll to bottom", "Footer copy", "Legal notice readable against dark background", "Low", "Low", "Automatable", ""),
            ("Back button returns to HomeActivity", "Tap back arrow", "Opened from Home", "Navigates back to HomeActivity", "Medium", "Low", "Automatable", ""),
            ("Dark theme styling renders without white flash", "Open activity from light HomeActivity", "premium-bg", "Dark surface renders consistently", "Low", "Low", "Manual", ""),
            ("Works offline without throwing network exception", "Enable Airplane Mode and open screen", "No API dependency", "Renders full screen cleanly offline", "Low", "Low", "Manual", ""),
            ("Scrolls cleanly on compact 4.7\" viewport", "Open on small emulator", "Small screen", "CTA button reachable without clipping", "Medium", "Low", "Manual", ""),
            ("Rapid double-tap on Start Premium safe", "Tap CTA twice quickly", "UI debounce", "Does not crash or open duplicate dialogs", "Low", "Low", "Automatable", ""),
            ("Rotation preserves layout and text", "Rotate portrait to landscape", "Active screen", "Pricing and CTA remain usable", "Low", "Low", "Manual", ""),
            ("Large font size keeps ₹100 readable", "Set font scale 1.3x", "Accessibility", "Price text fits inside purple card", "Low", "Low", "Manual", ""),
            ("TalkBack reads plan price and CTA clearly", "Swipe with TalkBack", "Accessibility", "Announces '₹100 / Month' and 'Start Premium'", "Low", "Low", "Manual", ""),
            ("Status bar icons readable on dark header", "Inspect system status bar", "Light icons", "Status bar icons contrast clearly", "Low", "Low", "Manual", ""),
        ]),
        ("Player Stats (Mobile-Only)", "Functional", "Authenticated user", "PlayerStatsActivity, PlayerStatsRepository", "Manual", [
            ("Displays player statistics list cleanly", "Open PlayerStatsActivity", "Sample stats", "Cards render player names and match metrics", "Medium", "Low", "Automatable", "Android-only"),
            ("Handles empty stats list without crash", "Load empty stats dataset", "Empty list", "Displays empty message or clean screen", "Medium", "Low", "Automatable", ""),
            ("Verifies numeric stat values non-negative", "Inspect displayed counts", "PlayerStats model", "Kills/points/matches >= 0", "Low", "Low", "Automatable", ""),
            ("Scrolls smoothly with 30+ player records", "Scroll RecyclerView fast", "30 records", "No jank or recycling artifact", "Low", "Low", "Manual", ""),
            ("Back arrow returns cleanly to caller", "Tap toolbar Back", "Activity stack", "Returns without duplicate activity", "Medium", "Low", "Automatable", ""),
            ("Orientation change preserves displayed stats", "Rotate device", "Stats open", "Stats remain displayed cleanly", "Low", "Low", "Manual", ""),
            ("Long player name wraps gracefully", "Use 35-char player name", "Long string", "Does not collide with metric values", "Low", "Low", "Manual", ""),
            ("Dark mode styling keeps stats legible", "Enable Dark Mode", "Night theme", "All text readable", "Low", "Low", "Manual", ""),
            ("TalkBack announces player name and stats", "Swipe items", "Accessibility", "Meaningful announcements", "Low", "Low", "Manual", ""),
            ("Offline opening renders local repository data", "Enable Airplane Mode", "Local repo", "No crash offline", "Low", "Low", "Manual", ""),
            ("Duplicate tap doesn't stack activities", "Trigger launch twice rapidly", "Intent", "Single activity instance opened", "Low", "Low", "Manual", ""),
            ("Font scaling 1.3x preserves table columns", "Large font", "Accessibility", "No clipping", "Low", "Low", "Manual", ""),
            ("API 24 compatibility check", "Launch on API 24", "minSdk 24", "Renders cleanly", "Low", "Low", "Manual", ""),
            ("Memory check after 10 open/close cycles", "Profile RAM", "Leak check", "No retained Activity leak", "Low", "Low", "Manual", ""),
            ("Stat sorting consistency check", "Inspect ordering of players", "Ranked list", "Consistent ordering on reload", "Low", "Low", "Manual", ""),
        ]),
        ("Admin Panel & Counts", "Functional", "Authenticated admin", "AdminPanelActivity + /api/owner/userCount", "Automatable", [
            ("Displays 4 colored stat cards accurately", "Open AdminPanelActivity", "Counts JSON", "Shows Users, Teams, Tournaments, Registered counts", "Critical", "High", "Automatable", ""),
            ("Users card opens AllUsersActivity", "Tap Total Users card", "Admin panel", "Navigates to AllUsersActivity", "High", "Medium", "Automatable", ""),
            ("Teams card opens AllTeamsActivity", "Tap Total Teams card", "Admin panel", "Navigates to AllTeamsActivity", "High", "Medium", "Automatable", ""),
            ("Tournaments card opens AllTournamentsActivity", "Tap Tournaments card", "Admin panel", "Navigates to AllTournamentsActivity", "High", "Medium", "Automatable", ""),
            ("Registered Teams card opens RegisteredTeamsActivity", "Tap Registered Teams card", "Admin panel", "Navigates to RegisteredTeamsActivity", "High", "Medium", "Automatable", ""),
            ("Create Tournament button opens dialog_create_tournament", "Tap Create Tournament", "Admin panel", "Dialog displays form fields", "Critical", "High", "Automatable", ""),
            ("Missing required tournament fields show Toast", "Submit empty dialog", "Blank fields", "Displays 'Please fill all required fields'", "High", "Medium", "Automatable", ""),
            ("Free tournament hides fee and QR inputs", "Select Type = Free", "type=Free", "Fee/QR controls stay hidden or optional", "High", "Medium", "Automatable", ""),
            ("Paid tournament requires entry fee and QR image", "Select Type = Paid and submit blank", "type=Paid", "Prompts for fee and QR code image", "High", "High", "Automatable", ""),
            ("Valid tournament creation calls POST /api/tournament/create", "Fill valid fields + QR image, submit", "Multipart 'rq'", "Tournament added and count increments", "Critical", "Critical", "Automatable", ""),
            ("Delete tournament calls DELETE /api/tournament/delete", "Tap Delete on tournament card", "Existing name", "Removes card and decrements tournament count", "High", "High", "Automatable", ""),
            ("Match Management button opens AdminMatchManagementActivity", "Tap Match Management", "Admin panel", "Navigates to match manager", "High", "High", "Automatable", ""),
            ("Logout clears admin session and opens Login", "Tap Logout", "Admin session", "Returns to MainActivity", "Critical", "High", "Automatable", ""),
            ("Counts refresh after creating/deleting tournament", "Create then delete tournament", "Live reload", "Stat count reflects updated DB total", "High", "Medium", "Automatable", ""),
            ("Vellore location spinner lists all 8 grounds", "Open location dropdown", "Spinner items", "VIT, CMC, Gandhi, Nehru, etc. all selectable", "Low", "Low", "Automatable", ""),
        ]),
        ("Admin Match Management", "Functional", "Authenticated admin", "AdminMatchManagementActivity + /api/owner/match*", "Automatable", [
            ("Displays all scheduled matches with status pills", "Open AdminMatchManagementActivity", "Seeded matches", "Shows UPCOMING/COMPLETED badges and teams", "High", "High", "Automatable", ""),
            ("FAB opens dialog_fix_match", "Tap + floating action button", "Admin screen", "Dialog shows tournament, Team 1, Team 2, status", "High", "High", "Automatable", ""),
            ("Empty Fix Match submit shows validation Toast", "Submit without selections", "Blank fields", "Displays 'Please fill all fields'", "High", "Medium", "Automatable", ""),
            ("Scheduling match calls POST /api/owner/match", "Select tournament, Team A, Team B, Upcoming", "Valid JSON", "Adds match to list with random prediction", "Critical", "High", "Automatable", ""),
            ("Team dropdown merges registered and created teams", "Open Team 1 dropdown", "Both endpoints", "Shows unique team names across sources", "Medium", "Medium", "Automatable", ""),
            ("Update dialog pre-fills existing score and status", "Tap Update Score / Status on match", "Existing match", "Pre-populates status and current scores", "High", "Medium", "Automatable", ""),
            ("Updating to Completed displays score and winner", "Set Completed, scores 3 and 1, save", "PUT /api/owner/match/:id", "Shows '3 - 1' and 'Winner: <teamA>'", "Critical", "High", "Automatable", ""),
            ("Updating equal scores shows Winner: Draw", "Set Completed, scores 2 and 2, save", "2 vs 2", "Shows '2 - 2' and 'Winner: Draw'", "High", "Medium", "Automatable", ""),
            ("Non-numeric score input blocked/validated", "Attempt entering 'abc' in score", "inputType=number", "Invalid score error or rejected by input", "Medium", "Medium", "Automatable", ""),
            ("Selecting same team for Team A and Team B check", "Pick identical team in both dropdowns", "FUNC-FIND-06", "Document/validate self-match prevention gap", "Medium", "Medium", "Manual", "Known defect check"),
            ("Negative score check on update", "Enter -1 score", "FUNC-FIND-06", "Document/validate negative score prevention gap", "Medium", "Medium", "Manual", "Known defect check"),
            ("Empty matches list prompts tapping + FAB", "Return data: []", "No matches", "Displays helpful empty state message", "Low", "Low", "Automatable", ""),
            ("Updated match reflects on user MatchesActivity", "Open MatchesActivity after admin update", "Shared DB", "User sees updated score and Winner label", "High", "High", "Automatable", ""),
            ("Cancel on Fix/Update dialog makes no API call", "Open dialog and tap Cancel", "No change", "List remains unchanged", "Medium", "Low", "Automatable", ""),
            ("Back arrow returns to AdminPanelActivity", "Tap Back", "Admin flow", "Returns cleanly to AdminPanelActivity", "Medium", "Low", "Automatable", ""),
        ]),
        ("Admin Lists & Revenue", "Functional", "Authenticated admin", "AllUsers/AllTeams/AllTournaments/RegisteredTeams/Revenue", "Automatable", [
            ("AllUsersActivity lists name, email, and age", "Open AllUsersActivity", "userData JSON", "Displays user rows cleanly without password field", "High", "High", "Automatable", ""),
            ("AllUsersActivity handles empty list safely", "Return userData: []", "Empty", "Shows 'No users found'", "Low", "Low", "Automatable", ""),
            ("AllTeamsActivity resolves user IDs to member names", "Open AllTeamsActivity", "teamData + userData", "Shows readable member names under each team", "High", "Medium", "Automatable", ""),
            ("AllTeamsActivity member cap consistency check", "Inspect capacity label", "FUNC-FIND-04", "Note mismatch if '/11' shown vs schema max 6", "Medium", "Low", "Manual", "Known defect check"),
            ("AllTournamentsActivity displays count in header", "Open AllTournamentsActivity", "2 tournaments", "Header reads 'All Tournaments (2)'", "Medium", "Low", "Automatable", ""),
            ("Tapping tournament opens TournamentDetailsActivity", "Tap tournament card", "Admin list", "Shows Date, Time, Location, Type, Fee, Prize", "High", "Medium", "Automatable", ""),
            ("TournamentDetailsActivity handles missing extras", "Open with null extra", "No Intent data", "Shows fallback message without crash", "Medium", "Medium", "Automatable", ""),
            ("RegisteredTeamsActivity shows count and creator name", "Open RegisteredTeamsActivity", "registerData", "Displays tournament, team name, and 'Registered by'", "High", "Medium", "Automatable", ""),
            ("RegisteredTeamsActivity handles empty list", "Return registerData: []", "Empty", "Shows 'No teams registered yet'", "Low", "Low", "Automatable", ""),
            ("RevenueActivity opens cleanly from navigation", "Open RevenueActivity", "Admin session", "Placeholder summary renders without crash", "Low", "Low", "Automatable", "FUNC-FIND-08"),
            ("Back button on each list returns to AdminPanel", "Tap Back on all 4 list screens", "Admin stack", "Cleanly returns to AdminPanelActivity", "Medium", "Low", "Automatable", ""),
            ("API error on list fetch displays error Toast", "Simulate HTTP 500", "Server error", "Toast shown; app stays responsive", "High", "Medium", "Automatable", ""),
            ("Scrolls smoothly with 100+ users/teams", "Mock 100 records", "Large list", "RecyclerView scrolls smoothly", "Medium", "Medium", "Manual", ""),
            ("Long email in AllUsersActivity ellipsizes cleanly", "50-char email", "Long string", "Age column stays aligned", "Low", "Low", "Manual", ""),
            ("Paid tournament fee displays with ₹ symbol", "Open Paid tournament details", "fee=500", "Displays '₹500'", "Low", "Low", "Automatable", ""),
        ]),
        ("Networking & Retrofit", "Integration", "Debug APK + mock/local server", "RetrofitClient + ApiService", "Automatable", [
            ("Base URL targets host machine 10.0.2.2:3000 on emulator", "Run emulator against local backend", "RetrofitClient", "All /api/* calls reach local Express server", "Critical", "High", "Automatable", ""),
            ("Bearer token header attached on protected calls", "Inspect OkHttp request for userdashboard", "Valid JWT", "Authorization: Bearer <token> sent accurately", "Critical", "Critical", "Automatable", ""),
            ("Multipart upload sends correct field name 'profile'", "Upload profile photo", "ApiService", "Field name matches multer upload.single('profile')", "High", "High", "Automatable", ""),
            ("Multipart upload sends correct field name 'image'", "Upload gallery image", "ApiService", "Field name matches multer upload.single('image')", "High", "High", "Automatable", ""),
            ("Multipart upload sends correct field name 'rq'", "Create Paid tournament", "ApiService", "Field name matches multer upload.single('rq')", "High", "High", "Automatable", ""),
            ("Multipart upload sends 'paymentScreenshot'", "Register Paid tournament", "ApiService", "Field name matches multer Upload.single", "High", "High", "Automatable", ""),
            ("Handles HTTP 400 validation error body parsing", "Return 400 { message: 'Missing fields' }", "Error JSON", "Extracts readable message for Toast", "High", "Medium", "Automatable", ""),
            ("Handles HTTP 401 unauthorized gracefully", "Return 401 { message: 'Unauthorized' }", "Expired token", "No crash; displays error feedback", "High", "High", "Automatable", ""),
            ("Handles HTTP 409 conflict cleanly", "Return 409 duplicate registration", "Conflict JSON", "Displays conflict message", "High", "Medium", "Automatable", ""),
            ("Handles malformed non-JSON response safely", "Return HTML 502 error page", "Proxy error", "Gson/error handler avoids unhandled crash", "High", "High", "Automatable", ""),
            ("Handles slow 3G latency smoothly", "Throttle emulator network to 3G", "High latency", "Loading states stay responsive", "Medium", "Medium", "Manual", ""),
            ("Connection refused when backend stopped", "Stop backend server and call API", "ECONNREFUSED", "Displays connection failure Toast without crash", "High", "High", "Automatable", ""),
            ("Wi-Fi to cellular handoff keeps app stable", "Toggle Wi-Fi off mid-request", "Network switch", "Handles dropped socket gracefully", "Medium", "Medium", "Manual", ""),
            ("DNS failure handled gracefully", "Point test build to invalid hostname", "UnknownHostException", "Shows error Toast instead of crash", "Medium", "Medium", "Automatable", ""),
            ("Gson ignores unknown extra fields from backend", "Add extra JSON property in mock response", "Schema evolution", "Deserializes known fields without error", "Medium", "Low", "Automatable", ""),
        ]),
        ("Lifecycle & Offline", "Reliability", "Android emulator/device", "All activities + BaseActivity", "Manual", [
            ("Home button backgrounding preserves active screen", "Background app 30s and resume", "Mid-session", "Same activity and data restored", "High", "Medium", "Automatable", ""),
            ("Incoming phone call interruption recovery", "Simulate call on emulator while editing profile", "Call interrupt", "Unsaved edits remain after call ends", "Medium", "Medium", "Manual", ""),
            ("Screen lock and unlock preserves state", "Lock device 1 min and unlock", "Active screen", "No logout or crash", "Medium", "Low", "Manual", ""),
            ("Low-memory kill restores session safely", "Enable Don't Keep Activities and navigate", "Dev options", "Recovers cleanly with token from prefs", "High", "High", "Manual", ""),
            ("Airplane mode blocks mutations with clear message", "Enable Airplane Mode and tap Create Team", "Offline", "Shows offline Toast; no ghost item created", "High", "High", "Manual", ""),
            ("Reconnecting restores live API fetches", "Disable Airplane Mode and reopen Tournaments", "Back online", "Fetches fresh tournament list from server", "High", "Medium", "Manual", ""),
            ("Battery saver mode does not break navigation", "Enable Battery Saver", "Power constraint", "All flows complete cleanly", "Low", "Low", "Manual", ""),
            ("App stays stable after 100 rapid rotations", "Automate orientation toggles", "Stability", "No crash or ANR", "Low", "Medium", "Automatable", ""),
            ("Device clock skew doesn't crash date formatter", "Change emulator date forward 1 year", "Clock skew", "Dates still render cleanly", "Low", "Low", "Manual", ""),
            ("Locale switch (en-US -> en-IN) keeps layouts intact", "Change device locale", "i18n", "Strings and ₹ symbols display cleanly", "Low", "Low", "Manual", ""),
            ("Split-screen resize preserves RecyclerViews", "Drag split-screen divider", "Multi-window", "Lists reflow without crash", "Low", "Low", "Manual", ""),
            ("Picture/camera intent return after process death", "Kill process while picker open", "Picker callback", "Handles null callback cleanly", "Medium", "High", "Manual", ""),
            ("Swipe-to-exit gesture navigation compatibility", "Test gesture nav on Android 14", "Gesture nav", "Back gestures don't conflict with horizontal UI", "Medium", "Low", "Manual", ""),
            ("Task switcher screenshot hides nothing broken", "Open Recents overview", "Task snapshot", "Renders clean preview", "Low", "Low", "Manual", ""),
            ("Clean exit from MainActivity via system Back", "Press Back twice/once on Login", "Root activity", "Exits app cleanly to launcher", "Medium", "Low", "Automatable", ""),
        ]),
        ("Device Compatibility", "Compatibility", "Multi-API / multi-size matrix", "Full Android APK", "Manual", [
            ("Pixel 8 (API 34, 1080x2400) layout verification", "Run core user journey", "API 34", "Zero overlap, crisp icons, proper spacing", "High", "Medium", "Manual", ""),
            ("Small phone (API 29, 720x1280) layout check", "Open Login, Home, Tournaments", "Small screen", "Buttons remain tappable without truncation", "High", "Medium", "Manual", ""),
            ("Android 7.0 (API 24, minSdk) launch & login", "Run smoke flow on API 24", "minSdk 24", "Zero crashes or missing API errors", "High", "High", "Manual", ""),
            ("Android 12 (API 31) splash and permission behavior", "Test cold start and gallery picker", "API 31", "No double splash icon artifact", "Medium", "Low", "Manual", ""),
            ("Android 13 (API 33) READ_MEDIA_IMAGES behavior", "Test gallery upload permission", "API 33", "New granular media permission requested", "High", "High", "Manual", ""),
            ("Android 15/16 (API 35/36) edge-to-edge inset check", "Inspect toolbars and bottom padding", "targetSdk 36", "Content not hidden under status/nav bars", "High", "High", "Manual", ""),
            ("10-inch tablet layout readability", "Open Home and AdminPanel on tablet", "sw600dp", "Cards scale gracefully without giant distortion", "Low", "Low", "Manual", ""),
            ("Foldable open/close transition check", "Fold/unfold emulator", "Foldable", "Activity survives configuration change", "Low", "Low", "Manual", ""),
            ("Notch/punch-hole cutout safe area", "Enable Display Cutout Tall", "Cutout", "Toolbar title not obstructed by cutout", "Medium", "Low", "Manual", ""),
            ("3-button navigation bar bottom clearance", "Test dialogs and FAB on 3-button nav", "Legacy nav bar", "FAB and Submit buttons stay above nav bar", "Medium", "Medium", "Manual", ""),
            ("Gesture navigation bottom clearance", "Test Create/Update dialogs", "Gesture bar", "Buttons clear of gesture pill", "Medium", "Low", "Manual", ""),
            ("ARM64 vs x86_64 emulator ABI check", "Install APK on x86_64 and ARM64", "ABI check", "App runs cleanly on both ABIs", "Medium", "Medium", "Manual", ""),
            ("Low-RAM 2 GB emulator stability", "Run full user tour with 2 GB RAM", "Memory limit", "No OOM crash with Glide caches", "Medium", "Medium", "Manual", ""),
            ("OEM dark theme force-override check", "Enable Force Dark in Developer Options", "OEM quirk", "Text stays legible", "Low", "Low", "Manual", ""),
            ("Display density Small/Large scaling", "Toggle Display Size", "Accessibility", "Icons and cards stay aligned", "Low", "Low", "Manual", ""),
        ]),
        ("Accessibility & UX", "Accessibility", "TalkBack / Accessibility Scanner", "All Activities", "Manual", [
            ("Content descriptions on all ImageButtons", "Run Accessibility Scanner on Home/Gallery/Profile", "Scanner audit", "Zero missing contentDescription warnings", "High", "Medium", "Manual", ""),
            ("Minimum 48x48dp touch targets on icons", "Measure toolbar and FAB targets", "Material guidelines", "All interactive controls >= 48dp", "Medium", "Medium", "Manual", ""),
            ("Color contrast >= 4.5:1 for body text", "Check gray subtitle text on cards", "WCAG AA", "All body text meets contrast threshold", "Medium", "Medium", "Manual", ""),
            ("TalkBack focus order top-to-bottom on Login", "Swipe through MainActivity", "TalkBack", "Logo -> toggle -> email -> password -> Sign In", "Medium", "Medium", "Manual", ""),
            ("Error messages announced by TalkBack", "Trigger empty email validation", "TalkBack live region", "Screen reader announces error text", "Medium", "Medium", "Manual", ""),
            ("Dialog titles announced when modals open", "Open Payment/Join/Fix Match dialogs", "TalkBack", "Focus moves into dialog immediately", "Medium", "Medium", "Manual", ""),
            ("Keyboard Next/Done IME actions move focus", "Tap Next on email field", "IME actions", "Focus jumps to password then triggers Sign In", "Medium", "Low", "Automatable", ""),
            ("Switch Access linear scan usability", "Navigate Home with Switch Access", "Switch Access", "All 6 cards reachable and activatable", "Low", "Low", "Manual", ""),
            ("Consistent purple/white brand toolbar styling", "Compare toolbar across all screens", "Visual QA", "Uniform height, font weight, icon size", "Low", "Low", "Manual", ""),
            ("Loading feedback visible during API calls", "Throttle network 2s during login", "UX feedback", "User sees disabled/loading state", "Medium", "Medium", "Manual", ""),
            ("Toast messages remain readable length", "Trigger error/success Toasts", "UX clarity", "Messages concise, typo-free, and accurate", "Low", "Low", "Manual", ""),
            ("No overlapping text at 200% font scale", "Set max font scale and inspect Profile", "Accessibility", "Key/value rows wrap cleanly", "Medium", "Medium", "Manual", ""),
            ("Non-color status indicators for match status", "Inspect Upcoming/Completed pills", "Color-blindness", "Status text clearly accompanies color", "Low", "Low", "Manual", ""),
            ("Consistent button capitalization across forms", "Inspect Save/Create/Sign In/Cancel", "UI consistency", "No jarring typos or truncation", "Low", "Low", "Manual", ""),
            ("RTL layout sanity check", "Enable Force RTL Layout Direction", "RTL test", "No crash or inverted broken icons", "Low", "Low", "Manual", ""),
        ]),
    ]
    groups = [
        (m, t, p, tgt, ad, expand_mobile_group(m, t, p, tgt, ad, sc))
        for (m, t, p, tgt, ad, sc) in modules
    ]
    return _make_cases("MOB", "Mobile (Android)", groups)


# ---------------------------------------------------------------------------
# 2. WEBSITE TESTING (300 cases — React 18 + Vite + React Router 7)
# ---------------------------------------------------------------------------
def build_website_cases():
    def expand(module, test_type, precond, target, auto_default, pairs):
        assert len(pairs) == 15
        return [
            (f"{module}: {s}", st, d, e, p, sv, a, r or f"Component/Route: {target}")
            for (s, st, d, e, p, sv, a, r) in pairs
        ]

    modules = [
        ("Splash & Initial Load", "Smoke", "Browser open, empty localStorage", "SplashPage (/)", "Automated", [
            ("Root URL / renders Local Spike title", "Navigate to /", "Unauthenticated", "Displays heading 'Local Spike' centered", "Critical", "High", "Automated", ""),
            ("Auto-redirects to /login after ~1.5s when logged out", "Visit / and wait 2s", "No token", "URL transitions to /login", "Critical", "Critical", "Automated", ""),
            ("Clicking splash screen immediately redirects to /login", "Visit / and click heading", "No token", "Immediate redirect without waiting 1.5s", "Medium", "Low", "Automated", ""),
            ("Redirects to /home when valid user token present", "Seed user token/role and visit /", "role='user'", "Redirects to /home", "Critical", "High", "Automated", ""),
            ("Redirects to /admin when admin token present", "Seed admin token/role and visit /", "role='admin'", "Redirects to /admin", "Critical", "High", "Automated", ""),
            ("Unknown wildcard route redirects to /", "Visit /nonexistent-route", "Any state", "Catch-all route redirects to /", "Medium", "Low", "Automated", ""),
            ("HTML document title reads 'Local Spike'", "Check document.title on /", "index.html", "Title equals 'Local Spike'", "Low", "Low", "Automated", ""),
            ("No console errors on initial load", "Listen to page console/pageerror", "Clean load", "Zero uncaught exceptions or React warnings", "High", "Medium", "Automated", ""),
            ("Viewport meta tag present for mobile scaling", "Inspect <meta name='viewport'>", "index.html", "Contains width=device-width, initial-scale=1.0", "Medium", "Low", "Automated", ""),
            ("Production Vite build bundle loads cleanly", "Serve dist/ via vite preview", "Production build", "Splash and login render with 200 assets", "High", "High", "Automatable", ""),
            ("CSS theme variables applied properly", "Check computed background color", "theme.css", "Uses clean surface/white background", "Low", "Low", "Automatable", ""),
            ("Fast first contentful paint on localhost", "Measure FCP via Performance API", "Local dev/preview", "FCP < 1000ms", "Medium", "Low", "Automatable", ""),
            ("Tab favicon request doesn't crash app", "Inspect network requests", "Browser", "No JS errors if favicon absent", "Low", "Low", "Automatable", ""),
            ("Works with trailing slash /?", "Visit /?ref=test", "Query param", "Still renders Splash and redirects properly", "Low", "Low", "Automated", ""),
            ("Reloading splash stays stable", "Reload / twice", "No token", "Cleanly lands on /login", "Low", "Low", "Automated", ""),
        ]),
        ("Login Flow", "Functional", "User on /login", "LoginPage (/login)", "Automated", [
            ("Valid user login calls POST /api/user/login", "Enter valid email/password, click Sign In", "POST /api/user/login", "Stores token, sets role='user', routes to /home", "Critical", "Critical", "Automated", ""),
            ("Valid admin login calls POST /api/owner/admin", "Select Admin, enter creds, click Sign In", "POST /api/owner/admin", "Stores session, sets role='admin', routes to /admin", "Critical", "Critical", "Automated", ""),
            ("Empty form submit displays inline errors", "Click Sign In with blank fields", "email='', password=''", "Shows 'Invalid email address' and 'Password cannot be empty'", "High", "Medium", "Automated", ""),
            ("Malformed email triggers email validation", "Enter 'not-an-email' and submit", "Invalid email", "Browser validity / inline error rejects submission", "High", "Medium", "Automated", ""),
            ("Blank password with valid email blocked", "Enter valid email, blank password", "password=''", "Shows 'Password cannot be empty'", "High", "Medium", "Automated", ""),
            ("Eye toggle switches password input type", "Click toggle button twice", "Password text", "Switches between password and text types", "Medium", "Low", "Automated", ""),
            ("Wrong password displays backend error banner + Toast", "Submit wrong password", "HTTP 404/401", "Error shown in red banner and toast; stays on /login", "Critical", "High", "Automated", ""),
            ("Backend 503 offline displays error without demo fallback", "Mock 503 on /api/user/login", "No demo mode", "Shows error message and stays on /login", "Critical", "High", "Automated", ""),
            ("Submit button shows 'Signing In...' and disables", "Delay login API 1.5s and click", "Slow API", "Button disabled while request in flight", "Medium", "Medium", "Automatable", ""),
            ("Admin role with null admin response shows error", "Mock { admin: null }", "Invalid admin", "Shows 'Admin data not found'", "High", "High", "Automatable", ""),
            ("No Demo User / Demo Admin buttons exist", "Inspect /login buttons", "Post demo removal", "Zero demo buttons or mode toggle pills present", "High", "High", "Automated", ""),
            ("Sign up link navigates to /signup", "Click 'Sign up' link", "On /login", "URL changes to /signup", "High", "Medium", "Automated", ""),
            ("Enter key submits login form", "Focus password and press Enter", "Valid creds", "Triggers form submit cleanly", "Medium", "Low", "Automated", ""),
            ("Role toggle clears prior form error banner", "Trigger error on User, click Admin tab", "Toggle action", "formError resets to empty string", "Medium", "Low", "Automatable", ""),
            ("Local Spike SVG logo renders with aria-label", "Inspect AppLogo SVG", "aria-label", "Logo accessible label equals 'Local Spike Logo'", "Low", "Low", "Automated", ""),
        ]),
        ("Forgot Password Modal", "Functional", "User on /login", "LoginPage modal + POST /api/password/rest", "Automated", [
            ("Clicking Forgot Password? opens modal", "Click Forgot Password? button", "Modal closed", "Heading 'Forgot Password' becomes visible", "High", "Medium", "Automated", ""),
            ("Invalid email rejected inside modal", "Enter 'bad' email and click Submit", "Invalid email", "Browser/inline validation blocks reset", "High", "Medium", "Automated", ""),
            ("Empty new password shows inline error", "Valid email, blank new password", "newPassword=''", "Shows 'Enter new password'", "High", "Medium", "Automated", ""),
            ("Mismatched passwords show inline error", "Enter 'abc' and 'xyz'", "Mismatch", "Shows 'Passwords do not match'", "High", "Medium", "Automated", ""),
            ("Matching valid reset calls POST /api/password/rest", "Enter valid email and matching passwords", "200 OK", "Toast 'Password reset successful' and modal closes", "Critical", "High", "Automated", ""),
            ("User can sign in with newly reset password", "Log in right after reset", "Updated password", "Authenticates and lands on /home", "Critical", "High", "Automated", ""),
            ("Unknown email displays 404 error Toast", "Submit non-existent email", "HTTP 404", "Shows 'User not found' Toast; modal stays open", "High", "Medium", "Automated", ""),
            ("Cancel button closes modal cleanly", "Click Cancel button", "Modal open", "Modal dismisses with no API request", "Medium", "Low", "Automated", ""),
            ("Clicking backdrop closes modal", "Click outside .modal-card", "Backdrop click", "Modal dismisses cleanly", "Medium", "Low", "Automatable", ""),
            ("Clicking inside modal card does not close it", "Click heading inside modal", "stopPropagation", "Modal stays open", "Low", "Low", "Automatable", ""),
            ("Form fields reset after successful reset", "Reopen modal after success", "Post-reset", "All 3 inputs are empty strings", "Medium", "Low", "Automatable", ""),
            ("Submit button disables with 'Submitting...' label", "Delay API 1.5s and submit", "In-flight", "Button disabled while submitting", "Low", "Low", "Automatable", ""),
            ("New & Confirm password inputs are masked", "Inspect input type attributes", "type=password", "Both fields use type='password'", "High", "Medium", "Automated", ""),
            ("Network error shows error Toast safely", "Mock network abort", "Error handling", "Shows error Toast and re-enables Submit", "Medium", "Medium", "Automatable", ""),
            ("Modal remains centered on mobile 375px width", "Resize viewport to 375x812", "Mobile viewport", "All inputs and buttons fit inside viewport", "Medium", "Low", "Automatable", ""),
        ]),
        ("Sign Up Flow", "Functional", "User on /signup", "SignUpPage (/signup)", "Automated", [
            ("Valid registration redirects to /login", "Fill unique email, password, name, age, submit", "POST /api/user/register", "Shows 'Registration Successful' and navigates to /login", "Critical", "Critical", "Automated", ""),
            ("Newly registered user can log in immediately", "Log in with newly created credentials", "Valid session", "Reaches /home with 'Welcome, <name>'", "Critical", "High", "Automated", ""),
            ("Empty submit shows all 4 required errors", "Click Sign Up blank", "Empty form", "Shows email, password, name, and age inline errors", "High", "Medium", "Automated", ""),
            ("Invalid email format blocked on Sign Up", "Enter 'invalid-email'", "type=email", "Form blocked before network request", "High", "Medium", "Automated", ""),
            ("Age 0 and negative age show 'Invalid age'", "Enter age 0 then -5", "Boundary age", "Shows inline 'Invalid age'", "High", "Medium", "Automated", ""),
            ("Duplicate email shows 'User already exists' Toast", "Submit existing email", "HTTP 409", "Displays conflict Toast and stays on /signup", "High", "High", "Automated", ""),
            ("Password toggle switches masked/plain text", "Click eye icon twice", "Password input", "Toggles type attribute cleanly", "Medium", "Low", "Automated", ""),
            ("Optional Photo URL accepts valid HTTPS URL", "Fill Photo URL with https://example.com/a.png", "Valid URL", "Form submits without error", "Low", "Low", "Automatable", ""),
            ("Blank optional Photo URL omits photo key", "Leave Photo URL blank and submit", "No photo", "Payload omits empty photo property", "Low", "Low", "Automatable", ""),
            ("Sign in link navigates back to /login", "Click 'Sign in' link", "On /signup", "URL changes to /login", "Medium", "Low", "Automated", ""),
            ("Submit shows 'Creating Account...' while loading", "Delay register API 1.5s", "Loading state", "Button disabled during request", "Low", "Low", "Automatable", ""),
            ("Server 500 error preserves user form values", "Mock HTTP 500", "Server error", "Toast displayed; typed fields remain intact", "Medium", "Medium", "Automatable", ""),
            ("Whitespace trimmed from name and email", "Enter '  Meera  '", "Padded strings", "Payload sends trimmed values", "Medium", "Low", "Automatable", ""),
            ("User toggle button displays active style", "Inspect User toggle group", "Single role", "Sign Up explicitly registers User role", "Low", "Low", "Automated", ""),
            ("Mobile 375px layout scrolls without horizontal overflow", "Resize to 375x812", "Mobile web", "No horizontal scrollbar on /signup", "Medium", "Low", "Automatable", ""),
        ]),
        ("Route Guards & Session", "Functional", "Various auth states", "App.jsx (RequireAuth) + session.js", "Automated", [
            ("Unauthenticated access to /home redirects to /login", "Clear localStorage, visit /home", "No token", "URL resolves to /login", "Critical", "Critical", "Automated", ""),
            ("Unauthenticated access to /tournaments redirects", "Visit /tournaments logged out", "No token", "Redirects to /login", "Critical", "High", "Automated", ""),
            ("Unauthenticated access to /my-team redirects", "Visit /my-team logged out", "No token", "Redirects to /login", "Critical", "High", "Automated", ""),
            ("Unauthenticated access to /profile redirects", "Visit /profile logged out", "No token", "Redirects to /login", "Critical", "High", "Automated", ""),
            ("Unauthenticated access to /admin redirects", "Visit /admin logged out", "No token", "Redirects to /login", "Critical", "Critical", "Automated", ""),
            ("Unauthenticated access to /admin/matches redirects", "Visit /admin/matches logged out", "No token", "Redirects to /login", "Critical", "Critical", "Automated", ""),
            ("User role redirected from /admin to /home", "Log in as user, visit /admin", "role='user'", "Redirects back to /home", "Critical", "Critical", "Automated", ""),
            ("User role redirected from /admin/users to /home", "Visit /admin/users as user", "role='user'", "Redirects back to /home", "High", "High", "Automated", ""),
            ("User role redirected from /admin/revenue to /home", "Visit /admin/revenue as user", "role='user'", "Redirects back to /home", "High", "High", "Automated", ""),
            ("User role redirected from /admin/tournaments to /home", "Visit /admin/tournaments as user", "role='user'", "Redirects back to /home", "High", "High", "Automated", ""),
            ("Logout clears storingToken, userRole, and hasVoted", "Click Logout on /home", "sessionManager.clear", "All 3 localStorage keys removed", "Critical", "Critical", "Automated", ""),
            ("Browser Back after logout cannot re-enter /home", "Logout then navigate back", "Post-logout", "Protected route redirects to /login", "Critical", "High", "Automated", ""),
            ("Session persists across browser tab reload", "Log in and reload /home", "localStorage", "Stays authenticated on /home", "High", "High", "Automated", ""),
            ("Missing userRole defaults safely to 'user'", "Set storingToken without userRole", "Partial storage", "Treated as 'user', blocked from /admin", "High", "High", "Automatable", ""),
            ("Protected API call includes Authorization Bearer header", "Inspect fetch headers on /home", "JWT saved", "Header matches 'Bearer <token>'", "Critical", "Critical", "Automated", ""),
        ]),
        ("Home Dashboard", "Functional", "Logged-in user", "HomePage (/home)", "Automated", [
            ("Displays Welcome heading with user name", "Land on /home", "userData.user.name", "Shows 'Welcome, <name>'", "Critical", "High", "Automated", ""),
            ("Shows fallback avatar icon when photo empty", "user.photo=null", "No photo", "Renders Lucide User icon cleanly", "Medium", "Low", "Automated", ""),
            ("Renders uploaded user photo in circular frame", "user.photo URL set", "Valid image", "<img> renders with object-fit: cover", "Medium", "Low", "Automated", ""),
            ("Renders all 6 gradient module cards", "Inspect grid on /home", "6 cards", "Tournaments, Matches, My Team, Fan Voting, Gallery, Subscribe visible", "Critical", "High", "Automated", ""),
            ("Tournaments card navigates to /tournaments", "Click Tournaments card", "Home grid", "URL becomes /tournaments", "High", "High", "Automated", ""),
            ("Matches card navigates to /matches", "Click Matches card", "Home grid", "URL becomes /matches", "High", "High", "Automated", ""),
            ("My Team card navigates to /my-team", "Click My Team card", "Home grid", "URL becomes /my-team", "High", "High", "Automated", ""),
            ("Fan Voting card navigates to /fan-vote", "Click Fan Voting card", "Home grid", "URL becomes /fan-vote", "High", "Medium", "Automated", ""),
            ("Gallery card navigates to /gallery", "Click Gallery card", "Home grid", "URL becomes /gallery", "High", "Medium", "Automated", ""),
            ("Subscribe card navigates to /subscription", "Click Subscribe card", "Home grid", "URL becomes /subscription", "Medium", "Low", "Automated", ""),
            ("Header Profile button navigates to /profile", "Click aria-label='Profile'", "Toolbar", "URL becomes /profile", "High", "Medium", "Automated", ""),
            ("Avatar button navigates to /profile", "Click aria-label='Open Profile'", "Welcome bar", "URL becomes /profile", "Medium", "Low", "Automated", ""),
            ("Header Logout button clears session and redirects", "Click Logout", "Toolbar", "URL becomes /login", "Critical", "High", "Automated", ""),
            ("Dashboard API error shows Toast gracefully", "Mock HTTP 500 on userdashboard", "Server error", "Toast 'Error loading dashboard' shown", "High", "Medium", "Automatable", ""),
            ("Home grid adapts responsively on 375px & 1440px", "Resize desktop <-> mobile", "Responsive grid", "No overflow or clipped text", "Medium", "Low", "Automated", ""),
        ]),
        ("Tournaments Page", "Functional", "Logged-in user", "TournamentsPage (/tournaments)", "Automated", [
            ("Renders tournament cards with all metadata", "Open /tournaments", "2 tournaments", "Name, badge, prize, MM/DD/YYYY date, location, count visible", "Critical", "High", "Automated", ""),
            ("Loading state displays while fetching", "Delay API 1s", "In-flight", "Shows 'Loading tournaments...' message", "Low", "Low", "Automatable", ""),
            ("Empty list displays empty state copy", "Mock tournamentData: []", "Empty", "Shows 'No tournaments available right now.'", "Medium", "Low", "Automatable", ""),
            ("Free tournament registers without screenshot", "Click Register Team -> enter name -> confirm", "Free type", "Shows success Toast, 'Registered' pill, count +1", "Critical", "High", "Automated", ""),
            ("Paid tournament displays QR code and ₹fee", "Open modal on Paid tournament", "fee=500", "Shows QR image, Download button, '₹500'", "High", "High", "Automated", ""),
            ("Paid tournament blocks submit without screenshot", "Enter team name only and confirm", "No file", "Error Toast requires payment screenshot", "Critical", "High", "Automated", ""),
            ("Paid tournament registers cleanly with image", "Attach PNG and confirm", "Multipart FormData", "Card updates to Registered and count increments", "Critical", "Critical", "Automated", ""),
            ("Empty team name blocked in payment modal", "Submit with blank team name", "teamName=''", "Shows 'Please enter team name' error Toast", "High", "Medium", "Automated", ""),
            ("Clicking Registered card displays team name Toast", "Click registered card", "Registered", "Shows 'Your Registered Team: <name>'", "Medium", "Medium", "Automated", ""),
            ("Modal Cancel resets team name on reopen", "Fill team name, Cancel, reopen", "Modal state", "Team name input starts empty", "Medium", "Low", "Automated", ""),
            ("Backdrop click closes payment modal", "Click .modal-backdrop", "Modal open", "Modal dismisses cleanly", "Medium", "Low", "Automatable", ""),
            ("Download QR Code button triggers download link", "Click Download QR Code", "qrCode set", "Anchor click initiated without error", "Medium", "Low", "Automatable", ""),
            ("Details button navigates with state", "Click Details button", "Router state", "Navigates to /tournaments/details", "High", "Medium", "Automated", ""),
            ("Handles registrations API failure without hiding list", "Mock 500 on registerdteam only", "Partial outage", "Tournaments still render with 0 counts", "Medium", "Medium", "Automatable", ""),
            ("Back arrow returns to /home", "Click Toolbar Back button", "Navigation", "Returns to previous page cleanly", "Low", "Low", "Automatable", ""),
        ]),
        ("Tournament Details (Public)", "Functional", "Logged-in user", "PublicTournamentDetailsPage", "Automated", [
            ("Displays tournament title and type badge", "Navigate from Details button", "Paid tournament", "Heading and badge match source card", "High", "Medium", "Automated", ""),
            ("Displays date, time, location, and count", "Inspect detail rows", "Metadata", "All 4 values match source tournament", "High", "Medium", "Automated", ""),
            ("Renders 5 Win Possibility progress bars", "Inspect .progress-track count", "5 teams", "Exactly 5 bars rendered", "Medium", "Low", "Automated", ""),
            ("Bars sorted highest to lowest percentage", "Parse displayed % values", "Descending order", "Each value >= next value", "Low", "Low", "Automatable", ""),
            ("Reload preserves React Router history.state", "Reload /tournaments/details", "history.state", "Tournament title stays visible", "Medium", "Low", "Automated", ""),
            ("Direct fresh tab URL shows unavailable message", "Open /tournaments/details in fresh tab", "No state", "Displays 'Tournament details unavailable.'", "Medium", "Medium", "Automated", "FUNC-FIND-07"),
            ("Back arrow returns to /tournaments", "Click Back button", "Navigation", "Returns to tournament list", "Medium", "Low", "Automatable", ""),
            ("Percentage values bounded 0–100%", "Inspect width style on .progress-fill", "CSS width", "No negative or >100% widths", "Low", "Low", "Automatable", ""),
            ("Long tournament name wraps properly", "Pass 80-char title via state", "Long string", "Wraps without pushing badge off-screen", "Low", "Low", "Automatable", ""),
            ("Default time fallback displays '10:00 AM'", "Omit time property", "Fallback", "Displays '10:00 AM'", "Low", "Low", "Automatable", ""),
            ("Icons display cleanly with Lucide SVGs", "Inspect calendar/clock/pin/users icons", "SVGs", "All icons render crisp", "Low", "Low", "Automatable", ""),
            ("Free tournament badge renders accurately", "Open Free tournament details", "type=Free", "Badge shows 'Free'", "Low", "Low", "Automatable", ""),
            ("Zero registered count renders '0 teams registered'", "Pass registeredCount=0", "Zero count", "Displays '0 teams registered'", "Low", "Low", "Automatable", ""),
            ("Responsive mobile layout has no horizontal scroll", "Resize to 375x812", "Mobile viewport", "scrollWidth <= innerWidth", "Medium", "Low", "Automated", ""),
            ("No console errors on page load", "Monitor page errors", "Console", "Zero JS exceptions", "Low", "Low", "Automated", ""),
        ]),
        ("Matches Page", "Functional", "Logged-in user", "MatchesPage (/matches)", "Automated", [
            ("All tab renders both Upcoming and Completed matches", "Open /matches", "Mixed data", "All seeded matches visible", "Critical", "High", "Automated", ""),
            ("Upcoming tab filters to upcoming matches only", "Click Upcoming button", "Filter toggle", "Only Upcoming items visible; scores hidden", "High", "Medium", "Automated", ""),
            ("Completed tab filters to completed matches only", "Click Completed button", "Filter toggle", "Only Completed items visible; predictions hidden", "High", "Medium", "Automated", ""),
            ("Upcoming match renders Winning Possibility text", "Inspect Upcoming card", "predict field", "Shows 'Winning Possibility: <team>'", "High", "Medium", "Automated", ""),
            ("Completed match renders score 'A - B'", "Inspect Completed card", "3 vs 1", "Displays '3 - 1'", "Critical", "High", "Automated", ""),
            ("Completed match identifies winner accurately", "Inspect 3 vs 1 card", "A > B", "Shows 'Winner: <teamA>'", "High", "Medium", "Automated", ""),
            ("Completed match with tie shows 'Winner: Draw'", "Mock 2 vs 2 Completed", "Equal score", "Displays 'Winner: Draw'", "High", "Medium", "Automatable", ""),
            ("Completed match where Team B wins shows Team B", "Mock 1 vs 3 Completed", "B > A", "Displays 'Winner: <teamB>'", "High", "Medium", "Automatable", ""),
            ("Empty filter result shows contextual copy", "Mock only Upcoming, click Completed", "Empty filter", "Displays 'No completed matches found.'", "Medium", "Low", "Automatable", ""),
            ("Empty DB shows 'No matches found.'", "Mock data: []", "Empty list", "Displays empty message cleanly", "Medium", "Low", "Automatable", ""),
            ("Loading message displays while fetching", "Delay API 1s", "In-flight", "Shows 'Loading matches...'", "Low", "Low", "Automatable", ""),
            ("API error displays Toast gracefully", "Mock HTTP 500", "Server error", "Shows 'Failed to load matches'", "High", "Medium", "Automatable", ""),
            ("Tournament name displays centered above VS grid", "Inspect header", "tournamentName", "Matches API value", "Low", "Low", "Automatable", ""),
            ("Active filter tab receives .active styling", "Click Completed tab", "CSS class", "Completed button has class 'active'", "Low", "Low", "Automatable", ""),
            ("Mobile 375px layout keeps VS grid aligned", "Resize to 375x812", "Responsive", "No overflow or clipped team names", "Medium", "Low", "Automated", ""),
        ]),
        ("My Team & Create Team", "Functional", "Logged-in user", "MyTeamPage (/my-team), CreateTeamPage", "Automated", [
            ("Unassigned user sees Available Teams list", "Open /my-team with no team", "teamInformation=null", "Shows Available Teams and Create Team CTA", "Critical", "High", "Automated", ""),
            ("Join opens confirmation modal with team name", "Click Join on Vellore Warriors", "members < 6", "Modal displays 'Join Vellore Warriors?'", "High", "Medium", "Automated", ""),
            ("Confirming Join adds user and shows My Team view", "Confirm Join in modal", "POST /api/team/join/:id", "Shows 'My Team: Vellore Warriors', '3/6', active banner", "Critical", "Critical", "Automated", ""),
            ("Canceling Join modal makes no request", "Click Cancel", "Modal open", "Stays on Available Teams", "Medium", "Low", "Automatable", ""),
            ("Non-captain can leave team cleanly", "Click Leave Team -> Leave", "POST /api/team/leave/:id", "Toast 'Left team successfully'; returns to list", "Critical", "High", "Automated", ""),
            ("Captain blocked from leaving own team", "Create team, try Leave Team -> Leave", "captain===userId", "Toast 'Captain cannot leave the team'", "High", "High", "Automated", ""),
            ("Full team (6/6) shows 'Team Full' without Join button", "Seed 6-member team", "members.length=6", "Displays 'Team Full'; 0 Join buttons", "High", "High", "Automated", ""),
            ("Create Team link routes to /my-team/create", "Click Create Team", "Unassigned", "URL changes to /my-team/create", "High", "Medium", "Automated", ""),
            ("Empty team name triggers validation error", "Click Create blank", "Teamname=''", "Shows 'Team name cannot be empty'", "High", "Medium", "Automated", ""),
            ("Valid Create Team calls API with Teamname key", "Enter 'Arcot Thunder' and Create", "JSON Teamname", "Redirects to /my-team with new team active", "Critical", "Critical", "Automated", ""),
            ("Captain name populates from userdashboard", "Open /my-team/create", "Logged in", "Displays 'Captain: Arjun Kumar'", "Medium", "Low", "Automated", ""),
            ("Maximum Players reads 6", "Inspect text on Create Team", "Rule check", "Shows 'Maximum Players: 6'", "Medium", "Low", "Automated", ""),
            ("Duplicate team name displays error Toast", "Mock 500/409 on create", "Error", "Shows error Toast without redirect", "High", "Medium", "Automatable", ""),
            ("Empty teams list displays helpful prompt", "Mock teamData: []", "Empty", "Shows 'No teams created yet. Create the first team!'", "Medium", "Low", "Automatable", ""),
            ("Leave confirmation modal cancels safely", "Click Leave Team -> Cancel", "In team", "Remains on My Team screen", "Medium", "Low", "Automatable", ""),
        ]),
        ("Fan Voting", "Functional", "Logged-in user", "FanVotePage (/fan-vote)", "Automated", [
            ("Renders Team of the Month heading and team cards", "Open /fan-vote", "3 teams", "Shows ranked cards and Vote buttons", "High", "Medium", "Automated", ""),
            ("Voting calls POST /api/voted/vote with teamName", "Click Vote for Vellore Warriors", "Valid JWT", "Shows 'Vote recorded successfully' Toast", "Critical", "High", "Automated", ""),
            ("Counts and percentages update from response", "Inspect voted card", "15 votes", "Displays updated count and progress bar width", "High", "High", "Automated", ""),
            ("All vote buttons disable after voting", "Inspect buttons post-vote", "hasVoted=true", "All buttons read 'Voted' and are disabled", "High", "Medium", "Automated", ""),
            ("Disabled voted state persists across page reload", "Reload /fan-vote", "localStorage hasVoted", "Buttons remain disabled after reload", "High", "Medium", "Automated", ""),
            ("Logout resets hasVoted for next user", "Log out and log in as different user", "sessionManager.clear", "Buttons enabled for new user", "High", "High", "Automatable", ""),
            ("Initial load shows 0 votes defect documented", "Open page before voting", "FUNC-FIND-05", "Verify counts load behavior against backend", "Medium", "Medium", "Manual", "Known defect check"),
            ("Unauthenticated vote prevented safely", "Remove token via devtools and click", "No JWT", "Shows 'Please login to vote' error", "High", "High", "Automatable", ""),
            ("API error leaves buttons enabled for retry", "Mock 500 on /api/voted/vote", "Server error", "Toast shown; hasVoted remains false", "High", "High", "Automatable", ""),
            ("Progress bar caps visually at 100%", "Return percentage='100.00'", "CSS cap", "Width <= 100%", "Low", "Low", "Automatable", ""),
            ("Rank numbers display in circular purple badges", "Inspect badges", "1, 2, 3", "Correct sequential ranking", "Low", "Low", "Automatable", ""),
            ("Error loading teams displays Toast", "Mock 500 on teamlist", "Server error", "Shows 'Error loading teams'", "Medium", "Medium", "Automatable", ""),
            ("Star icon renders next to vote count", "Inspect card", "Lucide Star", "SVG star icon visible", "Low", "Low", "Automatable", ""),
            ("Loading indicator visible during fetch", "Delay API 1s", "In-flight", "Shows 'Loading teams...'", "Low", "Low", "Automatable", ""),
            ("Responsive mobile layout displays cleanly", "Resize to 375x812", "Mobile", "Cards stack without overflow", "Medium", "Low", "Automated", ""),
        ]),
        ("Gallery Page", "Functional", "Logged-in user", "GalleryPage (/gallery)", "Automated", [
            ("Displays gallery images in CSS grid", "Open /gallery", "3 images", "3 .gallery-item elements rendered", "High", "Medium", "Automated", ""),
            ("Empty gallery displays prompt message", "Mock result: []", "Empty", "Shows upload prompt message", "Medium", "Low", "Automatable", ""),
            ("Upload icon triggers file input upload", "Set file via input[type='file']", "PNG buffer", "Calls POST /api/gallery/upload and count +1", "Critical", "High", "Automated", ""),
            ("Re-uploading identical file triggers change event", "Upload same file twice", "e.target.value=''", "Both uploads succeed (count +2)", "Medium", "Medium", "Automated", ""),
            ("Clicking thumbnail opens lightbox preview", "Click first .gallery-item", "Preview modal", "img[alt='Full view'] becomes visible", "High", "Medium", "Automated", ""),
            ("Close X button dismisses lightbox", "Click modal close button", "Modal open", "Lightbox closes cleanly", "Medium", "Low", "Automated", ""),
            ("Clicking backdrop dismisses lightbox", "Click .modal-backdrop", "Modal open", "Lightbox closes cleanly", "Medium", "Low", "Automatable", ""),
            ("Upload button disables while uploading", "Delay upload API 1.5s", "uploading=true", "Button disabled preventing duplicate posts", "Medium", "Medium", "Automatable", ""),
            ("Failed upload shows error Toast", "Mock 500 on upload", "Server error", "Shows 'Upload failed' error Toast", "High", "Medium", "Automatable", ""),
            ("Failed gallery load shows error Toast", "Mock 500 on images", "Server error", "Shows 'Failed to load gallery'", "Medium", "Medium", "Automatable", ""),
            ("Accept attribute filters to image/*", "Inspect file input", "accept='image/*'", "File dialog filters image types", "Medium", "Low", "Automated", ""),
            ("Unauthenticated upload displays error", "Clear token and upload", "No JWT", "Shows 'Please login to upload'", "High", "High", "Automatable", ""),
            ("Gallery grid adapts columns on mobile", "Resize 375x812 vs 1440x900", "Responsive grid", "Zero horizontal overflow", "Medium", "Low", "Automated", ""),
            ("Toolbar Back button returns to /home", "Click Back", "Navigation", "Navigates back cleanly", "Low", "Low", "Automatable", ""),
            ("Loading message displays while fetching", "Delay API 1s", "In-flight", "Shows 'Loading gallery...'", "Low", "Low", "Automatable", ""),
        ]),
        ("Profile & Edit Profile", "Functional", "Logged-in user", "ProfilePage, EditProfilePage", "Automated", [
            ("Displays Name, Email, Age, Role, Team", "Open /profile", "User data", "All 5 fields visible and accurate", "Critical", "High", "Automated", ""),
            ("Displays 'No Team' and 0 when unassigned", "Open unassigned user", "teamInformation=null", "Team shows 'No Team', Total Members 0", "High", "Medium", "Automated", ""),
            ("Displays team name and count when assigned", "Join team then open /profile", "In team", "Shows joined team name and member count", "High", "Medium", "Automatable", ""),
            ("Profile photo upload updates avatar", "Upload PNG via file input", "POST /api/user/profile", "Toast shown and <img> renders", "High", "High", "Automated", ""),
            ("Profile photo persists across browser reload", "Reload /profile post-upload", "Saved URL", "<img> remains visible after reload", "High", "Medium", "Automated", ""),
            ("Edit button passes state to /profile/edit", "Click Edit", "Router state", "Inputs pre-filled with name and age", "High", "Medium", "Automated", ""),
            ("Empty name/age blocked on Save Changes", "Clear Name and submit", "Validation", "Toast 'Fields cannot be empty'", "High", "Medium", "Automated", ""),
            ("Zero/negative age blocked on Save Changes", "Enter age=0 and submit", "Validation", "Toast 'Please enter a valid age'", "High", "Medium", "Automated", ""),
            ("Valid save calls PUT /api/user/edit and returns", "Update name and age, submit", "200 OK", "Navigates back to /profile with updated values", "Critical", "High", "Automated", ""),
            ("Header Logout clears session and opens /login", "Click Logout", "Active session", "URL becomes /login", "Critical", "High", "Automated", ""),
            ("Upload error shows error Toast", "Mock 500 on profile upload", "Server error", "Toast 'Error uploading image'", "Medium", "Medium", "Automatable", ""),
            ("Update error keeps user on /profile/edit", "Mock 500 on edit", "Server error", "Toast shown; form stays open", "Medium", "Medium", "Automatable", ""),
            ("Photo input accepts image/* only", "Inspect file input", "accept attribute", "Restricts chooser to images", "Medium", "Low", "Automatable", ""),
            ("Re-upload same profile photo clears input value", "Upload same file twice", "e.target.value=''", "Both trigger change event", "Low", "Low", "Automatable", ""),
            ("Mobile 375px layout renders cards cleanly", "Resize to 375x812", "Responsive", "No overflow", "Medium", "Low", "Automated", ""),
        ]),
        ("Subscription Page", "Functional", "Logged-in user", "SubscriptionPage (/subscription)", "Automated", [
            ("Displays LocalSpike Premium heading", "Open /subscription", "Dark theme", "Heading and PREMIUM gold label visible", "Medium", "Low", "Automated", ""),
            ("Displays Ad-Free Experience feature card", "Inspect cards", "Feature 1", "Title, subtitle, check icon visible", "Low", "Low", "Automated", ""),
            ("Displays Exclusive Tools feature card", "Inspect cards", "Feature 2", "Title, subtitle, check icon visible", "Low", "Low", "Automated", ""),
            ("Displays ₹100 / Month pricing card", "Inspect purple card", "Price", "Shows ₹100, / Month, Cancel anytime", "Medium", "Low", "Automated", ""),
            ("Start Premium CTA triggers toast", "Click Start Premium", "Click", "Toast 'Subscription process initiated'", "Medium", "Low", "Automated", ""),
            ("Terms & Privacy footer visible", "Inspect bottom", "Copy", "Notice readable on dark background", "Low", "Low", "Automated", ""),
            ("Back arrow returns to previous route", "Click Back button", "Navigation", "Returns to /home", "Medium", "Low", "Automatable", ""),
            ("No API calls required to render", "Monitor network on /subscription", "Static UI", "Zero unexpected /api/ failures", "Low", "Low", "Automatable", ""),
            ("Mobile 375px fits CTA cleanly", "Resize to 375x812", "Responsive", "Full pill button fits cleanly", "Medium", "Low", "Automated", ""),
            ("Desktop 1440px centers container (maxWidth 540)", "Resize to 1440x900", "Layout", "Clean centered layout", "Low", "Low", "Automatable", ""),
            ("Play icon renders inside CTA button", "Inspect button SVG", "Lucide Play", "Icon rendered neatly", "Low", "Low", "Automatable", ""),
            ("Checkmark circles render high-contrast white/green", "Inspect badges", "Contrast", "Icons crisp and legible", "Low", "Low", "Automatable", ""),
            ("Double-click CTA doesn't break UI", "Click twice rapidly", "Stability", "No errors thrown", "Low", "Low", "Automatable", ""),
            ("Direct URL /subscription redirects when logged out", "Visit logged out", "RequireAuth", "Redirects to /login", "Medium", "Medium", "Automated", ""),
            ("No console errors on render", "Monitor console", "Clean console", "Zero errors/warnings", "Low", "Low", "Automated", ""),
        ]),
        ("Admin Panel", "Functional", "Logged-in admin", "AdminPanelPage (/admin)", "Automated", [
            ("Displays all 4 stat cards with accurate counts", "Open /admin", "userCount JSON", "Users, Teams, Tournaments, Registered match DB", "Critical", "High", "Automated", ""),
            ("Total Users card routes to /admin/users", "Click Total Users", "Navigation", "URL becomes /admin/users", "High", "Medium", "Automated", ""),
            ("Total Teams card routes to /admin/teams", "Click Total Teams", "Navigation", "URL becomes /admin/teams", "High", "Medium", "Automated", ""),
            ("Tournaments card routes to /admin/tournaments", "Click Tournaments", "Navigation", "URL becomes /admin/tournaments", "High", "Medium", "Automated", ""),
            ("Registered Teams card routes to /admin/registered-teams", "Click Registered Teams", "Navigation", "URL becomes /admin/registered-teams", "High", "Medium", "Automated", ""),
            ("Match Management routes to /admin/matches", "Click Match Management", "Navigation", "URL becomes /admin/matches", "High", "High", "Automated", ""),
            ("Create Tournament opens modal", "Click Create Tournament", "Modal", "Heading 'Create New Tournament' visible", "Critical", "High", "Automated", ""),
            ("Empty submit shows 'Please fill all required fields'", "Submit blank modal", "Validation", "Error Toast displayed", "High", "Medium", "Automated", ""),
            ("Free tournament creates without fee/QR", "Fill name, date, time, location, Free", "POST /api/tournament/create", "Card appears and tournament count increments", "Critical", "High", "Automated", ""),
            ("Paid tournament requires entry fee", "Select Paid, omit fee, submit", "Validation", "Toast 'Please enter entry fee'", "High", "High", "Automated", ""),
            ("Paid tournament requires QR image", "Enter fee, omit QR, submit", "Validation", "Toast 'Please select a QR code image for Paid tournaments'", "High", "High", "Automated", ""),
            ("Paid tournament shows QR preview before submit", "Select PNG file", "Object URL preview", "img[alt='QR Preview'] renders", "Medium", "Low", "Automated", ""),
            ("Paid tournament creation succeeds and updates count", "Attach QR and submit", "Multipart 'rq'", "Tournament listed and count +1", "Critical", "Critical", "Automated", ""),
            ("Delete button removes tournament and updates count", "Click Delete on card", "DELETE /api/tournament/delete", "Card removed and count -1", "High", "High", "Automated", ""),
            ("Admin Logout clears session and routes to /login", "Click Logout", "Toolbar", "URL becomes /login", "Critical", "High", "Automated", ""),
        ]),
        ("Admin Match Management", "Functional", "Logged-in admin", "AdminMatchManagementPage (/admin/matches)", "Automated", [
            ("Renders scheduled matches with tournament name", "Open /admin/matches", "Seeded matches", "Teams, VS, status pills visible", "High", "High", "Automated", ""),
            ("FAB opens Fix New Match modal", "Click aria-label='Fix New Match'", "Modal", "Form dropdowns visible", "High", "High", "Automated", ""),
            ("Empty schedule submit shows validation Toast", "Click Schedule Match blank", "Validation", "Toast 'Please fill all fields'", "High", "Medium", "Automated", ""),
            ("Valid schedule calls POST /api/owner/match", "Select tournament, Team A, Team B, status", "201 Created", "New match card renders in list", "Critical", "High", "Automated", ""),
            ("Team dropdown deduplicates team names", "Same team in teams + registrations", "Set dedupe", "No duplicate <option> entries", "Medium", "Medium", "Automatable", ""),
            ("Update Score / Status opens prefilled modal", "Click Update Score / Status", "Existing match", "Status and current scores pre-populated", "High", "Medium", "Automated", ""),
            ("Update to Completed calculates Team A win", "Set Completed, 3 vs 1", "PUT /api/owner/match/:id", "Shows '3 - 1' and 'Winner: <teamA>'", "Critical", "High", "Automated", ""),
            ("Update to Completed calculates Draw", "Set Completed, 2 vs 2", "Equal score", "Shows '2 - 2' and 'Winner: Draw'", "High", "Medium", "Automated", ""),
            ("Update to Completed calculates Team B win", "Set Completed, 1 vs 4", "B > A", "Shows '1 - 4' and 'Winner: <teamB>'", "High", "Medium", "Automatable", ""),
            ("Team A === Team B validation check", "Select identical team twice", "FUNC-FIND-06", "Document missing self-match check", "Medium", "Medium", "Manual", "Known defect check"),
            ("Negative score validation check", "Enter -3 score", "FUNC-FIND-06", "Document missing min=0 check", "Medium", "Medium", "Manual", "Known defect check"),
            ("Empty state displays FAB guidance", "Mock data: []", "Empty", "Shows 'No matches scheduled yet. Tap + to fix a match!'", "Low", "Low", "Automatable", ""),
            ("Cancel buttons close modals without mutation", "Open both modals and Cancel", "No change", "List unchanged", "Medium", "Low", "Automatable", ""),
            ("API failure shows error Toast cleanly", "Mock 500 on update", "Server error", "Toast shown; modal remains open", "Medium", "Medium", "Automatable", ""),
            ("FAB remains visible when scrolling bottom", "Scroll long list", "Fixed position", "Bottom padding prevents covering last card", "Low", "Low", "Automatable", ""),
        ]),
        ("Admin Lists & Revenue", "Functional", "Logged-in admin", "AllUsers/AllTeams/AllTournaments/Registered/Revenue", "Automated", [
            ("All Users page displays name, email, and age", "Open /admin/users", "userData", "All users render in 3-column grid", "High", "High", "Automated", ""),
            ("All Users handles empty list", "Mock userData: []", "Empty", "Shows 'No users found.'", "Low", "Low", "Automatable", ""),
            ("All Teams maps user IDs to member names", "Open /admin/teams", "teamData + userData", "Displays readable names under members", "High", "Medium", "Automated", ""),
            ("All Teams shows '/11 members' discrepancy", "Inspect badge", "FUNC-FIND-04", "Document mismatch vs max 6 schema", "Medium", "Low", "Manual", "Known defect check"),
            ("All Tournaments shows count in toolbar", "Open /admin/tournaments", "2 tournaments", "Title reads 'All Tournaments (2)'", "Medium", "Low", "Automated", ""),
            ("Tournament card navigates to details with fee/prize", "Click tournament card", "Admin details", "Displays Date, Time, Location, Type, ₹Fee, Prize", "High", "Medium", "Automated", ""),
            ("Admin details direct fresh tab shows empty message", "Open /admin/tournaments/details fresh", "No state", "Displays 'No tournament selected.'", "Medium", "Medium", "Automated", "FUNC-FIND-07"),
            ("Registered Teams shows count and creator name", "Open /admin/registered-teams", "registerData", "Displays 'Registered Teams (1)' and 'Registered by'", "High", "Medium", "Automated", ""),
            ("Registered Teams handles empty state", "Mock registerData: []", "Empty", "Shows 'No teams registered yet.'", "Low", "Low", "Automatable", ""),
            ("Revenue page displays overview and Back button", "Open /admin/revenue", "Placeholder", "Card renders and Back routes to /admin", "Low", "Low", "Automatable", "FUNC-FIND-08"),
            ("Back buttons return to prior page", "Click Back on all list pages", "Navigation", "Clean return to /admin", "Medium", "Low", "Automatable", ""),
            ("API error displays Toast on each list page", "Mock HTTP 500", "Server error", "Shows failure Toast", "Medium", "Medium", "Automatable", ""),
            ("All Teams handles empty list", "Mock teamData: []", "Empty", "Shows 'No teams found.'", "Low", "Low", "Automatable", ""),
            ("All Users long email truncates cleanly", "50-char email", "text-overflow", "No horizontal overflow", "Low", "Low", "Automatable", ""),
            ("No console errors across admin subpages", "Visit all 7 admin subroutes", "Console", "Zero JS errors", "Medium", "Medium", "Automated", ""),
        ]),
        ("Browser Compatibility", "Compatibility", "Playwright / cross-browser", "Full Web App", "Automatable", [
            ("Chromium Desktop 1280x720 full login/home flow", "Run core flow in Chromium", "Desktop Chrome", "Zero failures or layout defects", "High", "High", "Automated", ""),
            ("Firefox Desktop login and tournaments flow", "Run smoke suite in Firefox", "Firefox", "All components render and navigate", "Medium", "Medium", "Automatable", ""),
            ("WebKit/Safari Desktop login and tournaments flow", "Run smoke suite in WebKit", "WebKit", "Flex/grid and modals behave identically", "Medium", "Medium", "Automatable", ""),
            ("Edge Chromium smoke flow", "Run smoke suite in MS Edge", "Edge", "Clean rendering and routing", "Medium", "Medium", "Automatable", ""),
            ("Mobile Chrome 390x844 (iPhone/Pixel viewport)", "Test Login, Home, Tournaments", "390x844", "No horizontal overflow", "High", "Medium", "Automated", ""),
            ("Tablet 768x1024 (iPad portrait)", "Test Home grid and AdminPanel", "768x1024", "Grids reflow cleanly", "Medium", "Medium", "Automatable", ""),
            ("Widescreen 1920x1080 centering", "Test Login and Home", "1920x1080", "Content centered cleanly without stretching", "Low", "Low", "Automatable", ""),
            ("HTML5 date input formatting in Chromium", "Pick date on Create Tournament", "input[type=date]", "Submits valid YYYY-MM-DD", "Medium", "Medium", "Automated", ""),
            ("HTML5 time input 12h formatting helper", "Enter '14:30' on Create Tournament", "formatTime12h", "Submits '02:30 PM'", "Medium", "Medium", "Automatable", ""),
            ("Midnight 00:15 time formatting edge case", "Enter '00:15' on Create Tournament", "formatTime12h", "Submits '12:15 AM'", "Low", "Low", "Automatable", ""),
            ("Noon 12:00 time formatting edge case", "Enter '12:00' on Create Tournament", "formatTime12h", "Submits '12:00 PM'", "Low", "Low", "Automatable", ""),
            ("File chooser works for PNG/JPEG/WebP", "Attach image files", "File input", "Files selected and sent via FormData", "Medium", "Medium", "Automated", ""),
            ("CSS backdrop blur/modal layering", "Open modals over cards", "z-index", "Modal sits above toolbar and FAB", "Medium", "Low", "Automatable", ""),
            ("Smooth scrolling on long lists", "Load 30+ items", "Overflow", "Header remains intact", "Low", "Low", "Automatable", ""),
            ("Print preview renders clean text", "Open print stylesheet preview", "Media print", "Main content visible without crashes", "Low", "Low", "Manual", ""),
        ]),
        ("Accessibility & Browser Security", "Accessibility / Security", "Playwright + axe checks", "Full Web App", "Automated", [
            ("Single semantic <h1> per active view", "Check h1 count on Login, Home, Tournaments", "Semantics", "Proper heading hierarchy", "Medium", "Low", "Automated", ""),
            ("Form labels linked via htmlFor on Login", "Inspect #login-email / #login-password", "a11y", "Clicking label focuses input", "High", "Medium", "Automated", ""),
            ("Icon-only toolbar buttons have aria-label", "Inspect Back, Profile, Logout, Upload", "a11y", "Every icon button has accessible name", "High", "Medium", "Automated", ""),
            ("Toast container uses aria-live='polite'", "Inspect .toast-container", "Screen readers", "Dynamic feedback announced politely", "Medium", "Low", "Automated", ""),
            ("Keyboard Tab navigation reaches Sign In button", "Tab through /login", "Keyboard nav", "Logical tab order and visible focus", "High", "Medium", "Automated", ""),
            ("XSS payload in team name renders escaped", "Register team named <img src=x onerror=alert(1)>", "React escaping", "Rendered as literal text; no script execution", "Critical", "Critical", "Automated", ""),
            ("XSS payload in tournament name renders escaped", "Display <script>alert(1)</script> title", "React escaping", "No script executed or dialog triggered", "Critical", "Critical", "Automated", ""),
            ("XSS payload in user profile name renders escaped", "Edit name to <b>test</b>", "React escaping", "Escaped cleanly as plain text", "High", "High", "Automated", ""),
            ("No dangerouslySetInnerHTML usage in src/", "Static grep frontend/src", "Code audit", "Zero raw HTML sinks", "High", "High", "Automated", ""),
            ("No eval() or new Function() in frontend/src", "Static grep frontend/src", "Code audit", "Zero dynamic code execution sinks", "High", "High", "Automated", ""),
            ("Password inputs use type='password' by default", "Inspect Login, Sign Up, Forgot Password", "Input masking", "No plaintext password inputs by default", "High", "High", "Automated", ""),
            ("No sensitive tokens logged to browser console", "Monitor console during login", "Log hygiene", "JWT never printed via console.log", "High", "High", "Automated", ""),
            ("External QR/gallery links checked for safety", "Inspect <img> src attributes", "URL hygiene", "No javascript: protocol URLs allowed", "High", "High", "Automated", ""),
            ("Color contrast check on primary purple buttons", "Measure #FFFFFF on #6750A4", "WCAG AA", "Contrast >= 4.5:1", "Medium", "Medium", "Automatable", ""),
            ("Reduced motion preference respected check", "Emulate prefers-reduced-motion", "a11y", "UI stays fully usable", "Low", "Low", "Manual", ""),
        ]),
        ("UX & Data Consistency", "Integration", "Cross-page workflow", "Full Web App", "Automatable", [
            ("Tournament created by Admin appears for User", "Create on /admin, check /tournaments", "Cross-role sync", "New tournament immediately listed for users", "Critical", "High", "Automated", ""),
            ("Tournament deleted by Admin disappears for User", "Delete on /admin, check /tournaments", "Cross-role sync", "Removed from user view", "High", "High", "Automated", ""),
            ("Match scheduled by Admin appears on /matches", "Create on /admin/matches, open /matches", "Cross-role sync", "Match appears under All and Upcoming", "Critical", "High", "Automated", ""),
            ("Score updated by Admin appears on /matches", "Update Completed 3-1, open /matches", "Cross-role sync", "Score and Winner update for users", "Critical", "High", "Automated", ""),
            ("Team created by User appears on /admin/teams", "Create team, open /admin/teams", "Cross-role sync", "New team visible in admin list", "High", "High", "Automated", ""),
            ("Team joined by User reflects count on /admin/teams", "Join team, check admin count", "Cross-role sync", "Member list and count updated", "High", "Medium", "Automatable", ""),
            ("Tournament registration increments Admin count", "Register team, open /admin", "Cross-role sync", "Registered Teams count increments +1", "High", "High", "Automated", ""),
            ("User profile edit updates Welcome banner on /home", "Edit name on /profile/edit, visit /home", "Cross-page sync", "Header reads updated name", "High", "Medium", "Automated", ""),
            ("User profile photo updates avatar on /home", "Upload photo on /profile, visit /home", "Cross-page sync", "Home avatar shows new image", "Medium", "Medium", "Automatable", ""),
            ("New registered user appears in /admin/users", "Sign up, open /admin/users", "Cross-role sync", "New user listed accurately", "High", "High", "Automated", ""),
            ("Gallery upload persists after hard reload", "Upload image, reload /gallery", "Persistence", "Uploaded photo remains in grid", "High", "Medium", "Automated", ""),
            ("Vote persists across reload", "Vote, reload /fan-vote", "Persistence", "Voted state stays locked", "High", "Medium", "Automated", ""),
            ("Multiple sequential Toasts stack and auto-dismiss", "Trigger 2 Toasts, wait 3.5s", "ToastContext", "Both appear and vanish after 3s", "Low", "Low", "Automatable", ""),
            ("No stale error banner persists after success", "Fail login then succeed", "State cleanup", "Successfully reaches /home without stale error", "Medium", "Low", "Automatable", ""),
            ("Empty API base URL fallback doesn't produce double slash", "Check request URLs", "api.js", "Clean /api/... URLs with no //api/", "Medium", "Low", "Automated", ""),
        ]),
    ]
    groups = [
        (m, t, p, tgt, ad, expand(m, t, p, tgt, ad, sc))
        for (m, t, p, tgt, ad, sc) in modules
    ]
    return _make_cases("WEB", "Website (React/Vite)", groups)


# ---------------------------------------------------------------------------
# 3. SECURITY & VULNERABILITY TESTING (300 cases — OWASP Web, API & Mobile)
# ---------------------------------------------------------------------------
def build_security_cases():
    domains = [
        ("Broken Access Control", "OWASP A01", "Unauthenticated / low-priv client", "Backend/routers/*", [
            "GET /api/owner/userCount without token returns 401 (currently exposed — SEC-FIND-01)",
            "GET /api/owner/userlist without token blocks PII dump",
            "GET /api/owner/teamlist enforces auth middleware",
            "GET /api/owner/registerdteam blocks unauthenticated scraping",
            "POST /api/tournament/create rejects non-admin requests",
            "DELETE /api/tournament/delete rejects unauthenticated deletes",
            "POST /api/owner/match rejects user-role JWT",
            "PUT /api/owner/match/:id rejects non-admin score tampering",
            "GET /api/owner/matches verifies intended public vs protected policy",
            "GET /api/owner/match/:id validates access control",
            "User JWT rejected on all /api/owner/* mutation routes",
            "HTTP method override header (X-HTTP-Method-Override) rejected",
            "Path traversal /api/owner/../user/userdashboard normalized safely",
            "Frontend RequireAuth alone does not protect backend admin APIs",
            "GET /api/team/data/list enforces valid Bearer token",
        ]),
        ("Authentication Weaknesses", "OWASP A07", "Local test env", "/api/user/login, /api/owner/admin", [
            "User login rejects empty password with 400",
            "Admin login rejects missing email/password with 400",
            "Default admin credentials (adminlogin@gmail.com/admin) removed (SEC-FIND-03)",
            "Admin password hashed with bcrypt instead of plaintext lookup",
            "Login error message does not enable user enumeration",
            "Brute-force 20 rapid logins throttled with 429",
            "Timing-safe password comparison via bcrypt.compare on user login",
            "Null byte email injection fails cleanly",
            "Boolean/object password payload { $ne: '' } rejected",
            "Very long 10,000-char password cannot cause bcrypt DoS",
            "Case-variation duplicate email registration blocked",
            "Disabled/deleted user account token invalidated immediately",
            "Concurrent login from two sessions handled safely",
            "Empty Authorization header 'Bearer ' returns 401",
            "Malformed Authorization scheme 'Basic xxx' returns 401",
        ]),
        ("Password Reset Security", "OWASP A07", "Local test env", "POST /api/password/rest", [
            "Unauthenticated reset by email alone blocked (SEC-FIND-02)",
            "Requires signed one-time reset token with short expiry",
            "Reset token cannot be reused after password change",
            "Reset token bound to specific user email/ID",
            "Mismatching newPassword/confirmPassword rejected 400",
            "Weak single-char password rejected by password policy",
            "Missing fields rejected with 400 before DB query",
            "Rate limiting applied to /api/password/rest",
            "Response does not leak whether target email exists",
            "NoSQL object payload in email field rejected",
            "Reset updates password using bcrypt >= 10 rounds",
            "Old JWT invalidated after password reset",
            "Password reset audit event logged without plaintext secret",
            "CSRF protection considered on reset flow",
            "Password never logged in console.log(req) (remove debug logs)",
        ]),
        ("JWT & Token Security", "OWASP A02/A07", "Local test env", "helper/jwtToken.js, authenication.js", [
            "Hardcoded fallback JWT secret 'Nothing' removed (SEC-FIND-04)",
            "Weak short secret rejected at startup",
            "alg:none unsigned JWT rejected with 401",
            "RS256/HS256 algorithm confusion token rejected",
            "Expired JWT returns 401 instead of 500 (SEC-FIND-10)",
            "Tampered JWT payload signature returns 401 instead of 500",
            "Malformed random string Bearer token returns 401",
            "JWT payload excludes password/secrets/sensitive PII",
            "Token expiration configured appropriately (7d review)",
            "Token signed with different secret rejected",
            "Missing iat/exp claims rejected",
            "Deleted user email inside valid JWT rejected 401",
            "Logout clears token from client storage cleanly",
            "JWT never transmitted in URL query string",
            "Authorization header case sensitivity handled safely",
        ]),
        ("Authorization & IDOR", "OWASP A01", "2 synthetic user accounts", "/api/team/*, /api/user/*", [
            "User A cannot leave team using forged userId in body",
            "User A cannot edit User B profile via injected email in body",
            "User A cannot upload profile photo for User B",
            "User A cannot register tournament impersonating User B ID",
            "User A cannot vote twice by passing alternate userId",
            "User A cannot upload gallery image attributed to User B",
            "GET /api/team/:teamId with invalid ObjectId returns 400/404",
            "GET /api/team/:teamId with non-existent ID returns 404",
            "User cannot modify match score via direct PUT /api/owner/match/:id",
            "User cannot escalate role='admin' in POST /api/user/register",
            "User cannot escalate role='admin' in PUT /api/user/edit",
            "User cannot bypass captain-leave rule via repeated calls",
            "Team join enforces max 6 members atomically under race",
            "Registration uniqueness enforced on duplicate requests",
            "Client-side role in localStorage cannot unlock admin APIs",
        ]),
        ("NoSQL & SQL Injection", "OWASP A03", "Local test env", "Mongoose repositories", [
            "email: { $ne: null } rejected on POST /api/user/login",
            "email: { $gt: '' } rejected on POST /api/owner/admin",
            "password: { $regex: '.*' } rejected on login",
            "$where operator payload rejected on all endpoints",
            "JSON body with __proto__ / constructor stripped safely",
            "Tournament name { $ne: '' } blocked on DELETE /api/tournament/delete",
            "Invalid Mongo ObjectId on /api/team/:teamId handled cleanly",
            "Invalid Mongo ObjectId on /api/owner/match/:id handled cleanly",
            "Teamname object payload blocked on POST /api/team/create",
            "teamName object payload blocked on POST /api/voted/vote",
            "SQL payload ' OR 1=1 -- harmlessly stored/rejected",
            "Regex ReDoS payload in search/email handled fast",
            "Numeric injection '100; DROP' rejected in score/age/fee",
            "MongoDB error stack traces never leaked to client",
            "Schema strict mode prevents arbitrary field injection",
        ]),
        ("Cross-Site Scripting (XSS)", "OWASP A03", "Playwright browser + API", "React UI + Backend strings", [
            "Stored <script>alert(1)</script> in user name escaped",
            "Stored <img src=x onerror=alert(1)> in team name escaped",
            "Stored <svg onload=alert(1)> in tournament name escaped",
            "Stored XSS payload in tournament location escaped",
            "Stored XSS payload in tournament prize escaped",
            "Stored XSS payload in match tournamentName escaped",
            "javascript: URI in photo URL rejected/sanitized",
            "javascript: URI in gallery URL rejected/sanitized",
            "data:text/html URL rejected in qrCode image field",
            "Zero dangerouslySetInnerHTML sinks in frontend/src",
            "Zero innerHTML/outerHTML/document.write sinks in frontend/src",
            "Zero eval() or Function() constructors in frontend/src",
            "DOM XSS check via URL query parameters on all routes",
            "Toast messages render strings as text nodes only",
            "HTML entities inside error messages escaped safely",
        ]),
        ("CORS & Security Headers", "OWASP A05", "HTTP header probe", "Backend/index.js", [
            "CORS wildcard Access-Control-Allow-Origin: * tightened (SEC-FIND-08)",
            "Untrusted Origin rejected on credentialed requests",
            "Preflight OPTIONS returns only allowed methods",
            "X-Content-Type-Options: nosniff header present",
            "X-Frame-Options: DENY or frame-ancestors present",
            "Strict-Transport-Security header configured for HTTPS",
            "Content-Security-Policy header restricts script-src",
            "Referrer-Policy set to strict-origin-when-cross-origin",
            "Permissions-Policy restricts unused browser APIs",
            "X-Powered-By: Express header disabled",
            "Server version banner not disclosed",
            "Cache-Control: no-store on authenticated profile API",
            "CORS allowed headers limited (Content-Type, Authorization)",
            "Cross-origin DELETE blocked for untrusted origin",
            "Helmet middleware configured on Express app",
        ]),
        ("CSRF & Origin Protection", "OWASP A01", "Local test env", "State-changing endpoints", [
            "Bearer token not read from cookies (reduces classic CSRF)",
            "State-changing POST/PUT/DELETE verify Content-Type",
            "Cross-site form POST cannot mutate user profile",
            "Cross-site POST cannot delete tournaments",
            "Cross-site POST cannot reset password",
            "Cross-site POST cannot submit fan vote",
            "SameSite cookie policy verified if cookies added later",
            "Origin header validated on sensitive admin actions",
            "No state-changing actions implemented over GET",
            "Custom header requirement blocks simple form submissions",
            "Double-submit or token check assessed for admin flows",
            "Logout performed cleanly with no CSRF side effects",
            "Redirect destinations validated (no open redirect)",
            "Referer header not trusted as authentication",
            "CORS credentials flag not combined with wildcard origin",
        ]),
        ("File Upload Security", "OWASP A04/A08", "Local test env + multer", "helper/multer.js, Upload.js", [
            "Max file size limit enforced on multer (SEC-FIND-09)",
            "MIME allowlist restricts uploads to PNG/JPEG/WebP",
            "Executable .exe / .sh / .js upload rejected",
            "HTML / SVG upload rejected to prevent stored XSS",
            "Polyglot JPEG/HTML file rejected or re-encoded",
            "Double extension 'shell.php.png' handled safely",
            "Path traversal filename '../../etc/passwd.png' sanitized",
            "Zero-byte empty file upload handled safely",
            "Missing file field on optional upload skips cleanly",
            "Corrupted image buffer returns 400/500 cleanly",
            "Memory exhaustion test with oversized upload blocked",
            "Cloudinary public_id avoids user-supplied filenames",
            "Uploads isolated in dedicated folder (no overwrite)",
            "Rate limit prevents Cloudinary quota exhaustion",
            "Upload error does not expose Cloudinary API key/secret",
        ]),
        ("Sensitive Data Exposure", "OWASP A02", "Static + API inspection", "Backend + Frontend + Mobile", [
            "GET /api/owner/userlist omits password field (select -password)",
            "POST /api/user/register omits password hash in response (SEC-FIND-12)",
            "POST /api/owner/admin never returns password field (SEC-FIND-03)",
            "GET /api/user/userdashboard omits password hash",
            "PUT /api/user/edit returns only safe fields (name, age)",
            "No .env files committed in Git repository",
            "No Cloudinary secrets hardcoded in JS/Java files",
            "No MongoDB Atlas URI credentials hardcoded in source",
            "ServerConfig removes fallback 'Nothing' secret",
            "console.log(req) removed from userController/teamController",
            "API errors omit stack traces and filesystem paths",
            "Payment screenshots not publicly enumerable",
            "Android APK contains no hardcoded API secrets",
            "Git history scanned for accidental secret commits",
            "Test reports redact Authorization headers and tokens",
        ]),
        ("Input Validation & Mass Assign", "OWASP A04", "API fuzz payloads", "Controllers & Mongoose", [
            "Negative age rejected on register and profile edit",
            "Age > 120 or non-integer rejected",
            "Negative tournament entry fee rejected",
            "Negative match score rejected on create/update (FUNC-FIND-06)",
            "Self-match teamA === teamB rejected",
            "Invalid match status enum rejected cleanly",
            "Missing required fields on userProfile return 400 (not hang — FUNC-FIND-02)",
            "Oversized 100 KB JSON body rejected by body limit",
            "Malformed JSON syntax returns 400 without stack trace",
            "Unexpected role/isAdmin fields stripped on registration",
            "Unicode/emoji strings stored and rendered safely",
            "Invalid date string rejected on tournament create",
            "Invalid URL rejected for qrCode/photo",
            "Duplicate team registration rejected 409",
            "Empty whitespace-only teamName rejected",
        ]),
        ("Rate Limiting & DoS", "OWASP A04/API4", "Controlled local rate test", "Express API", [
            "express-rate-limit applied globally on /api/*",
            "Stricter rate limit on /api/user/login",
            "Stricter rate limit on /api/password/rest",
            "Stricter rate limit on /api/user/register",
            "Stricter rate limit on multipart upload routes",
            "HTTP 429 includes Retry-After header",
            "Slowloris / request timeout protection configured",
            "Pagination cap on /api/owner/userlist",
            "Pagination cap on /api/owner/matches",
            "Pagination cap on /api/gallery/images",
            "Express JSON payload size capped (e.g., 100kb)",
            "Multer memoryStorage size capped to prevent OOM",
            "Database connection pool bounded properly",
            "Repeated failed login doesn't spike CPU to 100%",
            "No unbounded regex matching in controllers",
        ]),
        ("API Security (OWASP API Top 10)", "API Security", "Local API test", "All 28 endpoints", [
            "API1 BOLA check on /api/team/:teamId",
            "API2 Broken Auth check on /api/password/rest",
            "API3 BOPLA check on POST /api/user/register role field",
            "API4 Unrestricted Resource check on gallery upload",
            "API5 BFLA check on /api/tournament/delete",
            "API6 Sensitive Flow check on duplicate tournament registration",
            "API7 SSRF check on user-supplied photoUrl",
            "API8 Misconfiguration check on Express CORS/headers",
            "API9 Improper Inventory check on duplicate /api/team/data/list",
            "API10 Unsafe Consumption check on Cloudinary error handling",
            "HTTP 404 JSON format consistent for unknown /api/* route",
            "Content-Type application/json enforced on JSON endpoints",
            "DELETE /api/tournament/delete accepts ID rather than mutable name",
            "Consistent HTTP status codes (401 vs 404 vs 500)",
            "API versioning strategy documented (/api/v1)",
        ]),
        ("Dependency & Supply Chain", "OWASP A06", "npm audit / Trivy / OWASP DC", "package.json & build.gradle", [
            "Run npm audit on frontend/ dependencies",
            "Run npm audit on Backend/ dependencies",
            "Verify zero Critical CVEs in Express 5.2.1 tree",
            "Verify zero Critical CVEs in Mongoose 9.1.1 tree",
            "Verify zero Critical CVEs in Multer 2.0.2 tree",
            "Verify zero Critical CVEs in Cloudinary 2.8.0 tree",
            "Verify zero Critical CVEs in jsonwebtoken 9.0.3 tree",
            "Verify zero Critical CVEs in bcrypt 6.0.0 tree",
            "Verify zero Critical CVEs in React/Vite/Router tree",
            "Verify lockfile integrity (package-lock.json committed)",
            "Audit Gradle Retrofit/OkHttp/Glide versions for CVEs",
            "Verify no deprecated/abandoned packages introduced",
            "Check license compliance across npm dependencies",
            "Verify Playwright devDependency excluded from prod bundle",
            "Run Trivy filesystem scan on repository",
        ]),
        ("Secrets & Git Hygiene", "DevSecOps", "Repo + history scan", "Git repo + CI", [
            ".gitignore blocks .env, .env.local, .env.*.local",
            ".gitignore blocks test-results/, playwright-report/",
            "No GitHub PATs or AWS/Cloudinary keys in tracked files",
            "No private keys (*.pem, *.key, *.jks, *.keystore) tracked",
            "No hardcoded passwords in test files (use env vars)",
            "No debug dumps with real user emails committed",
            "GitHub Actions uses secrets.* instead of inline tokens",
            "GitHub Actions permissions scoped least-privilege",
            "No unpinned third-party actions in workflows",
            "Scan commit history with gitleaks/trufflehog",
            "Check Android signing keystore excluded from Git",
            "Check Backend/.env excluded from any future root commit",
            "Ensure synthetic test emails use .test/.local domains",
            "Ensure README uses placeholder env var examples",
            "Verify generated Excel/CSV reports contain zero secrets",
        ]),
        ("Transport & Encryption", "OWASP A02", "TLS & config review", "Web, API, Android", [
            "Production API enforces HTTPS (no plaintext HTTP)",
            "HTTP redirects permanently to HTTPS in prod",
            "TLS 1.2+ enforced, TLS 1.0/1.1 disabled",
            "Android usesCleartextTraffic disabled in release (SEC-FIND-06)",
            "Android Network Security Config pins or trusts HTTPS",
            "Retrofit BASE_URL uses HTTPS in release variant",
            "Database connection enforces TLS in MongoDB Atlas",
            "Cloudinary asset URLs use https:// secure_url",
            "Passwords hashed with bcrypt (salt rounds >= 10)",
            "Weak MD5/SHA-1 never used for passwords or tokens",
            "Crypto randomness used for tokens (not Math.random)",
            "Certificate verification never bypassed in OkHttp/Node",
            "HSTS preload policy evaluated for web domain",
            "Session tokens never cached in shared HTTP proxies",
            "Sensitive query params never sent in GET URLs",
        ]),
        ("Mobile Security (Android / MobSF)", "MASVS / MobSF", "Static APK + manifest", "app/app/", [
            "android:allowBackup='false' or excludes prefs (SEC-FIND-06)",
            "android:usesCleartextTraffic='false' in release",
            "HttpLoggingInterceptor disabled in release (SEC-FIND-05)",
            "EncryptedSharedPreferences replaces plain SharedPreferences (SEC-FIND-07)",
            "isMinifyEnabled=true with R8 enabled in release (SEC-FIND-11)",
            "Only SplashActivity has android:exported='true'",
            "READ_EXTERNAL_STORAGE capped at maxSdkVersion=32",
            "No android:debuggable='true' in release manifest",
            "FLAG_SECURE evaluated for payment/QR/profile screens",
            "Tapjacking filterTouchesWhenObscured evaluated on auth buttons",
            "Screenshot/cache hygiene for payment screenshots",
            "Intent extras validated against null/injection",
            "Glide cache cleared on logout if sensitive photos",
            "MobSF static scan reports reviewed and triaged",
            "Check Android exported BroadcastReceivers/Providers (none)",
        ]),
        ("Logging, Monitoring & Error Handling", "OWASP A09", "Backend + Client logs", "Controllers & middleware", [
            "Global Express error handler catches uncaught errors",
            "Production error responses hide stack traces",
            "Failed logins logged with timestamp & IP (no password)",
            "Admin mutations (create/delete tournament) audit-logged",
            "Password reset attempts audit-logged",
            "Match score updates audit-logged with actor ID",
            "Log injection (CRLF) sanitized in logged user inputs",
            "JWT tokens never written to server logs (remove console.log)",
            "Full req objects never dumped (remove console.log(req))",
            "File upload failures logged safely without credentials",
            "401/403 spikes monitored for credential stuffing",
            "Sensitive fields masked before error tracking",
            "Consistent JSON error schema across endpoints",
            "Health endpoint /ping reveals no internal versions",
            "Security headers logged/verified in CI smoke scan",
        ]),
        ("Session & Client Storage", "OWASP A07", "Browser devtools + storage", "session.js, SessionManager.java", [
            "JWT storage XSS risk documented (localStorage vs HttpOnly cookie)",
            "Logout clears all session keys from localStorage",
            "Session timeout / idle expiry UX verified",
            "No password cached in localStorage or sessionStorage",
            "No admin password cached client-side in state post-login",
            "Multiple tabs logout sync behavior verified",
            "Private/Incognito mode leaves zero residual session",
            "Android SessionManager.clear() clears token & hasVoted",
            "Browser autofill disabled/appropriate on Forgot Password",
            "Clipboard leakage checked for password inputs",
            "Back-forward cache does not leak authenticated view post-logout",
            "Token tampering in localStorage fails server verification",
            "Role tampering 'user'->'admin' in localStorage blocked by API",
            "Corrupted JSON/string in localStorage handled gracefully",
            "Old deprecated keys (demo mode) completely absent",
        ]),
    ]
    groups = []
    for mod, owasp, pre, tgt, items in domains:
        sc = []
        for s in items:
            prio = "Critical" if any(k in s for k in ["SEC-FIND-01", "SEC-FIND-02", "SEC-FIND-03", "SEC-FIND-04", "alg:none", "$ne:", "<script>", "onerror", "No .env"]) else "High"
            sev = prio
            auto = "Automated" if any(k in s for k in ["Static", "Zero ", "No ", "npm audit", "Trivy", ".gitignore", "CORS", "X-Content", "dangerously", "eval", "localStorage"]) else "Automatable"
            if any(k in s for k in ["MobSF", "history", "monitoring", "audit-logged", "documented", "evaluated", "policy", "strategy", "HSTS", "TLS 1.2"]):
                auto = "Manual"
            sc.append((
                s,
                f"Execute controlled security check against {tgt} in local/staging environment.",
                "Safe synthetic test payload (non-destructive)",
                f"Control holds per {owasp} guidance; record concrete evidence.",
                prio,
                sev,
                auto,
                f"{owasp} | Target: {tgt}",
            ))
        groups.append((mod, f"Security ({owasp})", pre, tgt, "Automatable", sc))
    return _make_cases("SEC", "Security (Web/API/Mobile)", groups)


# ---------------------------------------------------------------------------
# 4. LOAD & PERFORMANCE TESTING (300 cases — k6 + Browser Web Vitals)
# ---------------------------------------------------------------------------
def build_performance_cases():
    # 20 performance domains x 15 gradual/realistic Local Spike scenarios
    domains = [
        ("Health & Smoke Latency", "Smoke", "GET /ping", "k6-smoke.js", "1-5 VUs", [
            "Baseline GET /ping latency at 1 VU (p95 < 50ms)",
            "Warm-up GET /ping at 5 VUs for 30s (0% error)",
            "Cold-start first request latency after server boot",
            "Repeated keep-alive connection reuse latency",
            "New TLS/TCP connection setup overhead",
            "Burst of 10 concurrent /ping requests",
            "Ping latency while idle MongoDB connected",
            "Ping latency during background tournament read",
            "Response payload byte size check (< 100 bytes)",
            "Memory stability across 500 sequential pings",
            "Event-loop lag during 20 rps pings",
            "Time-to-first-byte (TTFB) consistency",
            "Latency variance (p99 - p50 spread)",
            "Graceful recovery after brief pause",
            "Baseline CPU utilization measurement at 5 VUs",
        ]),
        ("User Login Load", "Load", "POST /api/user/login", "k6-load.js", "5-50 VUs", [
            "Login p95 latency at 1 VU (bcrypt baseline)",
            "Login throughput at 5 concurrent VUs",
            "Login throughput at 10 concurrent VUs",
            "Login throughput at 25 concurrent VUs",
            "Login throughput at 50 concurrent VUs (ramp)",
            "CPU utilization curve under bcrypt hashing",
            "Invalid password login latency vs valid login",
            "Non-existent user login latency comparison",
            "Sustained 10 login/s for 2 minutes",
            "Login error rate threshold (< 1% at 25 VUs)",
            "JWT signing overhead benchmark (ms/token)",
            "Event-loop blocking measurement during bcrypt",
            "Concurrent login with same synthetic test user",
            "Memory footprint during 500 logins",
            "Recovery latency 30s after login burst",
        ]),
        ("Registration Load", "Load", "POST /api/user/register", "k6-load.js", "2-30 VUs", [
            "Single registration baseline latency",
            "5 concurrent unique user registrations",
            "10 concurrent unique user registrations",
            "20 concurrent unique user registrations",
            "30 concurrent unique user registrations",
            "Duplicate email conflict handling under 10 VUs (409)",
            "Unique email index lookup time in MongoDB",
            "Bcrypt salt + hash CPU cost per signup",
            "Payload validation rejection latency (400)",
            "Signup + immediate login end-to-end latency",
            "Database write throughput (docs/sec)",
            "Connection pool wait time during burst",
            "Response size consistency check",
            "Memory usage stability during 200 signups",
            "Post-burst cleanup & DB size impact review",
        ]),
        ("User Dashboard API", "Load", "GET /api/user/userdashboard", "k6-load.js", "10-100 VUs", [
            "Dashboard baseline latency (user without team)",
            "Dashboard baseline latency (user with 6-member team)",
            "Populate cost on captain + members subqueries",
            "10 VUs sustained dashboard read for 1 min",
            "25 VUs sustained dashboard read for 1 min",
            "50 VUs sustained dashboard read for 1 min",
            "100 VUs gradual ramp dashboard read",
            "JWT verification overhead per request",
            "Response JSON size with populated members",
            "MongoDB explain plan check on email lookup index",
            "MongoDB explain plan check on team $or query",
            "Cache-read latency comparison vs DB read",
            "Error rate at 100 VUs (< 1% target)",
            "p99 latency target (< 500ms at 50 VUs)",
            "Throughput max rps before saturation",
        ]),
        ("Profile Update & Upload", "Load", "PUT /api/user/edit, POST /api/user/profile", "k6-load.js", "5-25 VUs", [
            "PUT /api/user/edit baseline latency at 1 VU",
            "PUT /api/user/edit at 10 concurrent VUs",
            "PUT /api/user/edit at 25 concurrent VUs",
            "Concurrent profile edits by distinct users",
            "Profile photo upload latency with 50 KB PNG",
            "Profile photo upload latency with 500 KB JPEG",
            "Profile photo upload latency with 2 MB JPEG",
            "Multer memoryStorage RAM spike at 5 uploads",
            "Multer memoryStorage RAM spike at 10 uploads",
            "Cloudinary upload round-trip duration breakdown",
            "Edit + dashboard read consistency latency",
            "Concurrent edit + photo upload same user",
            "Validation error response latency (400)",
            "Error rate check under slow upload simulation",
            "Garbage collection recovery post-upload burst",
        ]),
        ("Tournaments Read & Write", "Load", "GET /tournamentlist, POST/DELETE /tournament/*", "k6-load.js", "10-100 VUs", [
            "GET tournamentlist latency with 2 docs",
            "GET tournamentlist latency with 50 docs",
            "GET tournamentlist latency with 200 docs",
            "GET tournamentlist at 25 VUs sustained",
            "GET tournamentlist at 50 VUs sustained",
            "GET tournamentlist at 100 VUs ramp",
            "Response payload size scaling with doc count",
            "POST create Free tournament baseline latency",
            "POST create Paid tournament with 200 KB QR",
            "5 concurrent tournament creations",
            "DELETE tournament latency under read load",
            "Read-after-write consistency timing",
            "JSON serialization time at 200 tournaments",
            "Error rate during mixed 80% read / 20% write",
            "p95 latency target (< 300ms for reads)",
        ]),
        ("Tournament Registration", "Load", "POST /api/reg/tournament/register", "k6-load.js", "5-50 VUs", [
            "Free tournament register baseline latency",
            "Paid tournament register with 200 KB screenshot",
            "Paid tournament register with 1 MB screenshot",
            "5 concurrent distinct teams registering",
            "15 concurrent distinct teams registering",
            "30 concurrent distinct teams registering",
            "Race test: 2 requests same (tournamentName, teamName)",
            "Unique compound index enforcement latency (409)",
            "GET /api/owner/registerdteam with 50 regs",
            "GET /api/owner/registerdteam with 500 regs",
            "Memory footprint during concurrent screenshot uploads",
            "Throughput limit for multipart registrations",
            "Error rate check under burst (target < 1%)",
            "DB write lock contention check",
            "Cleanup & count accuracy after burst",
        ]),
        ("Matches & Live Scoring", "Load", "GET/POST/PUT /api/owner/match*", "k6-load.js", "10-100 VUs", [
            "GET /api/owner/matches latency with 10 matches",
            "GET /api/owner/matches latency with 100 matches",
            "GET /api/owner/matches latency with 500 matches",
            "GET /api/owner/matches at 25 VUs",
            "GET /api/owner/matches at 50 VUs",
            "GET /api/owner/matches at 100 VUs",
            "GET /api/owner/match/:id single doc lookup",
            "POST /api/owner/match baseline creation latency",
            "PUT /api/owner/match/:id score update latency",
            "5 concurrent score updates on distinct matches",
            "20 concurrent score updates during peak event",
            "Race test: simultaneous score updates same match",
            "Read latency while admin updates scores continuously",
            "Payload size check at 500 match records",
            "p99 latency target (< 400ms at 50 VUs)",
        ]),
        ("Teams Lifecycle Load", "Load", "/api/team/* & /api/owner/teamlist", "k6-load.js", "5-50 VUs", [
            "GET /api/owner/teamlist with 10 teams",
            "GET /api/owner/teamlist with 100 teams",
            "GET /api/owner/teamlist with 500 teams",
            "GET /api/team/:teamId populated lookup latency",
            "POST /api/team/create baseline latency",
            "10 concurrent unique team creations",
            "POST /api/team/join/:id baseline latency",
            "Race test: 10 users joining 1 slot left (max 6)",
            "POST /api/team/leave/:id baseline latency",
            "Concurrent join + leave churn on one team",
            "Unique teamName index rejection latency",
            "Mixed team read/write workflow at 25 VUs",
            "Memory stability under 500 team reads",
            "Connection reuse efficiency check",
            "Error rate under contention (expected clean 400s)",
        ]),
        ("Fan Voting Burst", "Spike", "POST /api/voted/vote", "k6-stress-spike.js", "10-100 VUs", [
            "Single vote + aggregation pipeline baseline",
            "Aggregation latency with 100 votes in DB",
            "Aggregation latency with 1,000 votes in DB",
            "Aggregation latency with 5,000 votes in DB",
            "10 concurrent distinct users voting",
            "25 concurrent distinct users voting",
            "50 concurrent distinct users voting",
            "100 VUs spike at voting closing minute",
            "Same user rapid repeat vote upsert latency",
            "MongoDB group/count CPU cost per vote",
            "Percentage calculation accuracy under concurrency",
            "Error rate during spike (< 2%)",
            "Recovery time back to baseline p95",
            "Total vote count consistency post-spike",
            "DB index usage verification on Vote.user",
        ]),
        ("Gallery Media Load", "Load", "GET /api/gallery/images, POST /upload", "k6-load.js", "5-50 VUs", [
            "GET /api/gallery/images with 10 items",
            "GET /api/gallery/images with 100 items",
            "GET /api/gallery/images with 500 items",
            "GET images at 25 VUs sustained",
            "GET images at 50 VUs sustained",
            "POST upload 50 KB image baseline",
            "POST upload 500 KB image baseline",
            "POST upload 2 MB image baseline",
            "5 concurrent image uploads memory peak",
            "Browser LCP on Gallery with 20 thumbnails",
            "Browser memory footprint with 50 images",
            "Lightbox modal open latency (< 100ms)",
            "Lazy-loading assessment for large galleries",
            "Throughput limit on upload endpoint",
            "Error rate under slow network simulation",
        ]),
        ("Admin Dashboard & Reports", "Load", "GET /api/owner/userCount & lists", "k6-load.js", "5-50 VUs", [
            "GET /api/owner/userCount baseline latency",
            "userCount at 25 concurrent VUs",
            "estimatedDocumentCount() vs countDocuments() check",
            "GET /api/owner/userlist with 100 users",
            "GET /api/owner/userlist with 1,000 users",
            "GET /api/owner/userlist with 5,000 users (pagination check)",
            "Admin login latency under concurrent dashboard load",
            "Combined 4-list admin page load simulation",
            "Memory spike serializing 5,000 user JSON docs",
            "Response compression check (gzip/brotli)",
            "p95 latency for admin count card (< 150ms)",
            "Database CPU utilization during admin exports",
            "Payload size warning check (> 1 MB JSON)",
            "Concurrent admin + 50 user reads mix",
            "Recovery after heavy admin list read",
        ]),
        ("Stress Testing", "Stress", "Mixed API endpoints", "k6-stress-spike.js", "10-150 VUs", [
            "Gradual step-up: 10 -> 25 VUs (2 min each)",
            "Gradual step-up: 25 -> 50 VUs (2 min each)",
            "Gradual step-up: 50 -> 75 VUs (2 min each)",
            "Gradual step-up: 75 -> 100 VUs (2 min each)",
            "Controlled ceiling test: 100 -> 150 VUs",
            "Identify breaking-point VU count where p95 > 1s",
            "Identify VU count where error rate > 5%",
            "CPU saturation profiling on Node.js process",
            "RAM growth profiling on Node.js heap",
            "MongoDB connection pool exhaustion threshold",
            "File descriptor / socket limit monitoring",
            "Response degradation curve (p50, p90, p95, p99)",
            "Graceful timeout behavior under overload",
            "Zero server crash / unhandled rejection under stress",
            "Automatic recovery within 60s after step-down",
        ]),
        ("Spike Testing", "Spike", "Tournament launch traffic", "k6-stress-spike.js", "5 -> 100 -> 5 VUs", [
            "Instant jump 5 -> 50 VUs on /tournamentlist",
            "Instant jump 5 -> 100 VUs on /tournamentlist",
            "Instant jump 5 -> 75 VUs on /matches",
            "Instant jump 5 -> 50 VUs on /userdashboard",
            "Hold 100 VU spike for 30s and measure errors",
            "Post-spike drop to 5 VUs recovery time",
            "Cold server hit by immediate 30 VU burst",
            "Double-wave spike (5->60->5->60->5)",
            "Memory leak check across repeated spikes",
            "TCP TIME_WAIT socket buildup check",
            "MongoDB queue depth during spike",
            "Event-loop delay peak during spike",
            "Auth endpoint spike (5 -> 40 VUs)",
            "Mixed read/vote spike (5 -> 80 VUs)",
            "Verify zero data corruption post-spike",
        ]),
        ("Endurance / Soak Testing", "Soak", "Steady local load", "k6-soak.js", "15-25 VUs", [
            "15-minute soak at 15 VUs mixed reads",
            "30-minute soak at 20 VUs mixed user journey",
            "60-minute soak memory leak check (RSS slope)",
            "Node.js heapUsed trend over 30 minutes",
            "MongoDB active connections count stability",
            "GC pause duration trend over 30 minutes",
            "p95 latency drift (minute 5 vs minute 30)",
            "Zero cumulative socket/handle leaks",
            "Log file disk usage growth check",
            "Token expiry edge behavior during long soak",
            "Repeated team join/leave churn stability",
            "Periodic upload + cleanup memory check",
            "CPU temperature / steady-state utilization",
            "Error rate stability (< 0.5% over duration)",
            "Clean shutdown with zero hanging timers",
        ]),
        ("Database Query Performance", "Database", "MongoDB local/staging", "Mongoose queries", "Explain plans", [
            "COLLSCAN vs IXSCAN on User.findOne({ email })",
            "Index check on Team.findOne({ $or: [captain, members] })",
            "Index check on Team.teamName unique index",
            "Index check on TournamentRegister compound index",
            "Index check on Vote.user unique index",
            "Index check on Gallery.user index",
            "Missing index review on Match.status / tournamentName",
            "Missing index review on Tournament.name (used by DELETE)",
            "Average query execution time (< 20ms target)",
            "Slow query log inspection (> 100ms)",
            "Write concern latency impact review",
            "Mongoose lean() read speedup comparison",
            "Projection overhead (excluding password field)",
            "Population N+1 check in dashboard & team detail",
            "Document size growth check on Team.members / embedded fields",
        ]),
        ("Web Frontend Core Web Vitals", "Frontend Perf", "Playwright + Vite preview", "web-perf-audit.mjs", "Browser", [
            "Splash / First Contentful Paint (FCP < 1.2s)",
            "Login /login LCP (< 2.0s)",
            "Login /login Cumulative Layout Shift (CLS < 0.1)",
            "Home /home render time after API response",
            "Home /home JS bundle size (gzip < 120 kB)",
            "CSS bundle size (gzip < 15 kB)",
            "Tournaments page render with 50 cards",
            "Matches filter toggle interaction latency (< 100ms)",
            "Gallery grid render with 30 thumbnails",
            "AdminPanel modal open time (< 100ms)",
            "DOM node count check on /tournaments (< 1500)",
            "Long JavaScript tasks check (> 50ms)",
            "Total Blocking Time (TBT < 200ms)",
            "React route transition speed (/home -> /matches)",
            "Browser heap memory after navigating all routes",
        ]),
        ("Mobile App Performance", "Mobile Perf", "Android emulator / Profiler", "com.example.localspike", "Device", [
            "Cold start time (adb am start -W TotalTime)",
            "Warm start time (< 700ms target)",
            "Frame rendering jank on Tournaments RecyclerView",
            "Frame rendering jank on Matches RecyclerView",
            "Frame rendering jank on Gallery 3-col Grid",
            "Peak RAM usage during normal user journey",
            "RAM usage after loading 50 gallery images (Glide)",
            "APK release size measurement (with/without R8)",
            "Battery drain profile during 10-min browsing",
            "Network payload bytes for full user journey",
            "UI thread blocking check (StrictMode violations)",
            "OkHttp connection reuse across sequential calls",
            "ANR-free check under throttled 3G network",
            "Startup CPU spike duration",
            "Memory leak check via LeakCanary / Profiler",
        ]),
        ("Payload & Compression", "Scalability", "HTTP payloads", "Express + Vite", "Bytes", [
            "Enable gzip/brotli compression on JSON responses",
            "Compare raw vs gzip size on /tournamentlist (200 docs)",
            "Compare raw vs gzip size on /userlist (500 docs)",
            "Verify Vite production JS minification active",
            "Verify tree-shaking removes unused Lucide icons",
            "Large 500 KB JSON body handling latency",
            "1 MB JSON body rejected gracefully with 413",
            "Multipart 500 KB image throughput",
            "Multipart 5 MB image throughput/timeout",
            "Static asset HTTP cache headers on dist/assets/*",
            "Index.html no-cache header check for deployments",
            "QR code image size check (avoid huge raw PNG)",
            "Pagination recommendation impact on payload",
            "Font loading overhead (Roboto Google Fonts)",
            "JSON empty field omission savings assessment",
        ]),
        ("Recovery & Scalability", "Scalability", "Controlled failover", "Full Stack", "Horizontal/Vertical", [
            "Recovery after MongoDB brief disconnect/reconnect",
            "Recovery after backend process restart",
            "Zero lost writes for acknowledged registrations",
            "Behavior when Cloudinary times out (5s/15s)",
            "Connection pool warmup after restart",
            "Stateless JWT enables multi-instance horizontal scale",
            "Single-instance Node vertical scaling benchmark",
            "Graceful SIGTERM shutdown drains in-flight requests",
            "Health check /ping latency during shutdown",
            "Backpressure behavior at 100 queued requests",
            "Time to stabilize p95 after 100 VU burst",
            "Duplicate retry safety (idempotency review)",
            "Error rate resets to 0% post-recovery",
            "Client retry UX after transient 503",
            "Capacity planning estimate (VUs vs registered users)",
        ]),
    ]
    groups = []
    for mod, ptype, tgt, script, vu, items in domains:
        sc = []
        for s in items:
            prio = "High" if ptype in ("Smoke", "Load", "Stress", "Spike") and any(k in s for k in ["Baseline", "p95", "10", "25", "50", "Race", "breaking"]) else "Medium"
            sev = "High" if any(k in s for k in ["crash", "exhaustion", "leak", "Race", "breaking", "OOM", "error rate > 5%"]) else "Medium"
            auto = "Automated" if script in ("k6-smoke.js", "k6-load.js", "k6-stress-spike.js", "k6-soak.js", "web-perf-audit.mjs") and "Explain" not in s and "leak" not in s else "Automatable"
            if ptype in ("Mobile Perf", "Database") or "Cloudinary" in s or "horizontal" in s:
                auto = "Manual"
            sc.append((
                s,
                f"Run {script} against local/staging target ({tgt}) using controlled {vu} profile.",
                f"Profile: {vu} (simulated VUs, not real registered users)",
                "Meets documented SLA threshold with zero crashes and clean telemetry.",
                prio,
                sev,
                auto,
                f"Script: testing/performance/scripts/{script}",
            ))
        groups.append((mod, f"Performance ({ptype})", "Dedicated local/staging environment", tgt, "Automatable", sc))
    return _make_cases("PERF", "Backend/Web/Mobile", groups)


def style_case_sheet(ws, rows):
    ws.append(HEADERS)
    header_fill = PatternFill("solid", fgColor="1E293B")
    header_font = Font(bold=True, color="FFFFFF", size=11, name="Calibri")
    thin = Side(border_style="thin", color="CBD5E1")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    for col_idx in range(1, len(HEADERS) + 1):
        c = ws.cell(row=1, column=col_idx)
        c.fill = header_fill
        c.font = header_font
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = border
    ws.row_dimensions[1].height = 28

    zebra_fill = PatternFill("solid", fgColor="F8FAFC")
    body_font = Font(size=10, name="Calibri", color="0F172A")
    center_cols = {1, 2, 4, 11, 12, 13, 14}

    for r_idx, row in enumerate(rows, start=2):
        ws.append(row)
        ws.row_dimensions[r_idx].height = 36
        for c_idx in range(1, len(HEADERS) + 1):
            c = ws.cell(row=r_idx, column=c_idx)
            c.font = body_font
            c.border = border
            if r_idx % 2 == 1:
                c.fill = zebra_fill
            c.alignment = Alignment(
                horizontal="center" if c_idx in center_cols else "left",
                vertical="center",
                wrap_text=True,
            )

    widths = [13, 22, 24, 20, 44, 28, 42, 26, 40, 24, 16, 12, 12, 16, 30, 28]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:P{len(rows) + 1}"

    # Data validation dropdowns
    max_r = len(rows) + 1
    dv_status = DataValidation(type="list", formula1='"Not Executed,Passed,Failed,Blocked,Skipped"', allow_blank=False)
    dv_prio = DataValidation(type="list", formula1='"Critical,High,Medium,Low"', allow_blank=False)
    dv_sev = DataValidation(type="list", formula1='"Critical,High,Medium,Low"', allow_blank=False)
    ws.add_data_validation(dv_status)
    ws.add_data_validation(dv_prio)
    ws.add_data_validation(dv_sev)
    dv_status.add(f"K2:K{max_r}")
    dv_prio.add(f"L2:L{max_r}")
    dv_sev.add(f"M2:M{max_r}")

    # Conditional formatting
    status_rules = [
        ("Passed", "DCFCE7", "166534"),
        ("Failed", "FEE2E2", "991B1B"),
        ("Blocked", "FEF3C7", "92400E"),
        ("Skipped", "E0F2FE", "075985"),
        ("Not Executed", "E2E8F0", "334155"),
    ]
    for val, bg, fg in status_rules:
        ws.conditional_formatting.add(
            f"K2:K{max_r}",
            CellIsRule(operator="equal", formula=[f'"{val}"'], fill=PatternFill("solid", fgColor=bg), font=Font(color=fg, bold=True)),
        )

    sev_rules = [
        ("Critical", "FEE2E2", "991B1B"),
        ("High", "FFEDD5", "9A3412"),
        ("Medium", "FEF9C3", "854D0E"),
        ("Low", "DCFCE7", "166534"),
    ]
    for rng in (f"L2:L{max_r}", f"M2:M{max_r}"):
        for val, bg, fg in sev_rules:
            ws.conditional_formatting.add(
                rng,
                CellIsRule(operator="equal", formula=[f'"{val}"'], fill=PatternFill("solid", fgColor=bg), font=Font(color=fg, bold=True)),
            )


def build_dashboard(ws, sheet_names):
    ws.views.sheetView[0].showGridLines = False
    navy = PatternFill("solid", fgColor="0F172A")
    slate = PatternFill("solid", fgColor="1E293B")
    card_bg = PatternFill("solid", fgColor="F1F5F9")
    accent = PatternFill("solid", fgColor="6750A4")
    thin = Side(border_style="thin", color="CBD5E1")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)

    # Banner
    ws.merge_cells("A1:I2")
    title = ws["A1"]
    title.value = "LOCAL SPIKE — COMPLETE SOFTWARE TESTING SUITE DASHBOARD"
    title.fill = navy
    title.font = Font(bold=True, size=18, color="FFFFFF", name="Calibri")
    title.alignment = Alignment(horizontal="center", vertical="center")

    ws.merge_cells("A3:I3")
    sub = ws["A3"]
    sub.value = "Formula-driven summary across Mobile, Website, Security, and Load & Performance (1,200 Unique Test Cases)"
    sub.fill = accent
    sub.font = Font(italic=True, size=11, color="FFFFFF", name="Calibri")
    sub.alignment = Alignment(horizontal="center", vertical="center")
    ws.row_dimensions[3].height = 22

    # Category Summary Table
    headers = ["Test Category", "Sheet Name", "Total Cases", "Executed", "Passed", "Failed", "Blocked", "Not Executed", "Pass %"]
    start_row = 5
    for idx, h in enumerate(headers, start=1):
        c = ws.cell(row=start_row, column=idx, value=h)
        c.fill = slate
        c.font = Font(bold=True, color="FFFFFF", size=11)
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.border = border
    ws.row_dimensions[start_row].height = 26

    display_names = ["Mobile Application", "Website (React/Vite)", "Security & OWASP", "Load & Performance"]
    for i, (disp, sname) in enumerate(zip(display_names, sheet_names), start=1):
        r = start_row + i
        q = f"'{sname}'"
        ws.cell(row=r, column=1, value=disp).alignment = Alignment(horizontal="left", vertical="center")
        ws.cell(row=r, column=2, value=sname).alignment = Alignment(horizontal="left", vertical="center")
        ws.cell(row=r, column=3, value=f"=COUNTA({q}!A2:A301)")
        ws.cell(row=r, column=4, value=f'=C{r}-H{r}')
        ws.cell(row=r, column=5, value=f'=COUNTIF({q}!K2:K301,"Passed")')
        ws.cell(row=r, column=6, value=f'=COUNTIF({q}!K2:K301,"Failed")')
        ws.cell(row=r, column=7, value=f'=COUNTIF({q}!K2:K301,"Blocked")')
        ws.cell(row=r, column=8, value=f'=COUNTIF({q}!K2:K301,"Not Executed")')
        ws.cell(row=r, column=9, value=f'=IF(D{r}=0,0,E{r}/D{r})')
        ws.cell(row=r, column=9).number_format = "0.0%"
        for col in range(1, 10):
            cell = ws.cell(row=r, column=col)
            cell.border = border
            if col >= 3:
                cell.alignment = Alignment(horizontal="center", vertical="center")
        ws.row_dimensions[r].height = 23

    # Totals row
    tr = start_row + 5
    ws.cell(row=tr, column=1, value="TOTAL").font = Font(bold=True)
    ws.cell(row=tr, column=2, value="All 4 Suites").font = Font(bold=True)
    for col, col_l in [(3, "C"), (4, "D"), (5, "E"), (6, "F"), (7, "G"), (8, "H")]:
        c = ws.cell(row=tr, column=col, value=f"=SUM({col_l}6:{col_l}9)")
        c.font = Font(bold=True)
        c.alignment = Alignment(horizontal="center", vertical="center")
    pcell = ws.cell(row=tr, column=9, value=f"=IF(D{tr}=0,0,E{tr}/D{tr})")
    pcell.font = Font(bold=True)
    pcell.number_format = "0.0%"
    pcell.alignment = Alignment(horizontal="center", vertical="center")
    for col in range(1, 10):
        c = ws.cell(row=tr, column=col)
        c.fill = card_bg
        c.border = border
    ws.row_dimensions[tr].height = 25

    # Progress & Automation Breakdown
    ws.cell(row=12, column=1, value="Execution Progress %").font = Font(bold=True)
    prog = ws.cell(row=12, column=2, value="=IF(C10=0,0,D10/C10)")
    prog.number_format = "0.0%"
    prog.font = Font(bold=True, size=12, color="6750A4")
    prog.alignment = Alignment(horizontal="center")

    # Priority breakdown
    pr_row = 14
    ws.cell(row=pr_row, column=1, value="Priority Breakdown").fill = slate
    ws.cell(row=pr_row, column=1).font = Font(bold=True, color="FFFFFF")
    ws.cell(row=pr_row, column=2, value="Count").fill = slate
    ws.cell(row=pr_row, column=2).font = Font(bold=True, color="FFFFFF")
    for i, level in enumerate(["Critical", "High", "Medium", "Low"], start=1):
        rr = pr_row + i
        ws.cell(row=rr, column=1, value=level).border = border
        formula = "+".join(f'COUNTIF(\'{sn}\'!L2:L301,"{level}")' for sn in sheet_names)
        c = ws.cell(row=rr, column=2, value=f"={formula}")
        c.border = border
        c.alignment = Alignment(horizontal="center")

    # Automation Status breakdown
    au_col = 4
    ws.cell(row=pr_row, column=au_col, value="Automation Status").fill = slate
    ws.cell(row=pr_row, column=au_col).font = Font(bold=True, color="FFFFFF")
    ws.cell(row=pr_row, column=au_col + 1, value="Count").fill = slate
    ws.cell(row=pr_row, column=au_col + 1).font = Font(bold=True, color="FFFFFF")
    for i, level in enumerate(["Automated", "Automatable", "Manual"], start=1):
        rr = pr_row + i
        ws.cell(row=rr, column=au_col, value=level).border = border
        formula = "+".join(f'COUNTIF(\'{sn}\'!N2:N301,"{level}")' for sn in sheet_names)
        c = ws.cell(row=rr, column=au_col + 1, value=f"={formula}")
        c.border = border
        c.alignment = Alignment(horizontal="center")

    # Chart: Total vs Executed vs Passed vs Not Executed
    chart = BarChart()
    chart.type = "col"
    chart.title = "Test Cases by Category"
    chart.y_axis.title = "Count"
    chart.x_axis.title = "Suite"
    data = Reference(ws, min_col=3, max_col=5, min_row=5, max_row=9)
    cats = Reference(ws, min_col=1, min_row=6, max_row=9)
    chart.add_data(data, titles_from_data=True)
    chart.set_categories(cats)
    chart.width = 22
    chart.height = 10
    ws.add_chart(chart, "A21")

    col_widths = [24, 30, 14, 12, 12, 12, 12, 15, 12]
    for i, w in enumerate(col_widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w


def write_csv(path, rows):
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(HEADERS)
        writer.writerows(rows)


def main():
    mobile = build_mobile_cases()
    website = build_website_cases()
    security = build_security_cases()
    perf = build_performance_cases()

    all_ids = [r[0] for r in mobile + website + security + perf]
    assert len(all_ids) == 1200, f"Expected 1200 total, got {len(all_ids)}"
    assert len(set(all_ids)) == 1200, "Duplicate Test Case IDs detected!"

    wb = Workbook()
    # Remove default sheet after adding named sheets
    ws_mob = wb.active
    ws_mob.title = "Mobile Application Testing"
    style_case_sheet(ws_mob, mobile)

    ws_web = wb.create_sheet("Website Testing")
    style_case_sheet(ws_web, website)

    ws_sec = wb.create_sheet("Security Testing")
    style_case_sheet(ws_sec, security)

    ws_perf = wb.create_sheet("Load and Performance Testing")
    style_case_sheet(ws_perf, perf)

    ws_dash = wb.create_sheet("Summary Dashboard")
    build_dashboard(ws_dash, [
        "Mobile Application Testing",
        "Website Testing",
        "Security Testing",
        "Load and Performance Testing",
    ])

    xlsx_path = OUT_DIR / "Complete_Software_Testing_Suite.xlsx"
    wb.save(xlsx_path)

    write_csv(OUT_DIR / "mobile_test_cases.csv", mobile)
    write_csv(OUT_DIR / "website_test_cases.csv", website)
    write_csv(OUT_DIR / "security_test_cases.csv", security)
    write_csv(OUT_DIR / "performance_test_cases.csv", perf)

    def count_auto(rows):
        out = {"Automated": 0, "Automatable": 0, "Manual": 0}
        for r in rows:
            out[r[13]] = out.get(r[13], 0) + 1
        return out

    meta = {
        "total": len(all_ids),
        "worksheets": wb.sheetnames,
        "categories": {
            "mobile": {"count": len(mobile), "ids": "MOB-001..MOB-300", "automation": count_auto(mobile)},
            "website": {"count": len(website), "ids": "WEB-001..WEB-300", "automation": count_auto(website)},
            "security": {"count": len(security), "ids": "SEC-001..SEC-300", "automation": count_auto(security)},
            "performance": {"count": len(perf), "ids": "PERF-001..PERF-300", "automation": count_auto(perf)},
        },
        "initial_status": "Not Executed",
    }
    (OUT_DIR / "summary_metadata.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(json.dumps(meta, indent=2))


if __name__ == "__main__":
    main()
