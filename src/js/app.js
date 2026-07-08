import { PainEntry } from "./models/model.js";
import { api } from "./api.js";

export class MigraineLog {
  constructor() {
    this.entries = [];
    this.loadEntries();
  }

  async loadEntries() {
    try {
      const data = await api.getAll();
      this.entries = data
        .map((item) => PainEntry.fromJSON(item))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // новые сверху
    } catch (e) {
      console.error("Ошибка загрузки с mockAPI:", e);
      this.entries = [];
    }
  }

  async addEntry(formData) {
    try {
      const entryData = { ...formData };
      const saved = await api.create(entryData);
      const newEntry = PainEntry.fromJSON(saved);
      this.entries.unshift(newEntry);
      return newEntry;
    } catch (e) {
      console.error("Ошибка добавления:", e);
      throw e;
    }
  }

  async updateEntry(id, formData) {
    try {
      const updated = await api.update(id, formData);
      const index = this.entries.findIndex((entry) => entry.id === id);
      if (index !== -1) {
        this.entries[index] = new PainEntry(updated);
      }
      return updated;
    } catch (e) {
      console.error("Ошибка обновления:", e);
      throw e;
    }
  }

  async deleteEntry(id) {
    try {
      await api.delete(id);
      this.entries = this.entries.filter((entry) => entry.id !== id);
      return true;
    } catch (e) {
      console.error("Ошибка удаления:", e);
      throw e;
    }
  }

  getEntryById(id) {
    return this.entries.find((entry) => entry.id === id);
  }

  getAllEntries() {
    return [...this.entries];
  }
}
