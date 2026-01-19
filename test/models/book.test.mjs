// test/models/book.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";

// Set up test database
import testDB from "../utils/test_db.mjs";

// Import models
import Book from "../../models/book.js";
import Author from "../../models/author.js";
import Genre from "../../models/genre.js";

test("Book Model", async (t) => {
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
      const author = await Author.create({
        first_name: "Test",
        family_name: "Author",
      });

      const book = new Book({
        title: "Test Book",
        author: author._id,
        summary: "A test book summary",
        isbn: "1234567890",
      });
      await book.save();

      assert.strictEqual(
        book.url,
        `/catalog/book/${book._id}`,
        `Expected "/catalog/book/${book._id}", got: ${book.url}`
      );
    });
  });

  await t.test("Schema Validation", async (t) => {
    let author;

    t.beforeEach(async () => {
      author = await Author.create({
        first_name: "Test",
        family_name: "Author",
      });
    });

    await t.test("should require title", async () => {
      const book = new Book({
        author: author._id,
        summary: "A summary",
        isbn: "1234567890",
      });

      await assert.rejects(
        async () => await book.validate(),
        /title/,
        "Expected validation error for missing title"
      );
    });

    await t.test("should require author", async () => {
      const book = new Book({
        title: "Test Book",
        summary: "A summary",
        isbn: "1234567890",
      });

      await assert.rejects(
        async () => await book.validate(),
        /author/,
        "Expected validation error for missing author"
      );
    });

    await t.test("should require summary", async () => {
      const book = new Book({
        title: "Test Book",
        author: author._id,
        isbn: "1234567890",
      });

      await assert.rejects(
        async () => await book.validate(),
        /summary/,
        "Expected validation error for missing summary"
      );
    });

    await t.test("should require isbn", async () => {
      const book = new Book({
        title: "Test Book",
        author: author._id,
        summary: "A summary",
      });

      await assert.rejects(
        async () => await book.validate(),
        /isbn/,
        "Expected validation error for missing isbn"
      );
    });

    await t.test("should save valid book", async () => {
      const book = new Book({
        title: "Valid Book",
        author: author._id,
        summary: "A valid summary",
        isbn: "9876543210",
      });

      const saved = await book.save();
      assert.ok(saved._id, "Expected book to have an _id after save");
      assert.strictEqual(saved.title, "Valid Book");
      assert.strictEqual(saved.isbn, "9876543210");
    });

    await t.test("should allow optional genre array", async () => {
      const genre = await Genre.create({ name: "Fiction" });

      const book = new Book({
        title: "Book with Genre",
        author: author._id,
        summary: "A book with genre",
        isbn: "1111111111",
        genre: [genre._id],
      });

      const saved = await book.save();
      assert.strictEqual(saved.genre.length, 1);
      assert.strictEqual(saved.genre[0].toString(), genre._id.toString());
    });

    await t.test("should allow multiple genres", async () => {
      const genre1 = await Genre.create({ name: "Fiction" });
      const genre2 = await Genre.create({ name: "Adventure" });

      const book = new Book({
        title: "Multi-Genre Book",
        author: author._id,
        summary: "A book with multiple genres",
        isbn: "2222222222",
        genre: [genre1._id, genre2._id],
      });

      const saved = await book.save();
      assert.strictEqual(saved.genre.length, 2);
    });

    await t.test("should allow empty genre array", async () => {
      const book = new Book({
        title: "No Genre Book",
        author: author._id,
        summary: "A book without genre",
        isbn: "3333333333",
        genre: [],
      });

      const saved = await book.save();
      assert.strictEqual(saved.genre.length, 0);
    });
  });
});
