/* Loads the photo archive already stored in the repository, then starts the original site. */
(async () => {
  try {
    if (!window.JSZip) throw new Error("The ZIP library did not load.");
    const response = await fetch("https://raw.githubusercontent.com/thizforyou-cyber/birthday-website-45f5c7/main/charan.zip");
    if (!response.ok) throw new Error("Could not load the birthday photo archive.");
    const archive = await JSZip.loadAsync(await response.arrayBuffer());
    const entries = Object.values(archive.files)
      .filter((file) => !file.dir && /\.(jpe?g|png|webp)$/i.test(file.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    const captions = [
  "Some moments deserve to stay forever.",
  "A little snapshot, a lot of happiness.",
  "Proof that the simplest days shine brightest.",
  "One for the memory box.",
  "Good times, better company.",
  "A moment worth coming back to.",
  "Collected today, treasured always.",
  "The kind of memory that never gets old.",
  "A little piece of a beautiful story.",
  "Here’s to more days like this.",
  "Smiles that say everything.",
  "One frame, a thousand feelings.",
  "Life looks lovely in moments like these.",
  "Keep this one close.",
  "Another page in your story.",
  "Small moment, big meaning.",
  "Some memories just feel like sunshine.",
  "Made of laughter and little things.",
  "A favourite kind of day.",
  "Time moves on; this stays.",
  "One of those moments you just keep.",
  "An ordinary moment made special.",
  "Forever a part of the good times.",
  "More memories, more reasons to smile.",
  "A reminder of all the joy around you.",
  "These are the days to remember.",
  "A little happiness, captured.",
  "May there always be moments like this.",
  "One more reason to be grateful.",
  "Some chapters are made of pure joy.",
  "A memory with its own little magic.",
  "Here’s to the moments in between.",
  "Keep making beautiful memories.",
  "Life’s best bits, one frame at a time.",
  "A story worth telling again.",
  "Another memory to carry forward.",
  "To this moment, and all the ones still to come."
];

    const photos = await Promise.all(entries.map(async (file, index) => {
      const ext = file.name.split(".").pop().toLowerCase();
      const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png" : "image/webp";
      const bytes = await file.async("uint8array");
      const src = URL.createObjectURL(new Blob([bytes], { type: mime }));
      return { src, caption: captions[index] || "A little moment to keep forever." };
    }));

    window.BIRTHDAY.photos = photos;
    console.info(`Loaded ${photos.length} birthday photos.`);
  } catch (error) {
    console.error("Birthday photos could not be loaded; the gallery will use its built-in placeholders.", error);
  }

  const app = document.createElement("script");
  app.src = "app.js?v=20261215-2";
  document.body.appendChild(app);
})();
