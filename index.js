var express = require('express');
var bodyParser = require("body-parser");
var app = express();

const { addRecipe } = require('./utils/MarizztellahUtil.js');

const PORT = process.env.PORT || 5050
var startPage = "index.html";

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static("./public"));

app.get('/', (req, res) => {
    res.sendFile(__dirname + "/public/" + startPage);
})

// ===== Create routes =====
app.post('/add-recipe', addRecipe);

// ===== Read routes =====

const { viewRecipes } = require('./utils/ViewRecipeUtil');
app.get('/view-recipes', viewRecipes);


// ===== Update routes =====
const { editRecipe } = require('./utils/JaynaYuUtil');
app.put('/edit-recipe/:id', editRecipe);

server = app.listen(PORT, function () {
    const address = server.address();
    const baseUrl = `http://${address.address == "::" ? 'localhost' : address.address}:${address.port}`;
    console.log(`Recipe Manager running at: ${baseUrl}`);
});

module.exports = {app, server}