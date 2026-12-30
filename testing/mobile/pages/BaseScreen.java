package com.example.localspike.testing.pages;

import static androidx.test.espresso.Espresso.onView;
import static androidx.test.espresso.action.ViewActions.click;
import static androidx.test.espresso.action.ViewActions.closeSoftKeyboard;
import static androidx.test.espresso.action.ViewActions.replaceText;
import static androidx.test.espresso.assertion.ViewAssertions.matches;
import static androidx.test.espresso.matcher.ViewMatchers.isDisplayed;
import static androidx.test.espresso.matcher.ViewMatchers.withId;
import static androidx.test.espresso.matcher.ViewMatchers.withText;

/**
 * Reusable Espresso page helper for Local Spike Android screens.
 * Designed to be copied into app/app/src/androidTest/java/... when running on an Android emulator.
 */
public class BaseScreen {
    protected void typeText(int viewId, String value) {
        onView(withId(viewId)).perform(replaceText(value), closeSoftKeyboard());
    }

    protected void tap(int viewId) {
        onView(withId(viewId)).perform(click());
    }

    protected void assertTextVisible(String text) {
        onView(withText(text)).check(matches(isDisplayed()));
    }
}
