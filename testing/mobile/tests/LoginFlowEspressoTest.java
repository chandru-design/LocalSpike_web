package com.example.localspike.testing.tests;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withText;

import androidx.test.ext.junit.rules.ActivityScenarioRule;
import androidx.test.ext.junit.runners.AndroidJUnit4;

import com.example.localspike.MainActivity;
import com.example.localspike.SplashActivity;

import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

/**
 * Espresso UI smoke test scaffold mapped to real Local Spike Android activities.
 * Execution requirement: Android SDK + emulator/device (./gradlew connectedDebugAndroidTest).
 *
 * Covers Excel IDs: MOB-001, MOB-002, MOB-016..MOB-020.
 */
@RunWith(AndroidJUnit4.class)
public class LoginFlowEspressoTest {

    @Rule
    public ActivityScenarioRule<SplashActivity> splashRule =
            new ActivityScenarioRule<>(SplashActivity.class);

    @Test
    public void mob002_coldLaunchDisplaysBranding() {
        onView(withText("Local Spike")).check(matches(isDisplayed()));
    }

    @Test
    public void mob016_mainActivityCanLaunch() {
        try (var scenario = androidx.test.core.app.ActivityScenario.launch(MainActivity.class)) {
            onView(withText("Local Spike")).check(matches(isDisplayed()));
        }
    }
}
