var allRecipes = [];

function viewRecipes() {
    var response = '';
    var request = new XMLHttpRequest();

    request.open('GET', '/view-recipes', true);
    request.setRequestHeader('Content-Type', 'application/json');

    request.onload = function () {
        allRecipes = JSON.parse(request.responseText);

        var html = ''
        for (var i = 0; i < allRecipes.length; i++) {
            html += '<tr>' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + allRecipes[i].name + '</td>' +
                '<td>' + allRecipes[i].cuisine + '</td>' +
                '<td>' + allRecipes[i].cookingTime + ' minutes</td>' +
                '<td>' + allRecipes[i].ingredients.join(', ') + '</td>' +
                '<td>' + allRecipes[i].steps.join(', ') + 
                '</td>' +
                '<td><button type="button" onclick="editRecipe(JSON.stringify(allRecipes[' + i + ']))">Edit</button></td>' +
                '</tr>'
        }

        document.getElementById('tableContent').innerHTML = html;
    };

    request.send();
}
