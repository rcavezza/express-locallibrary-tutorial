// test/models/bookinstance.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";

// Set up test database
import testDB from "../utils/test_db.mjs";

// Import models
import BookInstance from "../../models/bookinstance.js";
import Book from "../../models/book.js";
import Author from "../../models/author.js";

test("BookInstance Model", async (t) => {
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
    let book;

    t.beforeEach(async () => {
      const author = await Author.create({
        first_name: "Test",
        family_name: "Author",
      });

      book = await Book.create({
        title: "Test Book",
        author: author._id,
        summary: "A test book",
        isbn: "1234567890",
      });
    });

    await t.test("url virtual should return correct URL path", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "Available",
      });
      await bookInstance.save();

      assert.strictEqual(
        bookInstance.url,
        `/catalog/bookinstance/${bookInstance._id}`,
        `Expected "/catalog/bookinstance/${bookInstance._id}", got: ${bookInstance.url}`
      );
    });

    await t.test("due_back_formatted virtual should return formatted date", async () => {
      const testDate = new Date("2025-06-15");
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "Loaned",
        due_back: testDate,
      });

      assert.ok(
        bookInstance.due_back_formatted.includes("2025"),
        `Expected due_back_formatted to include year, got: ${bookInstance.due_back_formatted}`
      );
    });

    await t.test("due_back_yyyy_mm_dd virtual should return ISO date format", async () => {
      const testDate = new Date("2025-06-15");
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "Loaned",
        due_back: testDate,
      });

      assert.strictEqual(
        bookInstance.due_back_yyyy_mm_dd,
        "2025-06-15",
        `Expected "2025-06-15", got: ${bookInstance.due_back_yyyy_mm_dd}`
      );
    });
  });

  await t.test("Schema Validation", async (t) => {
    let book;

    t.beforeEach(async () => {
      const author = await Author.create({
        first_name: "Test",
        family_name: "Author",
      });

      book = await Book.create({
        title: "Test Book",
        author: author._id,
        summary: "A test book",
        isbn: "1234567890",
      });
    });

    await t.test("should require book reference", async () => {
      const bookInstance = new BookInstance({
        imprint: "Test Imprint",
        status: "Available",
      });

      await assert.rejects(
        async () => await bookInstance.validate(),
        /book/,
        "Expected validation error for missing book"
      );
    });

    await t.test("should require imprint", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        status: "Available",
      });

      await assert.rejects(
        async () => await bookInstance.validate(),
        /imprint/,
        "Expected validation error for missing imprint"
      );
    });

    await t.test("should save valid bookinstance", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Valid Imprint",
        status: "Available",
      });

      const saved = await bookInstance.save();
      assert.ok(saved._id, "Expected bookinstance to have an _id after save");
      assert.strictEqual(saved.imprint, "Valid Imprint");
      assert.strictEqual(saved.status, "Available");
    });

    await t.test("should default status to Maintenance", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
      });

      assert.strictEqual(
        bookInstance.status,
        "Maintenance",
        `Expected default status "Maintenance", got: ${bookInstance.status}`
      );
    });

    await t.test("should only allow valid status values", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "InvalidStatus",
      });

      await assert.rejects(
        async () => await bookInstance.validate(),
        /status/,
        "Expected validation error for invalid status"
      );
    });

    await t.test("should accept Available status", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "Available",
      });

      await bookInstance.validate();
      assert.strictEqual(bookInstance.status, "Available");
    });

    await t.test("should accept Maintenance status", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "Maintenance",
      });

      await bookInstance.validate();
      assert.strictEqual(bookInstance.status, "Maintenance");
    });

    await t.test("should accept Loaned status", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "Loaned",
      });

      await bookInstance.validate();
      assert.strictEqual(bookInstance.status, "Loaned");
    });

    await t.test("should accept Reserved status", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "Reserved",
      });

      await bookInstance.validate();
      assert.strictEqual(bookInstance.status, "Reserved");
    });

    await t.test("should set default due_back date", async () => {
      const bookInstance = new BookInstance({
        book: book._id,
        imprint: "Test Imprint",
        status: "Available",
      });

      assert.ok(
        bookInstance.due_back instanceof Date,
        "Expected due_back to be a Date"
      );
    });
  });
});
