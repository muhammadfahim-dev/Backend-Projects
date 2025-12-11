import readline from "readline";

let tasks = [];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function showMenu() {
  console.log("\n 1: Add a Task  : ");
  console.log(" 2: List Task  : ");
  console.log(" 3: Exit  : ");

  rl.question("Choose One Option : ", inputHandler);
}

function inputHandler(option) {
  if (option == 1) {
    rl.question("Add You Task : ", (task) => {
      tasks.push(task);
      console.log("Task Added : ", task);
      showMenu();
    });
  } else if (option == 2) {
    console.log("\n ****** Your Tasks ******");
    tasks.forEach((task, index) => {
      console.log(`${index + 1}-${task}`);
    });
    showMenu();
  } else if (option == 3) {
    rl.close();
  } else {
    console.log("Invalid input try agian");
    showMenu();
  }
}

showMenu();
