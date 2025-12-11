const express = require("express");
const Owner = require("../models/owner.model.js");

const router = express.Router();

if (process.env.NODE_ENV === "development") {
  router.post("/create", async (req, res) => {
    const owners = await Owner.find({});
    if (owners > 0) {
      return res.status(503).send("You can't create Owner");
    }
    const {fullname, email, password} = req.body
    await Owner.create({
        fullname,
        email,
        password
    })
    res.send("You can create");
  });
}

router.get("/", (req, res) => {
  res.send("yes Its working");
});

module.exports = router;
