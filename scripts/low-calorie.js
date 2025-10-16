const USDA_API_KEY = 'UY80IrfAOXWpHRft40wkJPDmRd6Sw7Q0a4QLLAGx'; //USDA Api
const SPOONACULAR_API_KEY = "ac0ff9d8c66344cb81cdb77c863838f6"; //spoonacular API


async function getLowCalorieFoodsFromUSDA() {
    const searchTerm = '';
    const maxCalories = 50;

    const response = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${USDA_API_KEY}&query=${searchTerm}&pageSize=50`);
    const data = await response.json();

    const foods = data.foods || [];
    const lowCalorieFoods = [];

    for (const food of foods) {
        const detailResponse = await fetch(
            `https://api.nal.usda.gov/fdc/v1/food/${food.fdcId}?api_key=${USDA_API_KEY}`
        );
        const detailData = await detailResponse.json();

        const nutrients = detailData.foodNutrients || [];
        if (nutrients.length === 0) {
            console.warn(`No nutrients data for food ID ${food.fdcId}`);
            continue; // skip this item
        }

        const caloriesNutrient = nutrients.find(n => n.nutrientName === 'Energy' && n.unitName === 'kcal');

        if (caloriesNutrient && caloriesNutrient.value <= maxCalories) {
            lowCalorieFoods.push({
                description: food.description,
                calories: caloriesNutrient.value,
            });
        }
    }
    return lowCalorieFoods;
}

async function getLowCalorieFoodsAndRecipes() {
    const lowCalFoods = await getLowCalorieFoodsFromUSDA();

    const container = document.getElementById('recipe-recommend');
    container.innerHTML = '';

    // Create food cards
    lowCalFoods.forEach(food => {
      const card = document.createElement('div');
      card.className = 'card';

      const title = document.createElement('h3');
      title.textContent = food.description;
      card.appendChild(title);

      const calories = document.createElement('p');
      calories.textContent = `Calories: ${food.calories}`;
      card.appendChild(calories);

      container.appendChild(card);
    });

    // Fetch and add a recipe card
    const recipeResponse = await fetch(`https://api.spoonacular.com/recipes/complexSearch?apiKey=${SPOONACULAR_API_KEY}&maxCalories=300&number=1&addRecipeInformation=true`);
    const recipeData = await recipeResponse.json();

    if (recipeData.results && recipeData.results.length > 0) {
      const recipe = recipeData.results[0];

      const recipeCard = document.createElement('div');
      recipeCard.className = 'card';

      const recipeTitle = document.createElement('h3');
      recipeTitle.textContent = recipe.title;
      recipeCard.appendChild(recipeTitle);

      const link = document.createElement('a');
      link.href = recipe.sourceUrl;
      link.target = '_blank';
      link.textContent = 'View Recipe';
      recipeCard.appendChild(link);

      container.appendChild(recipeCard);
    }
  }

  // Call the main function after the page loads
  window.onload = () => {
    getLowCalorieFoodsAndRecipes();
};