/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("algae");

  const existing = collection.fields.getByName("decimalLongitude");
  if (existing) {
    if (existing.type === "number") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("decimalLongitude"); // exists with wrong type, remove first
  }

  collection.fields.add(new NumberField({
    name: "decimalLongitude",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("algae");
    collection.fields.removeByName("decimalLongitude");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})