const BASE_URL = "https://6a4e9dc8e785c9ef536d0531.mockapi.io/migraine-entries";

export const api = {
  // Получить все записи
  async getAll() {
    const response = await fetch(BASE_URL);
    if (!response.ok) throw new Error("Ошибка получения данных");
    return response.json();
  },

  // Создать новую запись
  async create(data) {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Ошибка создания записи");
    return response.json();
  },

  // Обновить запись
  async update(id, data) {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Ошибка обновления");
    return response.json();
  },

  // Удалить запись
  async delete(id) {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Ошибка удаления");
    return true;
  },

  async loadEntries() {
    try {
      const data = await api.getAll();
      this.entries = data
        .map((item) => PainEntry.fromJSON(item))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (e) {
      console.error("Ошибка загрузки с mockAPI:", e);
      this.entries = [];
    }
  },
};
