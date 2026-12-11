const express = require("express")
const fs = require("fs")
const path = require("path")

const app = express()
app.use(express.json())

const filePath = path.join(__dirname, "users.json")

function readUsers() {
    let data = fs.readFileSync(filePath, "utf8")
    if (!data) return {}
    return JSON.parse(data)
}

function writeUsers(users) {
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2))
}

app.post("/user", (req, res) => {
    let users = readUsers()
    let name = req.body.name
    let age = req.body.age
    let email = req.body.email

    if (!name || age == undefined || !email) {
        return res.status(400).json({ message: "Name, age and email are required" })
    }

    for (let id in users) {
        if (users[id].email === email) {
            return res.status(409).json({ message: "Email already exists" })
        }
    }

    let ids = Object.keys(users)
    let newId = 1
    if (ids.length > 0) {
        newId = Math.max(...ids.map(Number)) + 1
    }

    users[newId] = {
        id: newId,
        name: name,
        age: age,
        email: email
    }

    writeUsers(users)
    res.status(201).json({ message: "User added successfully" })
})

app.patch("/user/:id", (req, res) => {
    let users = readUsers()
    let id = req.params.id

    if (!users[id]) {
        return res.status(404).json({ message: "User not found" })
    }

    if (req.body.email) {
        for (let key in users) {
            if (users[key].email === req.body.email && key != id) {
                return res.status(409).json({ message: "Email already exists" })
            }
        }
    }

    if (req.body.name != undefined) users[id].name = req.body.name
    if (req.body.age != undefined) users[id].age = req.body.age
    if (req.body.email != undefined) users[id].email = req.body.email

    writeUsers(users)
    res.status(200).json({ message: "User updated successfully" })
})

app.delete("/user/:id?", (req, res) => {
    let users = readUsers()
    let id = req.params.id

    if (!id && req.body) {
        id = req.body.id
    }

    if (!id) {
        return res.status(400).json({ message: "User id is required" })
    }

    if (!users[id]) {
        return res.status(404).json({ message: "User not found" })
    }

    delete users[id]
    writeUsers(users)
    res.status(200).json({ message: "User deleted successfully" })
})

app.get("/user/getByName", (req, res) => {
    let users = readUsers()
    let name = req.query.name
    let user = null

    for (let id in users) {
        if (users[id].name === name) {
            user = users[id]
            break
        }
    }

    if (!user) {
        return res.status(404).json({ message: "User not found" })
    }

    res.status(200).json(user)
})

app.get("/user/filter", (req, res) => {
    let users = readUsers()
    let minAge = req.query.minAge
    let result = {}

    for (let id in users) {
        if (users[id].age >= minAge) {
            result[id] = users[id]
        }
    }

    res.status(200).json(result)
})

app.get("/user", (req, res) => {
    let users = readUsers()
    res.status(200).json(users)
})

app.get("/user/:id", (req, res) => {
    let users = readUsers()
    let id = req.params.id

    if (!users[id]) {
        return res.status(404).json({ message: "User not found" })
    }

    res.status(200).json(users[id])
})

app.listen(3000, () => {
    console.log("Server is running on port 3000")
})
