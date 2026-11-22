const fs = require('fs').promises;
const path = require('path');

const DATA_FILE = path.join(__dirname, 'recipes.json');
const ALLOWED_UNITS = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'piece', 'pinch'];

async function readRecipes() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return data.trim() === '' ? [] : JSON.parse(data);
    } catch (err) {
        if (err.code === 'ENOENT') return [];
        throw err;
    }
}

// Returns an error message string, or null if the input is valid
function validateRecipe(body) {
    const { name, category, cookingTime, servings, ingredients, steps } = body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
        return 'Recipe name is required.';
    }
    if (name.trim().length < 3 || name.trim().length > 50) {
        return 'Recipe name must be between 3 and 50 characters.';
    }
    if (!category || typeof category !== 'string' || category.trim() === '') {
        return 'Category is required.';
    }
    if (!Number.isInteger(Number(cookingTime)) || Number(cookingTime) < 1 || Number(cookingTime) > 1440) {
        return 'Cooking time must be a whole number of minutes between 1 and 1440.';
    }
    if (!Number.isInteger(Number(servings)) || Number(servings) < 1 || Number(servings) > 50) {
        return 'Servings must be a whole number between 1 and 50.';
    }
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
        return 'At least one ingredient is required.';
    }

    const seen = new Set();
    for (const ing of ingredients) {
        if (!ing || typeof ing.name !== 'string' || ing.name.trim() === '') {
            return 'Every ingredient must have a name.';
        }
        const qty = Number(ing.quantity);
        if (isNaN(qty) || qty <= 0) {
            return `Quantity for "${ing.name}" must be a number greater than 0.`;
        }
        if (!ALLOWED_UNITS.includes(ing.unit)) {
            return `Unit for "${ing.name}" must be one of: ${ALLOWED_UNITS.join(', ')}.`;
        }
        const key = ing.name.trim().toLowerCase();
        if (seen.has(key)) {
            return `Ingredient "${ing.name}" is listed more than once.`;
        }
        seen.add(key);
    }

    if (!Array.isArray(steps) || steps.length === 0 ||
        steps.some(s => typeof s !== 'string' || s.trim() === '')) {
        return 'At least one non-empty step is required.';
    }

    return null;
}

async function addRecipe(req, res) {
    try {
        const body = req.body || {};

        // Error scenarios: missing/invalid fields or ingredients
        const error = validateRecipe(body);
        if (error) {
            return res.status(400).json({ message: error });
        }

        const recipes = await readRecipes();

        // Error scenario: duplicate recipe name
        const nameKey = body.name.trim().toLowerCase();
        if (recipes.some(r => r.name.trim().toLowerCase() === nameKey)) {
            return res.status(409).json({ message: 'A recipe with this name already exists.' });
        }

        // Success scenario
        const newId = recipes.length > 0 ? Math.max(...recipes.map(r => r.id)) + 1 : 1;
        const newRecipe = {
            id: newId,
            name: body.name.trim(),
            description: (body.description || '').trim(),
            category: body.category.trim(),
            cookingTime: Number(body.cookingTime),
            servings: Number(body.servings),
            ingredients: body.ingredients.map(i => ({
                name: i.name.trim(),
                quantity: Number(i.quantity),
                unit: i.unit
            })),
            steps: body.steps.map(s => s.trim())
        };

        recipes.push(newRecipe);
        await fs.writeFile(DATA_FILE, JSON.stringify(recipes, null, 2));

        return res.status(201).json({ message: 'Recipe created successfully.', recipe: newRecipe });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error while creating recipe.' });
    }
}

module.exports = { addRecipe, validateRecipe, ALLOWED_UNITS };