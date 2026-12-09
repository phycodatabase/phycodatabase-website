/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("header_content");

  const record0 = new Record(collection);
    record0.set("title", "Welcome to Our Platform");
    record0.set("description", "Discover the latest research and insights on algae biodiversity and marine ecosystems. Explore our comprehensive database of species, publications, and team expertise.");
    record0.set("is_active", true);
  try {
    app.save(record0);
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