/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("photos");

  const record0 = new Record(collection);
    const record0_alga_idLookup = app.findFirstRecordByFilter("algae", "nama_ilmiah='Spirulina platensis'");
    if (!record0_alga_idLookup) { throw new Error("Lookup failed for alga_id: no record in 'algae' matching \"nama_ilmiah='Spirulina platensis'\""); }
    record0.set("alga_id", record0_alga_idLookup.id);
    record0.set("deskripsi_foto", "Koloni Spirulina platensis dalam kultur cair, menunjukkan warna hijau-biru yang khas");
    record0.set("resolusi", "1920x1440");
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
    const record1_alga_idLookup = app.findFirstRecordByFilter("algae", "nama_ilmiah='Spirulina platensis'");
    if (!record1_alga_idLookup) { throw new Error("Lookup failed for alga_id: no record in 'algae' matching \"nama_ilmiah='Spirulina platensis'\""); }
    record1.set("alga_id", record1_alga_idLookup.id);
    record1.set("deskripsi_foto", "Mikroskop Spirulina platensis menunjukkan struktur filamen spiral");
    record1.set("resolusi", "1280x960");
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
    const record2_alga_idLookup = app.findFirstRecordByFilter("algae", "nama_ilmiah='Chlorella vulgaris'");
    if (!record2_alga_idLookup) { throw new Error("Lookup failed for alga_id: no record in 'algae' matching \"nama_ilmiah='Chlorella vulgaris'\""); }
    record2.set("alga_id", record2_alga_idLookup.id);
    record2.set("deskripsi_foto", "Sel Chlorella vulgaris di bawah mikroskop cahaya, menunjukkan bentuk bulat dan dinding sel tebal");
    record2.set("resolusi", "1920x1440");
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
    const record3_alga_idLookup = app.findFirstRecordByFilter("algae", "nama_ilmiah='Ulva lactuca'");
    if (!record3_alga_idLookup) { throw new Error("Lookup failed for alga_id: no record in 'algae' matching \"nama_ilmiah='Ulva lactuca'\""); }
    record3.set("alga_id", record3_alga_idLookup.id);
    record3.set("deskripsi_foto", "Ulva lactuca (Sea Lettuce) di habitat alami, zona intertidal pantai");
    record3.set("resolusi", "2560x1920");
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
    const record4_alga_idLookup = app.findFirstRecordByFilter("algae", "nama_ilmiah='Laminaria japonica'");
    if (!record4_alga_idLookup) { throw new Error("Lookup failed for alga_id: no record in 'algae' matching \"nama_ilmiah='Laminaria japonica'\""); }
    record4.set("alga_id", record4_alga_idLookup.id);
    record4.set("deskripsi_foto", "Laminaria japonica (Kombu) yang dipanen, menunjukkan holdfast dan blade yang besar");
    record4.set("resolusi", "2560x1920");
  try {
    app.save(record4);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record5 = new Record(collection);
    const record5_alga_idLookup = app.findFirstRecordByFilter("algae", "nama_ilmiah='Porphyra umbilicalis'");
    if (!record5_alga_idLookup) { throw new Error("Lookup failed for alga_id: no record in 'algae' matching \"nama_ilmiah='Porphyra umbilicalis'\""); }
    record5.set("alga_id", record5_alga_idLookup.id);
    record5.set("deskripsi_foto", "Porphyra umbilicalis (Nori) dalam proses budidaya di tambak laut");
    record5.set("resolusi", "1920x1440");
  try {
    app.save(record5);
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