/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId("merch_products");

    if (!collection.fields.getByName("order_link_label")) {
      collection.fields.add(
        new TextField({ name: "order_link_label", max: 200 }),
      );
    }
    if (!collection.fields.getByName("order_link_url")) {
      collection.fields.add(new URLField({ name: "order_link_url" }));
    }
    if (!collection.fields.getByName("order_link_visible")) {
      collection.fields.add(new BoolField({ name: "order_link_visible" }));
    }

    app.save(collection);
  },
  (app) => {
    const collection = app.findCollectionByNameOrId("merch_products");
    const names = ["order_link_label", "order_link_url", "order_link_visible"];
    let changed = false;
    for (const name of names) {
      const f = collection.fields.getByName(name);
      if (f) {
        collection.fields.removeByName(name);
        changed = true;
      }
    }
    if (changed) app.save(collection);
  },
);
