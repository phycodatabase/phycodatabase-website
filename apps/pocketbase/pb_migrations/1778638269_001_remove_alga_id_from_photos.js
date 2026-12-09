/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("photos");
  collection.fields.removeByName("alga_id");
  return app.save(collection);
}, (app) => {
  try {

  const pbc_4079047005Collection = app.findCollectionByNameOrId("pbc_4079047005");
  const collection = app.findCollectionByNameOrId("photos");
  collection.fields.add(new RelationField({
    name: "alga_id",
    required: true,
    collectionId: pbc_4079047005Collection.id,
    maxSelect: 1,
    cascadeDelete: false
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