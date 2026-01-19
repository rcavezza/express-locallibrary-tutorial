// test/models/genre.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";

// Set up test database
import testDB from "../utils/test_db.mjs";

// Import model
import Genre from "../../models/genre.js";

test("Genre Model", async (t) => {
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
    await t.test("url virtual should return correct URL path", async () => {
      const genre = new Genre({
        name: "Science Fiction",
      });
      await genre.save();

      assert.strictEqual(
        genre.url,
        `/catalog/genre/${genre._id}`,
        `Expected "/catalog/genre/${genre._id}", got: ${genre.url}`
      );
    });
  });

  await t.test("Schema Validation", async (t) => {
    await t.test("should require name", async () => {
      const genre = new Genre({});

      await assert.rejects(
        async () => await genre.validate(),
        /name/,
        "Expected validation error for missing name"
      );
    });

    await t.test("should enforce minLength of 3 on name", async () => {
      const genre = new Genre({
        name: "AB",
      });

      await assert.rejects(
        async () => await genre.validate(),
        /name/,
        "Expected validation error for name shorter than 3 characters"
      );
    });

    await t.test("should enforce maxLength of 100 on name", async () => {
      const longName = "a".repeat(101);
      const genre = new Genre({
        name: longName,
      });

      await assert.rejects(
        async () => await genre.validate(),
        /name/,
        "Expected validation error for name exceeding maxLength"
      );
    });

    await t.test("should save valid genre with minimum length name", async () => {
      const genre = new Genre({
        name: "ABC",
      });

      const saved = await genre.save();
      assert.ok(saved._id, "Expected genre to have an _id after save");
      assert.strictEqual(saved.name, "ABC");
    });

    await t.test("should save valid genre", async () => {
      const genre = new Genre({
        name: "Fantasy",
      });

      const saved = await genre.save();
      assert.ok(saved._id, "Expected genre to have an _id after save");
      assert.strictEqual(saved.name, "Fantasy");
    });

    await t.test("should save genre with maximum length name", async () => {
      const maxName = "a".repeat(100);
      const genre = new Genre({
        name: maxName,
      });

      const saved = await genre.save();
      assert.ok(saved._id, "Expected genre to have an _id after save");
      assert.strictEqual(saved.name.length, 100);
    });
  });
});
