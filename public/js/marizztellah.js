const UNITS = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'piece', 'pinch'];
 
function addIngredientRow() {
    const row = document.createElement('div');
    row.className = 'ingredient-row';
    row.innerHTML = `
        <input type="text" class="ing-name" placeholder="Ingredient name">
        <input type="number" class="ing-qty" placeholder="Qty" step="any" min="0">
        <select class="ing-unit" style="flex: 0 0 6rem; width: auto;">
            ${UNITS.map(u => `<option value="${u}">${u}</option>`).join('')}
        </select>
        <button type="button" class="remove-ing" aria-label="Remove ingredient" title="Remove ingredient">&times;</button>`;
    row.querySelector('.remove-ing').addEventListener('click', () => row.remove());
    document.getElementById('ingredientList').appendChild(row);
}
 
function showMessage(text, isError) {
    const box = document.getElementById('createRecipeMessage');
    box.textContent = text;
    box.className = isError ? 'message error' : 'message success';
}
 
// Client-side validation for quick feedback (the backend validates again)
function validateForm(recipe) {
    if (recipe.name === '') return 'Recipe name is required.';
    if (recipe.name.length < 3 || recipe.name.length > 50) return 'Recipe name must be 3 to 50 characters.';
    if (recipe.category === '') return 'Category is required.';
    if (!Number.isInteger(Number(recipe.cookingTime)) || Number(recipe.cookingTime) < 1) {
        return 'Cooking time must be a whole number of minutes (at least 1).';
    }
    if (!Number.isInteger(Number(recipe.servings)) || Number(recipe.servings) < 1) {
        return 'Servings must be a whole number (at least 1).';
    }
    if (recipe.ingredients.length === 0) return 'Add at least one ingredient.';
 
    const seen = new Set();
    for (const ing of recipe.ingredients) {
        if (ing.name === '') return 'Every ingredient needs a name.';
        if (isNaN(Number(ing.quantity)) || Number(ing.quantity) <= 0) {
            return `Quantity for "${ing.name}" must be greater than 0.`;
        }
        if (seen.has(ing.name.toLowerCase())) return `"${ing.name}" is listed more than once.`;
        seen.add(ing.name.toLowerCase());
    }
    if (recipe.steps.length === 0) return 'Add at least one step.';
    return null;
}
 
function collectForm() {
    return {
        name: document.getElementById('recipeName').value.trim(),
        description: document.getElementById('recipeDescription').value.trim(),
        category: document.getElementById('recipeCategory').value.trim(),
        cookingTime: document.getElementById('recipeCookingTime').value,
        servings: document.getElementById('recipeServings').value,
        ingredients: Array.from(document.querySelectorAll('.ingredient-row')).map(row => ({
            name: row.querySelector('.ing-name').value.trim(),
            quantity: row.querySelector('.ing-qty').value,
            unit: row.querySelector('.ing-unit').value
        })),
        // one step per line
        steps: document.getElementById('recipeSteps').value
            .split('\n').map(s => s.trim()).filter(s => s !== '')
    };
}
 
async function createRecipe(event) {
    event.preventDefault();
    const recipe = collectForm();
 
    const error = validateForm(recipe);
    if (error) {
        showMessage(error, true);
        return;
    }
 
    try {
        const response = await fetch('/add-recipe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(recipe)
        });
        const result = await response.json();
 
        if (response.status === 201) {
            showMessage(result.message, false);
            document.getElementById('createRecipeForm').reset();
            document.getElementById('ingredientList').innerHTML = '';
            addIngredientRow();
        } else {
            showMessage(result.message, true);
        }
    } catch (err) {
        showMessage('Could not reach the server. Please try again.', true);
    }
}
 
document.addEventListener('DOMContentLoaded', () => {
    addIngredientRow();
    document.getElementById('addIngredientBtn').addEventListener('click', addIngredientRow);
    document.getElementById('createRecipeForm').addEventListener('submit', createRecipe);
});
 