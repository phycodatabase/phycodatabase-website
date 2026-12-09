/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("references");

  const record0 = new Record(collection);
    record0.set("judul", "Algae Biotechnology: Products and Processes");
    record0.set("penulis", "Barsanti, L. & Gualtieri, P.");
    record0.set("tahun", 2014);
    record0.set("penerbit", "Springer");
    record0.set("url", "https://doi.org/10.1007/978-3-642-37751-4");
    record0.set("tipe_publikasi", "Buku");
  try {
    app.save(record0);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record1 = new Record(collection);
    record1.set("judul", "Spirulina platensis, a Multifunctional Organism: A Review");
    record1.set("penulis", "Habib, M. A. B., Parvin, M., Huntington, T. C., & Hasan, M. R.");
    record1.set("tahun", 2008);
    record1.set("penerbit", "Journal of the World Aquaculture Society");
    record1.set("url", "https://doi.org/10.1111/j.1749-7345.2008.00218.x");
    record1.set("tipe_publikasi", "Jurnal");
  try {
    app.save(record1);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record2 = new Record(collection);
    record2.set("judul", "Chlorella: A Powerful Alga with Multiple Health Benefits");
    record2.set("penulis", "Safi, C., Zebib, B., Merah, O., Pontalier, P. Y., & Vaca-Garcia, C.");
    record2.set("tahun", 2014);
    record2.set("penerbit", "Molecules");
    record2.set("url", "https://doi.org/10.3390/molecules19010992");
    record2.set("tipe_publikasi", "Jurnal");
  try {
    app.save(record2);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record3 = new Record(collection);
    record3.set("judul", "Seaweed Resources as a Sustainable Source of Bioactive Compounds: Extraction, Bioactivity, and Applications");
    record3.set("penulis", "Holdt, S. L., & Kraan, S.");
    record3.set("tahun", 2011);
    record3.set("penerbit", "Journal of Applied Phycology");
    record3.set("url", "https://doi.org/10.1007/s10811-010-9583-x");
    record3.set("tipe_publikasi", "Jurnal");
  try {
    app.save(record3);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record4 = new Record(collection);
    record4.set("judul", "Nori (Porphyra): A Traditional Food from the Sea");
    record4.set("penulis", "Nisizawa, K., Noda, H., Kikuchi, R., & Watanabe, T.");
    record4.set("tahun", 1987);
    record4.set("penerbit", "Hydrobiologia");
    record4.set("url", "https://doi.org/10.1007/BF00008764");
    record4.set("tipe_publikasi", "Jurnal");
  try {
    app.save(record4);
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