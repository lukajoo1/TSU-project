class Todo {
  constructor({ id, title, completed }) {
    this.id = id;
    this.title = title;
    this.completed = completed;
  }

  toggle() {
    this.completed = !this.completed;
  }
}

export default Todo;
