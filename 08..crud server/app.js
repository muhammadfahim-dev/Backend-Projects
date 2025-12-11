import express from "express"


const app = express()
const PORT = 8000

app.use(express.json())

let teaData = []
let teaId = 1

app.post("/teas", (req, res)=>{
    const {name, price } = req.body
    const newData = {id: teaId++, name, price}
    teaData.push(newData)
    res.status(200).send(newData)
}) 


app.get("/teas", (req, res)=>{
    res.status(200).send(teaData)
})


app.put("/teas/:id", (req, res)=>{
    const tea = teaData.find(t=> t.id === parseInt(req.params.id))
    if(!tea){
        return res.status(404).send("no data found")
    }
    const {name, price} = req.body
    tea.name = name
    tea.price = price
    res.status(200).send(tea)
})


app.delete("/teas/:id", (req, res)=>{
    const index = teaData.findIndex(t=> t.id === parseInt(req.params.id))
    if(index === -1){
        return res.status(404).send("data not found")
    }
    teaData.splice(index, 1)
    res.status(204).send("deleted")
})


app.listen(PORT, ()=>{
    console.log(`app is listening on http://localhost:${PORT}`)
})