export class PainEntry {
  constructor(data = {}) {
    this.id = data.id || crypto.randomUUID();
    this.date = data.date || new Date().toISOString().slice(0, 10);
    this.startTime = data.startTime || "";
    this.endTime = data.endTime || "";
    this.painType = data.painType || "мигрень";
    this.intensity = Number(data.intensity ?? 5);
    this.location = data.location || "";
    this.symptoms = Array.isArray(data.symptoms) ? data.symptoms : [];
    this.triggers = Array.isArray(data.triggers) ? data.triggers : [];
    this.medications = Array.isArray(data.medications) ? data.medications : [];
    this.notes = data.notes || "";
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  // Преобразует объект класса в обычный объект для сохранения в LocalStorage
  toJSON() {
    return {
      id: this.id,
      date: this.date,
      startTime: this.startTime,
      endTime: this.endTime,
      painType: this.painType,
      intensity: this.intensity,
      location: this.location,
      symptoms: this.symptoms,
      triggers: this.triggers,
      medications: this.medications,
      notes: this.notes,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  //  Mетод для создания экземпляра из данных
  static fromJSON(data) {
    return new PainEntry(data);
  }
}
