import Todo from "./Todo.js";
import TodoService from "./TodoService.js";

class TodoApp {
  constructor() {
    this.maxXp = 100;
    this.xpPerTask = 20;
    this.dailyBonusXp = 20;
    this.levelTitles = ["Beginner", "Adventurer", "Hero", "Legend", "Master"];

    this.input = document.querySelector("#input");
    this.button = document.querySelector("#add-task-btn");
    this.lists = document.querySelector(".quest-lists");
    this.progressBar = document.querySelector(".level-graph");
    this.levelText = document.querySelector(".level-text");
    this.scoreText = document.querySelector(".score-text");
    this.nextLevelText = document.querySelector(".next-level-text");
    this.bonusStatus = document.querySelector(".bonus-status");
    this.xp = parseInt(localStorage.getItem("todo_xp")) || 0;
    this.bonusClaimed = localStorage.getItem("todo_bonusClaimed") === "true";
    this.todos = [];

    this.button.addEventListener("click", () => this.addTodo());

    this.init();
  }

  async init() {
    const savedTodos = localStorage.getItem("todo_list");

    if (savedTodos) {
      this.todos = JSON.parse(savedTodos).map((t) => new Todo(t));
    } else {
      const data = await TodoService.getTodos();
      this.todos = data.map((todo) => new Todo(todo));

      this.todos.forEach((todo) => {
        if (todo.completed) {
          this.xp += this.xpPerTask;
        }
      });

      this.saveToLocalStorage();
    }

    this.render();
  }

  saveToLocalStorage() {
    localStorage.setItem("todo_list", JSON.stringify(this.todos));
    localStorage.setItem("todo_xp", this.xp);
    localStorage.setItem("todo_bonusClaimed", this.bonusClaimed);
  }

  async addTodo() {
    const title = this.input.value.trim();
    if (!title) return;
    const data = await TodoService.createTodo(title);
    this.todos.push(new Todo(data));
    this.input.value = "";
    this.saveToLocalStorage();
    this.render();
  }

  async deleteTodo(id, completed) {
    await TodoService.deleteTodo(id);
    if (completed) this.addXp(-this.xpPerTask);
    this.todos = this.todos.filter((todo) => todo.id !== id);
    this.saveToLocalStorage();
    this.render();
  }

  addXp(amount) {
    this.xp += amount;
    if (this.xp < 0) this.xp = 0;
    this.saveToLocalStorage();
    this.updateHeader();
  }

  checkDailyBonus() {
    const completedCount = this.todos.filter((t) => t.completed).length;
    this.bonusStatus.textContent = `${completedCount} / 3 tasks completed`;

    if (completedCount >= 3 && !this.bonusClaimed) {
      this.bonusClaimed = true;
      this.addXp(this.dailyBonusXp);
    } else if (completedCount < 3 && this.bonusClaimed) {
      this.bonusClaimed = false;
      this.addXp(-this.dailyBonusXp);
    }
  }

  updateHeader() {
    const rawLevel = Math.floor(this.xp / this.maxXp) + 1;
    let displayXp = this.xp % this.maxXp;

    if (displayXp === 0 && this.xp > 0) {
      displayXp = 100;
    }

    const currentLevel = displayXp === 100 ? rawLevel - 1 : rawLevel;
    const title = this.levelTitles[currentLevel - 1] || "Grandmaster";

    this.levelText.textContent = `Level ${currentLevel}: ${title}`;
    this.scoreText.textContent = `Total XP: ${this.xp}`;
    this.nextLevelText.textContent = `Progress: ${displayXp} / ${this.maxXp} XP`;
    this.progressBar.value = displayXp;
  }

  render() {
    this.lists.innerHTML = "";
    this.todos.forEach((todo) => {
      const li = document.createElement("li");
      li.className = todo.completed ? "completed" : "";
      li.innerHTML = `
        <input type="checkbox" ${todo.completed ? "checked" : ""} />
        <span>${todo.title}</span>
        <button class="delete-btn">X</button>
      `;

      li.querySelector("input").addEventListener("change", () => {
        todo.toggle();
        this.addXp(todo.completed ? this.xpPerTask : -this.xpPerTask);
        this.saveToLocalStorage();
        this.render();
      });

      li.querySelector(".delete-btn").addEventListener("click", () => {
        this.deleteTodo(todo.id, todo.completed);
      });

      this.lists.appendChild(li);
    });

    this.checkDailyBonus();
    this.updateHeader();
  }
}

new TodoApp();
