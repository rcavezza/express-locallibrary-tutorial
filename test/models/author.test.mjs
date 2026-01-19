// test/models/author.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";

// Set up test database
import testDB from "../utils/test_db.mjs";

// Import model
import Author from "../../models/author.js";

test("Author Model", async (t) => {
  t.before(async () => {
    await testDB.connect();
  });

  t.after(async () => {
    await testDB.close();
  });

  t.beforeEach(async () => {
    await testDB.clearDatabase();
  });

  await t.test("Virtual Properties", async (t) => {
    await t.test("name virtual should return 'family_name, first_name'", async () => {
      const author = new Author({
        first_name: "John",
        family_name: "Doe",
      });

      assert.strictEqual(
        author.name,
        "Doe, John",
        `Expected "Doe, John", got: ${author.name}`
      );
    });

    await t.test("url virtual should return correct URL path", async () => {
      const author = new Author({
        first_name: "Jane",
        family_name: "Smith",
      });
      await author.save();

      assert.strictEqual(
        author.url,
        `/catalog/author/${author._id}`,
        `Expected "/catalog/author/${author._id}", got: ${author.url}`
      );
    });

    await t.test("lifespan virtual should return formatted dates", async () => {
      const author = new Author({
        first_name: "Test",
        family_name: "Author",
        date_of_birth: new Date("1920-01-15"),
        date_of_death: new Date("1990-06-20"),
      });

      assert.ok(
        author.lifespan.includes("1920"),
        `Expected lifespan to include birth year, got: ${author.lifespan}`
      );
      assert.ok(
        author.lifespan.includes("1990"),
        `Expected lifespan to include death year, got: ${author.lifespan}`
      );
      assert.ok(
        author.lifespan.includes(" - "),
        `Expected lifespan to include separator, got: ${author.lifespan}`
      );
    });

    await t.test("lifespan virtual should handle missing birth date", async () => {
      const author = new Author({
        first_name: "Test",
        family_name: "Author",
        date_of_death: new Date("1990-06-20"),
      });

      assert.ok(
        author.lifespan.startsWith(" - "),
        `Expected lifespan to start with separator when no birth date, got: ${author.lifespan}`
      );
      assert.ok(
        author.lifespan.includes("1990"),
        `Expected lifespan to include death year, got: ${author.lifespan}`
      );
    });

    await t.test("lifespan virtual should handle missing death date", async () => {
      const author = new Author({
        first_name: "Test",
        family_name: "Author",
        date_of_birth: new Date("1920-01-15"),
      });

      assert.ok(
        author.lifespan.includes("1920"),
        `Expected lifespan to include birth year, got: ${author.lifespan}`
      );
      assert.ok(
        author.lifespan.endsWith(" - "),
        `Expected lifespan to end with separator when no death date, got: ${author.lifespan}`
      );
    });

    await t.test("date_of_birth_yyyy_mm_dd virtual should return ISO date format", async () => {
      const author = new Author({
        first_name: "Test",
        family_name: "Author",
        date_of_birth: new Date("1985-03-25"),
      });

      assert.strictEqual(
        author.date_of_birth_yyyy_mm_dd,
        "1985-03-25",
        `Expected "1985-03-25", got: ${author.date_of_birth_yyyy_mm_dd}`
      );
    });

    await t.test("date_of_death_yyyy_mm_dd virtual should return ISO date format", async () => {
      const author = new Author({
        first_name: "Test",
        family_name: "Author",
        date_of_death: new Date("2020-12-31"),
      });

      assert.strictEqual(
        author.date_of_death_yyyy_mm_dd,
        "2020-12-31",
        `Expected "2020-12-31", got: ${author.date_of_death_yyyy_mm_dd}`
      );
    });
  });

  await t.test("Schema Validation", async (t) => {
    await t.test("should require first_name", async () => {
      const author = new Author({
        family_name: "Doe",
      });

      await assert.rejects(
        async () => await author.validate(),
        /first_name/,
        "Expected validation error for missing first_name"
      );
    });

    await t.test("should require family_name", async () => {
      const author = new Author({
        first_name: "John",
      });

      await assert.rejects(
        async () => await author.validate(),
        /family_name/,
        "Expected validation error for missing family_name"
      );
    });

    await t.test("should save valid author", async () => {
      const author = new Author({
        first_name: "Valid",
        family_name: "Author",
        date_of_birth: new Date("1970-01-01"),
      });

      const saved = await author.save();
      assert.ok(saved._id, "Expected author to have an _id after save");
      assert.strictEqual(saved.first_name, "Valid");
      assert.strictEqual(saved.family_name, "Author");
    });

    await t.test("should enforce maxLength on first_name", async () => {
      const longName = "a".repeat(101);
      const author = new Author({
        first_name: longName,
        family_name: "Author",
      });

      await assert.rejects(
        async () => await author.validate(),
        /first_name/,
        "Expected validation error for first_name exceeding maxLength"
      );
    });

    await t.test("should enforce maxLength on family_name", async () => {
      const longName = "a".repeat(101);
      const author = new Author({
        first_name: "Test",
        family_name: longName,
      });

      await assert.rejects(
        async () => await author.validate(),
        /family_name/,
        "Expected validation error for family_name exceeding maxLength"
      );
    });
  });
});
