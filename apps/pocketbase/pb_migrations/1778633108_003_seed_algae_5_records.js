/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("algae");

  const record0 = new Record(collection);
    record0.set("nama_ilmiah", "Spirulina platensis");
    record0.set("nama_umum", "Spirulina");
    record0.set("kelas", "Cyanophyceae");
    record0.set("filum", "Cyanobacteria");
    record0.set("ordo", "Oscillatoriales");
    record0.set("famili", "Oscillatoriaceae");
    record0.set("genus", "Spirulina");
    record0.set("deskripsi", "Cyanobacteria filamentous yang berbentuk spiral, kaya akan protein dan nutrisi. Digunakan sebagai suplemen makanan dan pakan ternak.");
    record0.set("distribusi", "Ditemukan di perairan tropis dan subtropis di seluruh dunia, terutama di danau alkalin.");
    record0.set("habitat_tipe_air", "Air tawar alkalin");
    record0.set("habitat_ph", "8.5-11.0");
    record0.set("habitat_suhu", "35-40\u00b0C");
    record0.set("habitat_cahaya", "Cahaya terang, memerlukan fotosintesis aktif");
    record0.set("karakteristik", "Filamen spiral, diameter 5-10 \u03bcm, mengandung klorofil-a dan karotenoid");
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
    record1.set("nama_ilmiah", "Chlorella vulgaris");
    record1.set("nama_umum", "Chlorella");
    record1.set("kelas", "Chlorophyceae");
    record1.set("filum", "Chlorophyta");
    record1.set("ordo", "Chlorellales");
    record1.set("famili", "Chlorellaceae");
    record1.set("genus", "Chlorella");
    record1.set("deskripsi", "Alga hijau bersel tunggal yang sangat kecil. Kaya akan klorofil, protein, dan asam lemak omega-3. Sering digunakan dalam penelitian bioteknologi.");
    record1.set("distribusi", "Tersebar luas di air tawar, air laut, dan tanah di seluruh dunia.");
    record1.set("habitat_tipe_air", "Air tawar hingga air laut");
    record1.set("habitat_ph", "6.0-7.5");
    record1.set("habitat_suhu", "20-25\u00b0C");
    record1.set("habitat_cahaya", "Cahaya sedang, dapat tumbuh dalam kondisi cahaya rendah");
    record1.set("karakteristik", "Sel bulat, diameter 2-10 \u03bcm, dinding sel tebal, reproduksi aseksual");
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
    record2.set("nama_ilmiah", "Ulva lactuca");
    record2.set("nama_umum", "Sea Lettuce");
    record2.set("kelas", "Ulvophyceae");
    record2.set("filum", "Chlorophyta");
    record2.set("ordo", "Ulvales");
    record2.set("famili", "Ulvaceae");
    record2.set("genus", "Ulva");
    record2.set("deskripsi", "Alga hijau makroskopis yang menyerupai selada laut. Dapat dimakan dan kaya akan mineral. Sering digunakan dalam masakan Asia.");
    record2.set("distribusi", "Ditemukan di zona intertidal perairan laut di seluruh dunia, terutama di daerah beriklim sedang.");
    record2.set("habitat_tipe_air", "Air laut");
    record2.set("habitat_ph", "8.0-8.3");
    record2.set("habitat_suhu", "10-20\u00b0C");
    record2.set("habitat_cahaya", "Cahaya terang, zona intertidal");
    record2.set("karakteristik", "Thallus dua lapis sel, bentuk seperti daun, panjang 10-30 cm, warna hijau cerah");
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
    record3.set("nama_ilmiah", "Laminaria japonica");
    record3.set("nama_umum", "Kombu");
    record3.set("kelas", "Phaeophyceae");
    record3.set("filum", "Ochrophyta");
    record3.set("ordo", "Laminariales");
    record3.set("famili", "Laminariaceae");
    record3.set("genus", "Laminaria");
    record3.set("deskripsi", "Alga coklat besar yang merupakan sumber utama iodium dan alginat. Digunakan dalam industri makanan, farmasi, dan kosmetik.");
    record3.set("distribusi", "Ditemukan di perairan dingin Samudra Pasifik, terutama di sekitar Jepang, Korea, dan China.");
    record3.set("habitat_tipe_air", "Air laut dingin");
    record3.set("habitat_ph", "8.0-8.3");
    record3.set("habitat_suhu", "5-15\u00b0C");
    record3.set("habitat_cahaya", "Cahaya sedang, zona sublitoral");
    record3.set("karakteristik", "Thallus besar dengan holdfast, stipe, dan blade, panjang hingga 2 meter, warna coklat gelap");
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
    record4.set("nama_ilmiah", "Porphyra umbilicalis");
    record4.set("nama_umum", "Nori");
    record4.set("kelas", "Bangiophyceae");
    record4.set("filum", "Rhodophyta");
    record4.set("ordo", "Bangiales");
    record4.set("famili", "Bangiaceae");
    record4.set("genus", "Porphyra");
    record4.set("deskripsi", "Alga merah yang dikenal sebagai nori, bahan utama sushi. Kaya akan protein, vitamin B12, dan mineral. Dipanen dan dibudidayakan secara luas.");
    record4.set("distribusi", "Ditemukan di zona intertidal perairan laut di seluruh dunia, terutama di daerah beriklim sedang hingga dingin.");
    record4.set("habitat_tipe_air", "Air laut");
    record4.set("habitat_ph", "8.0-8.3");
    record4.set("habitat_suhu", "5-20\u00b0C");
    record4.set("habitat_cahaya", "Cahaya sedang, zona intertidal");
    record4.set("karakteristik", "Thallus tipis satu atau dua lapis sel, bentuk membran, panjang 10-50 cm, warna merah hingga ungu");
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