const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const clearBtn = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filters button");
const BASE_URL = "https://new11-1-p3ts.onrender.com/";

let tasks = [];
let currentFilter = "all";

// FETCH TASKS FROM DB
async function getTasks() {
  const res = await fetch("/api/tasks");
  tasks = await res.json();
  renderTasks();
}

// RENDER TASKS
function renderTasks() {
  taskList.innerHTML = "";

  let filtered = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  filtered.forEach((task) => {
    const li = document.createElement("li");

    if (task.completed) li.classList.add("completed");

    li.innerHTML = `
      <span class="task-text">${task.text}</span>
      <div class="task-actions">
        <span class="edit">✏</span>
        <span class="delete">✖</span>
      </div>
    `;

    // TOGGLE
    li.querySelector(".task-text").addEventListener("click", async () => {
      await fetch(`/api/tasks/${task._id}`, {
        method: "PUT",
      });

      getTasks();
    });

    // DELETE
    li.querySelector(".delete").addEventListener("click", async () => {
      await fetch(`/api/tasks/${task._id}`, {
        method: "DELETE",
      });

      getTasks();
    });

    // EDIT
    li.querySelector(".edit").addEventListener("click", async () => {
      const newText = prompt("Edit task:", task.text);

      if (newText && newText.trim() !== "") {
        await fetch(`/api/tasks/${task._id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text: newText }),
        });

        getTasks();
      }
    });

    taskList.appendChild(li);
  });

  taskCount.textContent = `Total: ${tasks.length} | Completed: ${
    tasks.filter((t) => t.completed).length
  }`;
}

// ADD TASK
addBtn.addEventListener("click", async () => {
  if (input.value.trim() === "") return;

  await fetch("/api/tasks", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: input.value,
    }),
  });

  input.value = "";

  getTasks();
});

// ENTER KEY
input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addBtn.click();
});

// FILTERS
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));

    btn.classList.add("active");

    currentFilter = btn.dataset.filter;

    renderTasks();
  });
});

// CLEAR COMPLETED
clearBtn.addEventListener("click", async () => {
  await fetch("/api/tasks", {
    method: "DELETE",
  });

  getTasks();
});

// MOUSE EFFECT
document.addEventListener("mousemove", (e) => {
  document.body.style.setProperty("--x", e.clientX + "px");
  document.body.style.setProperty("--y", e.clientY + "px");
});

getTasks();
// const app = document.querySelector(".app");

// document.addEventListener("mousemove", (e) => {
//   const x = (window.innerWidth / 2 - e.clientX) / 25;
//   const y = (window.innerHeight / 2 - e.clientY) / 25;

//   // Card tilt
//   app.style.transform = `rotateY(${x}deg) rotateX(${y}deg)`;

//   // Background move
//   document.body.style.setProperty("--bgX", x * 5 + "px");
//   document.body.style.setProperty("--bgY", y * 5 + "px");
// });
