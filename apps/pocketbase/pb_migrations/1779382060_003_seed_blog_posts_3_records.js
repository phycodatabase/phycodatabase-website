/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("blog_posts");

  const record0 = new Record(collection);
    record0.set("title", "Pentingnya Konservasi Alga Laut");
    record0.set("slug", "pentingnya-konservasi-alga-laut");
    record0.set("content", "Alga laut memiliki peran penting dalam ekosistem laut dan kehidupan manusia...");
    record0.set("excerpt", "Alga laut memiliki peran penting dalam ekosistem laut dan kehidupan manusia...");
    record0.set("author", "Tim Peneliti");
    record0.set("published_date", "2026-05-15");
    record0.set("is_published", true);
    record0.set("is_featured", true);
  try {
    app.save(record0);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record1 = new Record(collection);
    record1.set("title", "Jenis-Jenis Alga Hijau di Indonesia");
    record1.set("slug", "jenis-jenis-alga-hijau-indonesia");
    record1.set("content", "Indonesia memiliki kekayaan alga hijau yang sangat beragam...");
    record1.set("excerpt", "Indonesia memiliki kekayaan alga hijau yang sangat beragam...");
    record1.set("author", "Dr. Botanis");
    record1.set("published_date", "2026-05-10");
    record1.set("is_published", true);
    record1.set("is_featured", true);
  try {
    app.save(record1);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record2 = new Record(collection);
    record2.set("title", "Manfaat Alga untuk Kesehatan");
    record2.set("slug", "manfaat-alga-kesehatan");
    record2.set("content", "Alga mengandung nutrisi lengkap yang bermanfaat untuk kesehatan tubuh...");
    record2.set("excerpt", "Alga mengandung nutrisi lengkap yang bermanfaat untuk kesehatan tubuh...");
    record2.set("author", "Tim Peneliti");
    record2.set("published_date", "2026-05-05");
    record2.set("is_published", true);
    record2.set("is_featured", false);
  try {
    app.save(record2);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }
}, (app) => {
  // Rollback: record IDs not known, manual cleanup needed
})