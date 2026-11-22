const fs = require('fs').promises;
const path = require('path');
const RECIPES_FILE = path.join('utils', 'recipes.json');
async function editRecipe(req, res) {
    try {
        const { id } = req.params;
        const { name, cuisine, cookingTime, ingredients, steps } = req.body;
        let recipes = [];
        try {
            const data = await fs.readFile(RECIPES_FILE, 'utf8');
            recipes = JSON.parse(data);
        } catch (err) {
            if (err.code === 'ENOENT') {
                return res.status(404).json({ message: 'No recipes found to edit.' });
            } else {
                throw err;
            }
        }
        const recipeIndex = recipes.findIndex(r => r.id == id);
        if (recipeIndex === -1) {
            return res.status(404).json({ message: 'Recipe not found.' });
        }
        if (name !== undefined && name.trim() === '') {
            return res.status(400).json({ message: 'Recipe name cannot be empty.' });
        }
        if (cookingTime !== undefined && (isNaN(Number(cookingTime)) || Number(cookingTime) <= 0)) {
            return res.status(400).json({ message: 'Cooking time must be a positive number.' });
        }
        if (name !== undefined) {
            const isDuplicate = recipes.some(r =>
                r.name == name.trim() &&
                r.id != id
            );
            if (isDuplicate) {
                return res.status(409).json({ message: 'A recipe with that name already exists.' });
            }
        }
        // Update recipe fields
        recipes[recipeIndex] = {
            ...recipes[recipeIndex],
            name: name || recipes[recipeIndex].name,
            cuisine: cuisine || recipes[recipeIndex].cuisine,
            cookingTime: Number(cookingTime) || recipes[recipeIndex].cookingTime,
            ingredients: ingredients || recipes[recipeIndex].ingredients,
            steps: steps || recipes[recipeIndex].steps
        };
        await fs.writeFile(RECIPES_FILE, JSON.stringify(recipes, null, 2),
            'utf8');
        return res.status(200).json({
            message: 'Recipe updated successfully!',
            recipe: recipes[recipeIndex]
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
}
module.exports = { editRecipe };