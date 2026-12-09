/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId("about_us");

    if (!collection.fields.getByName("email_1")) {
      collection.fields.add(
        new EmailField({
          name: "email_1",
          required: false,
        }),
      );
    }

    if (!collection.fields.getByName("email_2")) {
      collection.fields.add(
        new EmailField({
          name: "email_2",
          required: false,
        }),
      );
    }

    if (!collection.fields.getByName("instagram_username")) {
      collection.fields.add(
        new TextField({
          name: "instagram_username",
          required: false,
        }),
      );
    }

    app.save(collection);
  },
  (app) => {
    const collection = app.findCollectionByNameOrId("about_us");
    collection.fields.removeByName("email_1");
    collection.fields.removeByName("email_2");
    collection.fields.removeByName("instagram_username");
    app.save(collection);
  },
);
