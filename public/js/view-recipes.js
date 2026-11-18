function viewRecipes() {
    var response = '';
    var request = new XMLHttpRequest();

    request.open('GET', '/view-recipes', true);
    request.setRequestHeader('Content-Type', 'application/json');

    request.onload = function () {
        response = JSON.parse(request.responseText);

        var html = ''
        for (var i = 0; i < response.length; i++) {
            html += '<tr>' +
                '<td>' + (i + 1) + '</td>' +
                '<td>' + response[i].name + '</td>' +
                '<td>' + response[i].cuisine + '</td>' +
                '<td>' + response[i].cookingTime + ' minutes</td>' +
                '<td>' + response[i].ingredients.join(', ') + '</td>' +
                '<td>' + response[i].steps.join(', ') + 
                '</td>' +
                '</tr>'
        }

        document.getElementById('tableContent').innerHTML = html;
    };

    request.send();
}
