import readline from "readline"

const rl = readline.createInterface({
    input : process.stdin,
    output : process.stdout
})

const todos = []

function showMenu(){
    console.log("\n 1: Add a Task")
    console.log("2: View Task")
    console.log("3: Exit")

    rl.question("choose an option", handleInput)
}

function handleInput(option){
    if(option == 1){
        rl.question("Add You Task", (task)=>{
            todos.push(task)
            console.log(task)
            showMenu()
        })
    }else if(option == 2){
        console.log("\n Your Todos -->")
        todos.forEach((task, index)=>{
            console.log(`${index + 1} : ${task}`)
        })
        showMenu()
    }else if(option == 3){
        console.log("Good Bye")
        rl.close()
    }else{
        console.log("Invalie input try again")
        showMenu()
    }
}

showMenu()