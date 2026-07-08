// src/js/index.js
import { MigraineLog } from "./app.js";
import { UI } from "./ui.js";

document.addEventListener("DOMContentLoaded", async () => {
  console.log("Course Project JS — Vite запущен!");

  const app = new MigraineLog();
  const ui = new UI(app);

  // Ждём загрузки данных с mockAPI
  await app.loadEntries();

  ui.render();
});
