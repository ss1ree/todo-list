(() => {
  const STORAGE_KEY = "todo_app_tasks_v1";

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const list = document.getElementById("task-list");
  const counter = document.getElementById("task-counter");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const emptyState = document.getElementById("empty-state");
  const emptyTitle = document.getElementById("empty-title");
  const emptyHint = document.getElementById("empty-hint");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

  let tasks = loadTasks();
  let currentFilter = "all";

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function formatActiveCount(count) {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) return `${count} активная`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} активные`;
    return `${count} активных`;
  }

  function createTaskId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    tasks.unshift({
      id: createTaskId(),
      text: trimmed,
      completed: false,
      createdAt: Date.now()
    });

    saveTasks();
    render();
  }

  function toggleTask(id) {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
  }

  function getFilteredTasks() {
    if (currentFilter === "active") {
      return tasks.filter((task) => !task.completed);
    }
    if (currentFilter === "completed") {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = `task-item${task.completed ? " is-completed" : ""}`;
    li.dataset.id = task.id;

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "task-item__toggle";
    toggleBtn.setAttribute(
      "aria-label",
      task.completed ? `Отметить задачу «${task.text}» как невыполненную` : `Отметить задачу «${task.text}» как выполненную`
    );
    toggleBtn.setAttribute("aria-pressed", String(task.completed));
    toggleBtn.innerHTML = `
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;
    toggleBtn.addEventListener("click", () => toggleTask(task.id));

    const textSpan = document.createElement("span");
    textSpan.className = "task-item__text";
    textSpan.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "task-item__delete";
    deleteBtn.setAttribute("aria-label", `Удалить задачу «${task.text}»`);
    deleteBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
        <path d="M10 11v6"></path>
        <path d="M14 11v6"></path>
        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
      </svg>
    `;
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    li.append(toggleBtn, textSpan, deleteBtn);
    return li;
  }

  function renderEmptyState(filteredCount) {
    if (filteredCount > 0) {
      emptyState.hidden = true;
      return;
    }

    emptyState.hidden = false;
    if (tasks.length === 0) {
      emptyTitle.textContent = "Задач пока нет";
      emptyHint.textContent = "Добавьте первую задачу выше — она сохранится даже после обновления страницы.";
    } else if (currentFilter === "active") {
      emptyTitle.textContent = "Активных задач нет";
      emptyHint.textContent = "Все текущие задачи выполнены.";
    } else {
      emptyTitle.textContent = "Выполненных задач нет";
      emptyHint.textContent = "Отметьте любую задачу галочкой, чтобы она появилась здесь.";
    }
  }

  function render() {
    const activeCount = tasks.filter((task) => !task.completed).length;
    const completedCount = tasks.length - activeCount;
    const filteredTasks = getFilteredTasks();

    counter.textContent = formatActiveCount(activeCount);
    clearCompletedBtn.hidden = completedCount === 0;

    list.innerHTML = "";
    const fragment = document.createDocumentFragment();
    for (const task of filteredTasks) {
      fragment.appendChild(createTaskElement(task));
    }
    list.appendChild(fragment);

    renderEmptyState(filteredTasks.length);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(input.value);
    input.value = "";
    input.focus();
  });

  clearCompletedBtn.addEventListener("click", clearCompleted);

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      filterButtons.forEach((item) => {
        const isActive = item === btn;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-selected", String(isActive));
      });
      render();
    });
  });

  render();
})();
