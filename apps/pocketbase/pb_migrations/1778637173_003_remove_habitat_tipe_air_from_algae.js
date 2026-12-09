/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("algae");
  collection.fields.removeByName("habitat_tipe_air");
  return app.save(collection);
}, (app) => {
  try {

  const collection = app.findCollectionByNameOrId("algae");
  collection.fields.add(new TextField({
    name: "habitat_tipe_air",
    required: false
  }));
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})