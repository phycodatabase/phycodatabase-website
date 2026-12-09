/// <reference path="../pb_data/types.d.ts" />

migrate(
  (app) => {
    // ------------------------------------------------------------------
    // 1. Add a multi-image `images` field to merch_products so admins can
    //    upload several images per product. The legacy single `image`
    //    field is left untouched for backward compatibility.
    // ------------------------------------------------------------------
    const merch = app.findCollectionByNameOrId("merch_products");
    if (!merch.fields.getByName("images")) {
      merch.fields.add(
        new FileField({
          name: "images",
          maxSelect: 10,
          maxSize: 20971520,
          mimeTypes: ["image/jpeg", "image/png", "image/gif", "image/webp"],
        }),
      );
      app.save(merch);
    }

    // ------------------------------------------------------------------
    // 2. support_content — a singleton record holding every editable piece
    //    of public copy on the Support page. Public read, admin write.
    // ------------------------------------------------------------------
    let supportContent;
    try {
      supportContent = app.findCollectionByNameOrId("support_content");
    } catch (_) {
      supportContent = new Collection({
        type: "base",
        name: "support_content",
        listRule: "",
        viewRule: "",
        createRule: "@request.auth.id != ''",
        updateRule: "@request.auth.id != ''",
        deleteRule: "@request.auth.id != ''",
        fields: [
          { name: "page_title", type: "text", max: 300 },
          { name: "intro_paragraph_1", type: "text" },
          { name: "intro_paragraph_2", type: "text" },
          { name: "pillars", type: "json", maxSize: 20000 },
          { name: "merch_eyebrow", type: "text", max: 200 },
          { name: "merch_heading", type: "text", max: 300 },
          { name: "merch_description", type: "text" },
          { name: "empty_title", type: "text", max: 300 },
          { name: "empty_description", type: "text" },
          { name: "cta_heading", type: "text", max: 300 },
          { name: "cta_paragraph", type: "text" },
          { name: "cta_button", type: "text", max: 200 },
          { name: "how_to_order_heading", type: "text", max: 300 },
          { name: "how_to_order_text", type: "text" },
          { name: "how_to_order_empty", type: "text" },
          { name: "created", type: "autodate", onCreate: true, onUpdate: false },
          { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
        ],
      });
      app.save(supportContent);
    }

    // Seed the singleton content record (English defaults) if empty.
    const existingContent = app.findRecordsByFilter(
      "support_content",
      "page_title != '' || page_title = ''",
      "",
      1,
    );
    if (existingContent.length === 0) {
      const seedId = (key) => $security.sha256(key).substring(0, 15);
      const pillars = JSON.stringify([
        {
          title: "Field Exploration",
          description:
            "Supporting expeditions and algal sampling across the many regions of Indonesia.",
        },
        {
          title: "Documentation & Data",
          description:
            "Helping identification, documentation, and open publication of verified occurrence data.",
        },
        {
          title: "Open Access",
          description:
            "Keeping the database free and accessible for every researcher and conservationist.",
        },
      ]);

      const data = {
        id: seedId("support_content:singleton"),
        page_title: "Support Indonesia's Algal Research",
        intro_paragraph_1:
          "Indonesia is one of the countries with the richest algal diversity in the world. Yet documentation and exploration of that diversity remain far from sufficient. Many species are still unidentified, many habitats unexplored, and the available data scattered across many sources.",
        intro_paragraph_2:
          "PhycoDatabase is committed to gathering, verifying, and publishing algal occurrence data openly, so it can be used by researchers, conservationists, and the wider public. Your support helps expand field exploration, improve data quality, and keep access to the data free for everyone.",
        pillars,
        merch_eyebrow: "Buy Our Merch",
        merch_heading: "Merchandise Catalog",
        merch_description:
          "One way to support this research is by purchasing our official merchandise. Every purchase contributes directly to the exploration and documentation of Indonesia's algal diversity.",
        empty_title: "No products yet",
        empty_description:
          "The merchandise catalog will be available soon. Please check back later.",
        cta_heading: "Want to contribute more?",
        cta_paragraph:
          "Beyond buying merchandise, you can contribute by sharing algal occurrence data from your area. Every record helps enrich the documentation of Indonesia's algal diversity.",
        cta_button: "Start Contributing",
        how_to_order_heading: "How to Order",
        how_to_order_text:
          "To order any merchandise, reach out through one of the contact links below. Our team will follow up with availability and delivery details. Payments and checkout are handled outside this website.",
        how_to_order_empty:
          "Order links will be published here soon. Please check back later.",
      };

      const r = new Record(supportContent);
      r.load(data);
      app.save(r);
    }

    // ------------------------------------------------------------------
    // 3. order_links — admin-managed list of order/contact links shown on
    //    the public Support page. Public sees only visible links.
    // ------------------------------------------------------------------
    let orderLinks;
    try {
      orderLinks = app.findCollectionByNameOrId("order_links");
    } catch (_) {
      orderLinks = new Collection({
        type: "base",
        name: "order_links",
        listRule: "is_visible = true || @request.auth.id != ''",
        viewRule: "is_visible = true || @request.auth.id != ''",
        createRule: "@request.auth.id != ''",
        updateRule: "@request.auth.id != ''",
        deleteRule: "@request.auth.id != ''",
        fields: [
          { name: "label", type: "text", required: true, max: 200 },
          { name: "url", type: "url", required: true },
          { name: "is_visible", type: "bool" },
          { name: "sort_order", type: "number" },
          { name: "created", type: "autodate", onCreate: true, onUpdate: false },
          { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
        ],
        indexes: [
          "CREATE INDEX idx_order_links_sort ON order_links (sort_order)",
        ],
      });
      app.save(orderLinks);
    }
  },
  (app) => {
    // down
    try {
      const c = app.findCollectionByNameOrId("order_links");
      app.delete(c);
    } catch (e) {
      if (!e.message.includes("no rows in result set")) throw e;
    }
    try {
      const c = app.findCollectionByNameOrId("support_content");
      app.delete(c);
    } catch (e) {
      if (!e.message.includes("no rows in result set")) throw e;
    }
    try {
      const merch = app.findCollectionByNameOrId("merch_products");
      const f = merch.fields.getByName("images");
      if (f) {
        merch.fields.removeByName("images");
        app.save(merch);
      }
    } catch (e) {
      if (!e.message.includes("no rows in result set")) throw e;
    }
  },
);
