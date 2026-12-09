/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    const seedId = (key) => $security.sha256(key).substring(0, 15);

    const updates = [
      {
        id: seedId("merch_products:tshirt-algae-biodiversity"),
        description:
          "T-shirt featuring an illustration of Indonesia's algal diversity. Made from premium cotton, comfortable for everyday wear and field activities.",
      },
      {
        id: seedId("merch_products:tote-bag-phycodatabase"),
        description:
          "Eco-friendly tote bag with the PhycoDatabase logo. Perfect for carrying books, a laptop, or your research gear.",
      },
      {
        id: seedId("merch_products:sticker-pack-algae-indonesia"),
        description:
          "Sticker pack featuring illustrations of characteristic Indonesian algal species. Water-resistant and great for decorating a laptop or notebook.",
      },
      {
        id: seedId("merch_products:art-print-keanekaragaman-alga"),
        description:
          "High-quality art print showcasing the beauty of Indonesia's algal diversity. Ready to frame and display.",
      },
    ];

    for (const u of updates) {
      try {
        const record = app.findRecordById("merch_products", u.id);
        record.set("description", u.description);
        app.save(record);
      } catch (e) {
        // Record may have been deleted or renamed by the owner; skip safely.
        if (!e.message.includes("no rows in result set")) {
          throw e;
        }
      }
    }
  },
  (app) => {
    // No destructive rollback needed; descriptions are admin-editable data.
  },
);
