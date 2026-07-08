// src/js/ui.js
import {
  PAIN_TYPES,
  SYMPTOMS,
  TRIGGERS,
  LOCATIONS,
} from "./constants/constants.js";

export class UI {
  constructor(app) {
    this.app = app; // экземпляр MigraineLog
    this.mainContainer = document.getElementById("app");
  }

  //  ==================== Главный рендер страницы  ====================
  render() {
    this.mainContainer.innerHTML = `
    <header class="header">
      <h1 class='log-left-part'>Migraine<span class='log-right-part'>LOG</span></h1>
      <button id="btn-add" class="btn-primary">+ Новый приступ</button>
    </header>
    
    <main>
      <div id="entry-list" class="entry-list">
      <p class="loading">Загрузка записей...</p>
      </div>
    </main>
  `;

    document.getElementById("btn-add").addEventListener("click", () => {
      this.showAddForm();
    });

    this.renderEntryList();
  }

  // ==================== Список записей ====================
  renderEntryList() {
    const listContainer = document.getElementById("entry-list");
    const entries = this.app.getAllEntries();

    if (entries.length === 0) {
      listContainer.innerHTML = `
      <div class="empty-state">
        <p>Пока нет записей о приступах</p>
        <button id="btn-add-empty" class="btn-primary">+ Добавить первую запись</button>
      </div>
    `;

      document
        .getElementById("btn-add-empty")
        ?.addEventListener("click", () => this.showAddForm());
      return;
    }

    listContainer.innerHTML = `
    <h2 class="section-title">Последние записи (${entries.length})</h2>
    <div class="entries-grid">
      ${entries
        .map(
          (entry) => `
        <div class="entry-card" data-id="${entry.id}">
          <div class="entry-main">
            <div class="entry-header">
              <div class="entry-date">
                ${new Date(entry.date).toLocaleDateString("ru-RU", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
                <span class="entry-time">${entry.startTime || ""} — ${entry.endTime || ""}</span>
              </div>
              <div class="entry-intensity">
                <strong>${entry.intensity}</strong>/10
              </div>
            </div>
            <div class="entry-type">${entry.painType}</div>
            ${entry.location ? `<div class="entry-location">${entry.location}</div>` : ""}
          </div>

          <div class="entry-actions">
            <button class="btn btn-detail" data-id="${entry.id}">Подробнее</button>
            <button class="btn btn-edit" data-id="${entry.id}">Редактировать</button>
            <button class="btn btn-delete" data-id="${entry.id}">Удалить</button>
          </div>
        </div>
      `,
        )
        .join("")}
    </div>
  `;

    this.attachCardListeners();
  }

  attachCardListeners() {
    // Удаление
    document.querySelectorAll(".btn-delete").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        if (!confirm("Удалить эту запись?")) return;

        const id = e.target.dataset.id;
        try {
          await this.app.deleteEntry(id);
          this.renderEntryList();
        } catch (err) {
          alert("Ошибка при удалении");
        }
      });
    });

    // Подробнее
    document.querySelectorAll(".btn-detail").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = e.target.dataset.id;
        const entry = this.app.getEntryById(id);
        if (entry) this.showDetailModal(entry);
      });
    });

    // Редактировать
    document.querySelectorAll(".btn-edit").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = e.target.dataset.id;
        const entry = this.app.getEntryById(id);
        if (entry) this.showEditForm(entry);
      });
    });
  }

  // ==================== Форма добавления ====================
  showAddForm() {
    const modal = document.createElement("div");
    modal.className = "modal";

    modal.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-content form-card">
        <h2>Новая запись</h2>
        <p class="subtitle">Заполните основные поля отмеченные *. Можно дополнить позже.</p>

        <form id="add-pain-form" class="record-form">
          <div class="form-row">
            <div class="form-group">
              <label>Дата *</label>
              <input type="date" name="date" required>
            </div>
            <div class="form-group">
              <label>Начало *</label>
              <input type="time" name="startTime" required>
            </div>
            <div class="form-group">
              <label>Окончание</label>
              <input type="time" name="endTime">
            </div>
          </div>

          <div class="form-group">
            <label>Тип боли *</label>
            <select name="painType" required>
              ${PAIN_TYPES.map(
                (type) => `
                <option value="${type.value}">${type.label}</option>
              `,
              ).join("")}
            </select>
          </div>

          <div class="form-group">
            <label>Локализация</label>
            <input type="text" name="location" placeholder="например, левая височная">
          </div>

          <div class="form-group">
            <label>Интенсивность <span id="intensity-value">5</span>/10</label>
            <input type="range" name="intensity" min="1" max="10" value="5" class="intensity-slider">
          </div>

          <!-- Симптомы -->
          <div class="form-group">
            <label>Симптомы</label>
            <div class="chips" id="symptoms-chips">
              ${SYMPTOMS.map(
                (sym) => `
                <div class="chip" data-value="${sym}">${sym}</div>
              `,
              ).join("")}
            </div>
          </div>

          <!-- Триггеры -->
          <div class="form-group">
            <label>Возможные триггеры</label>
            <div class="chips" id="triggers-chips">
              ${TRIGGERS.map(
                (tr) => `
                <div class="chip" data-value="${tr}">${tr}</div>
              `,
              ).join("")}
            </div>
          </div>

          <div class="form-group">
            <label>Препараты</label>
            <input type="text" name="medications" placeholder="ибупрофен 400мг, суматриптан...">
          </div>

          <div class="form-group">
            <label>Заметки</label>
            <textarea name="notes" rows="3" placeholder="Что предшествовало? Что помогло?"></textarea>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary cancel-btn">Отмена</button>
            <button type="submit" class="btn-primary">Сохранить запись</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    this.setupFormListeners(modal);
  }

  setupFormListeners(modal) {
    const form = modal.querySelector("#add-pain-form");
    const overlay = modal.querySelector(".modal-overlay");
    const cancelBtn = modal.querySelector(".cancel-btn");

    const closeModal = () => modal.remove();

    overlay.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);

    // Слайдер
    const slider = form.querySelector('input[name="intensity"]');
    const intensityValue = modal.querySelector("#intensity-value");
    slider.addEventListener(
      "input",
      () => (intensityValue.textContent = slider.value),
    );

    this.setupChips(modal);

    // Отправка формы
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const data = Object.fromEntries(formData);

      data.symptoms = Array.from(
        modal.querySelectorAll("#symptoms-chips .chip.active"),
      ).map((chip) => chip.dataset.value);
      data.triggers = Array.from(
        modal.querySelectorAll("#triggers-chips .chip.active"),
      ).map((chip) => chip.dataset.value);

      try {
        await this.app.addEntry(data);
        closeModal();
        this.renderEntryList();
      } catch (err) {
        alert("Не удалось сохранить запись");
      }
    });
  }

  setupChips(modal) {
    modal.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => chip.classList.toggle("active"));
    });
  }

  // ==================== Модальное окно просмотра ====================
  showDetailModal(entry) {
    const modal = document.createElement("div");
    modal.className = "modal";

    modal.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-content detail-card form-card">
        <div class="modal-header">
          <h2>Запись о приступе</h2>
          <button class="close-modal-btn">✕</button>
        </div>

        <div class="detail-content">
          <div class="detail-row">
            <strong>Дата и время:</strong>
            <span>${new Date(entry.date).toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })} • ${entry.startTime || "—"} — ${entry.endTime || "—"}</span>
          </div>

          <div class="detail-row">
            <strong>Тип боли:</strong>
            <span>${entry.painType}</span>
          </div>

          <div class="detail-row">
            <strong>Интенсивность:</strong>
            <span class="intensity-big">${entry.intensity} / 10</span>
          </div>

          ${
            entry.location
              ? `
          <div class="detail-row">
            <strong>Локализация:</strong>
            <span>${entry.location}</span>
          </div>`
              : ""
          }

          ${
            entry.symptoms && entry.symptoms.length > 0
              ? `
          <div class="detail-row">
            <strong>Симптомы:</strong>
            <div class="detail-chips">
              ${entry.symptoms.map((s) => `<span class="chip active">${s}</span>`).join("")}
            </div>
          </div>`
              : ""
          }

          ${
            entry.triggers && entry.triggers.length > 0
              ? `
          <div class="detail-row">
            <strong>Триггеры:</strong>
            <div class="detail-chips">
              ${entry.triggers.map((t) => `<span class="chip active">${t}</span>`).join("")}
            </div>
          </div>`
              : ""
          }

          ${
            entry.medications
              ? `
          <div class="detail-row">
            <strong>Препараты:</strong>
            <span>${entry.medications}</span>
          </div>`
              : ""
          }

          ${
            entry.notes
              ? `
          <div class="detail-row notes">
            <strong>Заметки:</strong>
            <p>${entry.notes}</p>
          </div>`
              : ""
          }
        </div>

        <div class="modal-footer">
          <button class="btn btn-edit-detail" data-id="${entry.id}">Редактировать</button>
          <button class="btn btn-delete-detail" data-id="${entry.id}">Удалить</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    this.setupDetailModalListeners(modal, entry);
  }

  setupDetailModalListeners(modal, entry) {
    const overlay = modal.querySelector(".modal-overlay");
    const closeBtn = modal.querySelector(".close-modal-btn");
    const editBtn = modal.querySelector(".btn-edit-detail");
    const deleteBtn = modal.querySelector(".btn-delete-detail");

    const closeModal = () => modal.remove();

    overlay.addEventListener("click", closeModal);
    closeBtn.addEventListener("click", closeModal);

    // Редактировать
    editBtn.addEventListener("click", () => {
      closeModal();
      this.showEditForm(entry);
    });

    // Удалить
    deleteBtn.addEventListener("click", () => {
      if (confirm("Удалить эту запись?")) {
        this.app.deleteEntry(entry.id);
        closeModal();
        this.renderEntryList();
      }
    });
  }

  // ==================== Форма редактирования ====================
  showEditForm(entry) {
    const modal = document.createElement("div");
    modal.className = "modal";

    modal.innerHTML = `
      <div class="modal-overlay"></div>
      <div class="modal-content form-card">
        <h2>Редактировать запись</h2>
        <p class="subtitle">Внесите изменения</p>

        <form id="edit-pain-form" class="record-form">
          <input type="hidden" name="id" value="${entry.id}">

          <div class="form-row">
            <div class="form-group">
              <label>Дата *</label>
              <input type="date" name="date" value="${entry.date}" required>
            </div>
            <div class="form-group">
              <label>Начало *</label>
              <input type="time" name="startTime" value="${entry.startTime || ""}" required>
            </div>
            <div class="form-group">
              <label>Окончание</label>
              <input type="time" name="endTime" value="${entry.endTime || ""}">
            </div>
          </div>

          <div class="form-group">
            <label>Тип боли</label>
            <select name="painType" required>
              ${PAIN_TYPES.map(
                (type) => `
                <option value="${type.value}" ${type.value === entry.painType ? "selected" : ""}>
                  ${type.label}
                </option>
              `,
              ).join("")}
            </select>
          </div>

          <div class="form-group">
            <label>Локализация</label>
            <input type="text" name="location" value="${entry.location || ""}" placeholder="например, левая височная">
          </div>

          <div class="form-group">
            <label>Интенсивность <span id="intensity-value-edit">${entry.intensity}</span>/10</label>
            <input type="range" name="intensity" min="1" max="10" value="${entry.intensity}" class="intensity-slider">
          </div>

          <!-- Симптомы -->
          <div class="form-group">
            <label>Симптомы</label>
            <div class="chips" id="symptoms-chips-edit">
              ${SYMPTOMS.map(
                (sym) => `
                <div class="chip ${entry.symptoms.includes(sym) ? "active" : ""}" 
                     data-value="${sym}">${sym}</div>
              `,
              ).join("")}
            </div>
          </div>

          <!-- Триггеры -->
          <div class="form-group">
            <label>Возможные триггеры</label>
            <div class="chips" id="triggers-chips-edit">
              ${TRIGGERS.map(
                (tr) => `
                <div class="chip ${entry.triggers.includes(tr) ? "active" : ""}" 
                     data-value="${tr}">${tr}</div>
              `,
              ).join("")}
            </div>
          </div>

          <div class="form-group">
            <label>Препараты</label>
            <input type="text" name="medications" value="${entry.medications || ""}" placeholder="ибупрофен 400мг...">
          </div>

          <div class="form-group">
            <label>Заметки</label>
            <textarea name="notes" rows="4">${entry.notes || ""}</textarea>
          </div>

          <div class="form-actions">
            <button type="button" class="btn-secondary cancel-btn">Отмена</button>
            <button type="submit" class="btn-primary">Сохранить изменения</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    this.setupEditFormListeners(modal, entry);
  }

  setupEditFormListeners(modal, originalEntry) {
    const form = modal.querySelector("#edit-pain-form");
    const overlay = modal.querySelector(".modal-overlay");
    const cancelBtn = modal.querySelector(".cancel-btn");

    const closeModal = () => modal.remove();

    overlay.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);

    // Слайдер интенсивности
    const slider = form.querySelector('input[name="intensity"]');
    const intensityValue = modal.querySelector("#intensity-value-edit");

    slider.addEventListener("input", () => {
      intensityValue.textContent = slider.value;
    });

    // Чипы
    this.setupChips(modal); // переиспользуем существующий метод

    // Отправка формы
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const data = Object.fromEntries(formData);

      data.symptoms = Array.from(
        modal.querySelectorAll("#symptoms-chips-edit .chip.active"),
      ).map((chip) => chip.dataset.value);
      data.triggers = Array.from(
        modal.querySelectorAll("#triggers-chips-edit .chip.active"),
      ).map((chip) => chip.dataset.value);

      // Обновляем запись
      this.app.updateEntry(originalEntry.id, data);

      closeModal();
      this.renderEntryList(); // обновляем список
    });
  }
}
