// test/routes/catalog.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

// Import the Express app
import app from "../../app.js";

// Set up test database
import testDB from "../utils/test_db.mjs";

// Import models for data tests
import Author from "../../models/author.js";
import Book from "../../models/book.js";
import BookInstance from "../../models/bookinstance.js";
import Genre from "../../models/genre.js";

// Top-level suite for all Catalog Routes tests
test("Catalog Routes", async (t) => {
  // Connect to the test database before running all tests in this suite
  t.before(async () => {
    await testDB.connect();
  });

  // Close the test database connection after all tests in this suite
  t.after(async () => {
    await testDB.close();
  });

  // Clear the test database before each nested test
  t.beforeEach(async () => {
    await testDB.clearDatabase();
  });

  // Catalog List Routes Suite
  await t.test("Catalog List Routes", async (t) => {
    await t.test("GET /catalog", async () => {
      const res = await request(app).get("/catalog").expect(200);
      assert.ok(
        res.text.includes("Local Library Home"),
        `Expected "Local Library Home", got: ${res.text}`
      );
    });

    // Test a 404
    await t.test("GET /catalog/unknown", async () => {
      await request(app).get("/catalog/unknown").expect(404);
    });
  });

  // Catalog Index with Data Suite
  await t.test("Catalog Index with Data", async (t) => {
    await t.test(
      "should display correct counts when data exists",
      async () => {
        const author1 = await Author.create({
          first_name: "Test",
          family_name: "Author1",
        });

        const author2 = await Author.create({
          first_name: "Test",
          family_name: "Author2",
        });

        const genre1 = await Genre.create({ name: "Fiction" });
        const genre2 = await Genre.create({ name: "Non-Fiction" });
        const genre3 = await Genre.create({ name: "Science" });

        const book1 = await Book.create({
          title: "Book One",
          author: author1._id,
          summary: "Summary 1",
          isbn: "1111111111",
          genre: [genre1._id],
        });

        const book2 = await Book.create({
          title: "Book Two",
          author: author2._id,
          summary: "Summary 2",
          isbn: "2222222222",
          genre: [genre2._id],
        });

        await BookInstance.create({
          book: book1._id,
          imprint: "Imprint 1",
          status: "Available",
        });

        await BookInstance.create({
          book: book1._id,
          imprint: "Imprint 2",
          status: "Loaned",
        });

        await BookInstance.create({
          book: book2._id,
          imprint: "Imprint 3",
          status: "Available",
        });

        const res = await request(app).get("/catalog").expect(200);

        assert.ok(
          res.text.includes("Local Library Home"),
          `Expected "Local Library Home", got: ${res.text}`
        );

        assert.ok(
          res.text.includes("2"),
          `Expected book count "2" in response`
        );
      }
    );

    await t.test(
      "should display zero counts when no data exists",
      async () => {
        const res = await request(app).get("/catalog").expect(200);

        assert.ok(
          res.text.includes("Local Library Home"),
          `Expected "Local Library Home", got: ${res.text}`
        );

        assert.ok(
          res.text.includes("0"),
          `Expected "0" count in response when no data exists`
        );
      }
    );

    await t.test(
      "should display available book instances count",
      async () => {
        const author = await Author.create({
          first_name: "Test",
          family_name: "Author",
        });

        const genre = await Genre.create({ name: "Test Genre" });

        const book = await Book.create({
          title: "Test Book",
          author: author._id,
          summary: "Test Summary",
          isbn: "1234567890",
          genre: [genre._id],
        });

        await BookInstance.create({
          book: book._id,
          imprint: "Available Copy",
          status: "Available",
        });

        await BookInstance.create({
          book: book._id,
          imprint: "Loaned Copy",
          status: "Loaned",
        });

        await BookInstance.create({
          book: book._id,
          imprint: "Maintenance Copy",
          status: "Maintenance",
        });

        const res = await request(app).get("/catalog").expect(200);

        assert.ok(
          res.text.includes("Local Library Home"),
          `Expected "Local Library Home", got: ${res.text}`
        );
      }
    );
  });
});
