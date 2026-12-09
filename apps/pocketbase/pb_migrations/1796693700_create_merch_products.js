/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    let collection;
    try {
      collection = app.findCollectionByNameOrId("merch_products");
    } catch (_) {
      collection = new Collection({
        type: "base",
        name: "merch_products",
        // Public can see only visible products; authenticated users (admins)
        // can see all so they can manage hidden ones too.
        listRule: "is_visible = true || @request.auth.id != ''",
        viewRule: "is_visible = true || @request.auth.id != ''",
        createRule: "@request.auth.id != ''",
        updateRule: "@request.auth.id != ''",
        deleteRule: "@request.auth.id != ''",
        fields: [
          { name: "name", type: "text", required: true, max: 200 },
          { name: "description", type: "text" },
          { name: "price", type: "number", min: 0 },
          {
            name: "image",
            type: "file",
            maxSelect: 1,
            maxSize: 20971520,
            mimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
          },
          { name: "is_visible", type: "bool" },
          { name: "created", type: "autodate", onCreate: true, onUpdate: false },
          { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
        ],
        indexes: [
          "CREATE INDEX idx_merch_products_visible ON merch_products (is_visible)",
        ],
      });
      app.save(collection);
    }

    // Seed initial sample products (only if collection is empty)
    const existing = app.findRecordsByFilter(
      "merch_products",
      "name != ''",
      "",
      1,
    );
    if (existing.length === 0) {
      const seedId = (key) => $security.sha256(key).substring(0, 15);
      const seeds = [
        {
          id: seedId("merch_products:tshirt-algae-biodiversity"),
          name: "T-shirt Algae Biodiversity",
          description:
            "Kaos bermotif ilustrasi keanekaragaman alga Indonesia. Terbuat dari katun premium yang nyaman digunakan sehari-hari maupun saat kegiatan lapangan.",
          price: 150000,
          is_visible: true,
        },
        {
          id: seedId("merch_products:tote-bag-phycodatabase"),
          name: "Tote Bag Phycodatabase",
          description:
            "Tote bag ramah lingkungan dengan logo PhycoDatabase. Cocok untuk membawa buku, laptop, atau perlengkapan riset Anda.",
          price: 75000,
          is_visible: true,
        },
        {
          id: seedId("merch_products:sticker-pack-algae-indonesia"),
          name: "Sticker Pack Algae Indonesia",
          description:
            "Paket stiker berisi berbagai ilustrasi spesies alga khas Indonesia. Tahan air dan cocok untuk menghias laptop atau buku catatan.",
          price: 35000,
          is_visible: true,
        },
        {
          id: seedId("merch_products:art-print-keanekaragaman-alga"),
          name: "Art Print Keanekaragaman Alga",
          description:
            "Cetak seni berkualitas tinggi menampilkan keindahan keanekaragaman alga Indonesia. Dilengkapi bingkai siap pajang.",
          price: 200000,
          is_visible: true,
        },
      ];

      for (const data of seeds) {
        const r = new Record(collection);
        r.load(data);
        app.save(r);
      }
    }
  },
  (app) => {
    try {
      const collection = app.findCollectionByNameOrId("merch_products");
      app.delete(collection);
    } catch (e) {
      if (e.message.includes("no rows in result set")) {
        console.log("merch_products not found, skipping revert");
        return;
      }
      throw e;
    }
  },
);
