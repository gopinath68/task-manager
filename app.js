const express = require("express");
const app = express();
const port = 3000;
const task = require("./task.json");
let tasks = task.tasks;
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mock Data
let nextId = tasks.length + 1;
app.use(express.json());

app.post("/tasks", (req, res) => {
  const newTask = {
    id: nextId++,
    title: req.body.title,
    description: req.body.description,
    completed: req.body.completed,
  };
  console.log(newTask);
  if (
    !newTask.title ||
    !newTask.description ||
    typeof newTask.completed !== "boolean"
  ) {
    return res.status(400).json({ message: "plese fill all the fields." });
  }

  tasks.push(newTask);
  res.status(201).json({
    message: "New task was created sucessfully",
    task: newTask,
  });
});

//Query ///GET
app.get("/tasks", (req, res) => {
  let result = tasks;

  if (req.query.completed !== undefined) {
    if (req.query.completed !== "true" && req.query.completed !== "false") {
      return res.status(400).json({
        message: "completed must be true or false",
      });
    }
    const completed = req.query.completed === "true";
    result = result.filter((task) => task.completed === completed);
  }

  res.status(200).json(result);
});

//specific user get
app.get("/tasks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const task = tasks.find((task) => task.id === id);

  if (task) {
    res.json(task);
  } else {
    res.status(403).json({ message: `Task with ID ${id} not found.` });
  }
});

//put
app.put("/tasks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const taskIndex = tasks.findIndex((task) => task.id === id);

  if (taskIndex !== -1) {
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      title: req.body.title || tasks[taskIndex].title,
      description: req.body.description || tasks[taskIndex].description,
      completed:
        typeof req.body.completed === "boolean"
          ? req.body.completed
          : tasks[taskIndex].completed,
    };
    res.json({
      message: "Task Updated Sucessfully",
      tasks: tasks[taskIndex],
    });
  } else {
    res.status(404).json({ message: `Tasks with ID ${id} not found.` });
  }
});
//delete
app.delete("/tasks/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const previousLength = tasks.length;

  tasks = tasks.filter((task) => task.id !== id);

  if (tasks.length < previousLength) {
    res.status(204).json({
      message: `Task with ID ${id} deleted sucessfully`,
    });
  } else {
    res.status(404).json({ message: `Task with ID ${id} not found.` });
  }
});

app.listen(port, (err) => {
  if (err) {
    return console.log("Something bad happened", err);
  }
  console.log(`Server is listening on ${port}`);
});

module.exports = app;
