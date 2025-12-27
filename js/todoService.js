import API_URL from "./constants.js";

class TodoService {
  static async createTodo(title) {
    const response = await fetch(`${API_URL}/todos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        completed: false,
      }),
    });

    return await response.json();
  }

  static async getTodos() {
    const response = await fetch(`${API_URL}/todos?_limit=5`);
    return await response.json();
  }

  static async deleteTodo(id) {
    await fetch(`${API_URL}/todos/${id}`, {
      method: "DELETE",
    });
  }
}

export default TodoService;
