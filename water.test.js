const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

// Run the tests using node --test water.test.js

// Read water.js and extract the addWater function for testing
const source = fs.readFileSync(__dirname + "/water.js", "utf8");
const start = source.indexOf("function addWater(");
const end = source.indexOf("function render(", start);
const addWaterCode = source.slice(start, end);

// Create a fresh environment for each test
function setup() {
    const context = {
        entries: [], // Start with an empty water log
        message: { textContent: "" },
        saveCount: 0, // Track how many times entries are saved
        saveEntries: function() {
            context.saveCount++;
        }
    };
    // Run the original addWater function using the test variables
    vm.createContext(context);
    vm.runInContext(addWaterCode, context);
    return context;
}

// Test 1: Check that a valid amount creates an entry and triggers saving
test("Add 250 ml of water", () => {
    const app = setup();
    app.addWater(250);
    assert.equal(app.entries.length, 1);
    assert.equal(app.entries[0].amount, 250);
    assert.equal(app.saveCount, 1);
});

// Test 2: Check that zero is rejected without adding or saving an entry
test("Reject zero water amount", () => {
    const app = setup();
    app.addWater(0);
    assert.equal(app.entries.length, 0);
    assert.equal(app.saveCount, 0);
});

// Test 3: Check that negative amounts cannot be added to the water log
test("Reject negative water amount", () => {
    const app = setup();
    app.addWater(-100);
    assert.equal(app.entries.length, 0);
    assert.equal(app.saveCount, 0);
});

// Test 4: Check that amounts above the 10000 ml limit are rejected
test("Reject amount above 10000 ml", () => {
    const app = setup();
    app.addWater(10001);
    assert.equal(app.entries.length, 0);
    assert.equal(app.saveCount, 0);
});

// Test 5: Check that decimal amounts are rejected because only whole numbers are allowed
test("Reject decimal water amount", () => {
    const app = setup();
    app.addWater(250.5);
    assert.equal(app.entries.length, 0);
    assert.equal(app.saveCount, 0);
});

// Test 6: Check that multiple valid entries are added and saved separately
test("Add multiple water entries", () => {
    const app = setup();
    app.addWater(250);
    app.addWater(500);
    assert.equal(app.entries.length, 2);
    assert.equal(app.entries[0].amount, 250);
    assert.equal(app.entries[1].amount, 500);
    assert.equal(app.saveCount, 2);
});