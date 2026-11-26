const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

// Run using node --test progress.test.js

// Extract functions from progress.js
const source = fs.readFileSync(__dirname + "/progress.js", "utf8");

const dateKeyCode = source.slice(
    source.indexOf("function dateKey("),
    source.indexOf("function parseWorkoutDate(")
);

const streakCode = source.slice(
    source.indexOf("function calculateStreaks("),
    source.indexOf("const streaks = calculateStreaks(")
);

// Create a test environment with a fixed date
function setup() {
    const context = {
        today: new Date(2026, 10, 26)
    };
    vm.createContext(context);
    vm.runInContext(dateKeyCode + streakCode, context);
    return context;
}

// Create sample workouts
function makeWorkouts(...days) {
    return days.map(day => ({
        parsedDate: new Date(2026, 10, day)
    }));
}

test("No workouts", () => {
    const app = setup();
    const result = app.calculateStreaks([]);
    assert.equal(result.current, 0);
    assert.equal(result.longest, 0);
});

test("Consecutive workout days", () => {
    const app = setup();
    const result = app.calculateStreaks(makeWorkouts(24, 25, 26));
    assert.equal(result.current, 3);
    assert.equal(result.longest, 3);
});

test("Streak ending yesterday", () => {
    const app = setup();
    const result = app.calculateStreaks(makeWorkouts(24, 25));
    assert.equal(result.current, 2);
    assert.equal(result.longest, 2);
});

test("Broken workout streak", () => {
    const app = setup();
    const result = app.calculateStreaks(makeWorkouts(21, 22, 23));
    assert.equal(result.current, 0);
    assert.equal(result.longest, 3);
});

test("Multiple workouts on the same day", () => {
    const app = setup();
    const result = app.calculateStreaks(makeWorkouts(25, 26, 26));
    assert.equal(result.current, 2);
    assert.equal(result.longest, 2);
});