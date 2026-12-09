/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("algae");
  collection.indexes.push("CREATE UNIQUE INDEX idx_algae_occurrenceID ON algae (occurrenceID)");
  return app.save(collection);
}, (app) => {
  try {
  const collection = app.findCollectionByNameOrId("algae");
  collection.indexes = collection.indexes.filter(idx => !idx.includes("idx_algae_occurrenceID"));
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})