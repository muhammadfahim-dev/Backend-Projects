const fs = require("fs");
let filePath = "./tasks.json";

const loadTask = () => {
  try {
    let dataBuffer = fs.readFileSync(filePath);
    let dataJSON = dataBuffer.toString();
    return JSON.parse(dataJSON);
  } catch (error) {
    return [];
  }
};

const listTasks = () => {
  let tasks = loadTask();
  tasks.forEach((task, index) => {
    console.log(`${index + 1}-${task.task}`);
  });
};

const saveTask = (tasks) => {
  let dataJSON = JSON.stringify(tasks);
  fs.writeFileSync(filePath, dataJSON);
};

const addTask = (task) => {
  const tasks = loadTask();
  tasks.push({ task });
  saveTask(tasks);
  console.log("task added", task);
};

let commond = process.argv[2];
let argument = process.argv[3];

if (commond === "add") {
  addTask(argument);
} else if (commond === "list") {
  listTasks();
} else if (commond === "remove") {
  removeTask(argument);
} else {
  console.log("common not found");
}
