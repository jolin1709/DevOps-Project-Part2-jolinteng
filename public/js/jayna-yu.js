function editRecipe(data) {
    var selectedRecipe = JSON.parse(data);
    // Pre-fill the modal input fields with the current recipe details
    document.getElementById("editName").value = selectedRecipe.name;
    document.getElementById("editCuisine").value = selectedRecipe.cuisine;
    document.getElementById("editCookingTime").value = selectedRecipe.cookingTime;
    document.getElementById("editIngredients").value = selectedRecipe.ingredients.join(", ");
    document.getElementById("editSteps").value = selectedRecipe.steps.join("\n");
    // Set update button's onclick attribute to call updateRecipe() with recipe's ID
    document.getElementById("updateButton").setAttribute(
        "onclick",
        'updateRecipe("' + selectedRecipe.id + '")'
    );
    document.getElementById('editRecipeModal').classList.add('show');
}

function updateRecipe(id) {
    var response = "";
    // Create a JSON object from the modal input fields
    var jsonData = {
        name: document.getElementById("editName").value.trim(),
        cuisine: document.getElementById("editCuisine").value.trim(),
        cookingTime: document.getElementById("editCookingTime").value,
        ingredients: document.getElementById("editIngredients").value.split(",").map(item => item.trim()).filter(item => item !== ""), // Filter out empty strings
        steps: document.getElementById("editSteps").value.split("\n").map(item => item.trim()).filter(item => item !== "") // Filter out empty strings
    };

    // Basic validation to ensure all fields are filled 
    if (jsonData.name == "" || jsonData.cuisine == "" || jsonData.cookingTime == "" || jsonData.ingredients.length == 0 || jsonData.steps.length == 0) {
        alert('All fields are required!');
        return; // Stop execution if validation fails
    }
    if (isNaN(Number(jsonData.cookingTime)) || Number(jsonData.cookingTime) <= 0) {
        alert('Cooking time must be a positive number!');
        return; // Stop execution if validation fails
    }
    // Configure the request as PUT to the edit-recipe endpoint with the recipe ID
    var request = new XMLHttpRequest();
    request.open("PUT", "/edit-recipe/" + id, true);
    request.setRequestHeader('Content-Type', 'application/json');
    request.onload = function () {
        response = JSON.parse(request.responseText); // Parse JSON response
        // If the backend confirms success, show an alert and reload the page
        if (response.message == "Recipe updated successfully!") {
            alert('Edited Recipe: ' + jsonData.name + '!');
            document.getElementById('editRecipeModal').classList.remove('show');
            viewRecipes(); // Reload table content
        } else {
            // Show error if update failed
            alert(response.message || 'Failed to update recipe. Please try again.');
        }
    };
    // Send the JSON data to the server
    request.send(JSON.stringify(jsonData));
}

var editModal = document.getElementById('editRecipeModal');

editModal.querySelectorAll('[data-dismiss="modal"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
        editModal.classList.remove('show');
    });
});

editModal.addEventListener('click', function (e) {
    if (e.target === editModal) editModal.classList.remove('show');
});