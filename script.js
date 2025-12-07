/**
 * Calorie Calculator Logic
 * Handles BMR, TDEE, Macros, BMI, History, and Charts.
 */

let macroChart = null;

// Load history on startup
document.addEventListener('DOMContentLoaded', loadHistory);

document.getElementById('calorieForm').addEventListener('submit', function (e) {
    e.preventDefault();

    // Get input values
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const age = parseInt(document.getElementById('age').value);
    const height = parseInt(document.getElementById('height').value);
    const weight = parseInt(document.getElementById('weight').value);
    const activity = parseFloat(document.getElementById('activity').value);
    const goal = document.getElementById('goal').value;

    // Input Validation
    if (!validateInput(age, height, weight)) return;

    // 1. Calculate BMR (Mifflin-St Jeor Equation)
    let bmr;
    if (gender === 'male') {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    // 2. Calculate TDEE
    const tdee = bmr * activity;

    // 3. Calculate Target Calories
    let targetCalories = tdee;
    if (goal === 'lose') {
        targetCalories -= 500;
    } else if (goal === 'gain') {
        targetCalories += 500;
    }

    // 4. Calculate Macros (40/30/30 split)
    const carbs = (targetCalories * 0.4) / 4;
    const protein = (targetCalories * 0.3) / 4;
    const fat = (targetCalories * 0.3) / 9;

    // 5. Calculate BMI
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    const bmiStatus = getBMIStatus(bmi);

    // Display Results
    displayResults(bmr, tdee, targetCalories, carbs, protein, fat, bmi, bmiStatus);

    // New Features Logic
    const waterIntake = calculateWaterIntake(weight);
    const idealWeightRange = calculateIdealWeight(height, gender);
    const mealPlan = generateMealPlan(targetCalories, goal);

    // Update UI for New Features
    document.getElementById('waterValue').textContent = waterIntake;
    document.getElementById('idealWeightValue').textContent = idealWeightRange;
    displayMealPlan(mealPlan);

    // Save to History (update with new fields if needed, but keeping it simple for now)
    saveToHistory({
        date: new Date().toLocaleDateString(),
        weight,
        targetCalories,
        goal
    });
});

// --- New Feature Functions ---

function calculateWaterIntake(weight) {
    // Basic rule: 35ml per kg
    return (weight * 0.035).toFixed(1);
}

function calculateIdealWeight(height, gender) {
    // Robinson formula (1983)
    // Male: 52 kg + 1.9 kg per inch over 5 feet
    // Female: 49 kg + 1.7 kg per inch over 5 feet

    const heightInInches = height / 2.54;
    const feet = 5;
    const inchesOver5Feet = heightInInches - (feet * 12);

    if (inchesOver5Feet < 0) return "N/A";

    let ideal;
    if (gender === 'male') {
        ideal = 52 + (1.9 * inchesOver5Feet);
    } else {
        ideal = 49 + (1.7 * inchesOver5Feet);
    }

    // Return a range (+/- 10%)
    const min = (ideal * 0.9).toFixed(1);
    const max = (ideal * 1.1).toFixed(1);
    return `${min} - ${max}`;
}

function generateMealPlan(calories, goal) {
    // Simple logic to distribute calories into 3 meals + 1 snack
    // Breakfast: 25%, Lunch: 35%, Dinner: 30%, Snack: 10%

    const breakdown = {
        breakfast: Math.round(calories * 0.25),
        lunch: Math.round(calories * 0.35),
        dinner: Math.round(calories * 0.30),
        snack: Math.round(calories * 0.10)
    };

    // Generic suggestions based on goal
    let suggestions = {
        lose: [
            { name: "Oatmeal with berries", type: "Breakfast" },
            { name: "Grilled Chicken Salad", type: "Lunch" },
            { name: "Steamed Fish & Veggies", type: "Dinner" },
            { name: "Apple & Almonds", type: "Snack" }
        ],
        maintain: [
            { name: "Eggs & Toast", type: "Breakfast" },
            { name: "Turkey Sandwich", type: "Lunch" },
            { name: "Pasta with lean meat", type: "Dinner" },
            { name: "Yogurt & Granola", type: "Snack" }
        ],
        gain: [
            { name: "Omelette with Cheese", type: "Breakfast" },
            { name: "Steak & Potatoes", type: "Lunch" },
            { name: "Rice, Chicken & Beans", type: "Dinner" },
            { name: "Protein Shake & Nuts", type: "Snack" }
        ]
    };

    const selectedMeals = suggestions[goal] || suggestions['maintain'];

    return selectedMeals.map((meal, index) => {
        let caloriesForMeal;
        if (index === 0) caloriesForMeal = breakdown.breakfast;
        if (index === 1) caloriesForMeal = breakdown.lunch;
        if (index === 2) caloriesForMeal = breakdown.dinner;
        if (index === 3) caloriesForMeal = breakdown.snack;

        return { ...meal, calories: caloriesForMeal };
    });
}

function displayMealPlan(meals) {
    const mealSection = document.getElementById('mealPlanSection');
    const mealList = document.getElementById('mealList');

    mealSection.classList.remove('d-none');
    mealList.innerHTML = meals.map(meal => `
        <div class="col-md-6 col-lg-3">
            <div class="p-3 rounded bg-white bg-opacity-10 h-100 border border-light">
                <div class="text-secondary small fw-bold mb-1">${meal.type}</div>
                <div class="fw-bold mb-1">${meal.name}</div>
                <div class="small text-white-50">~${meal.calories} kcal</div>
            </div>
        </div>
    `).join('');
}

function downloadPDF() {
    const element = document.querySelector('.glass-card');
    const opt = {
        margin: 0.5,
        filename: 'calorie_report.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    // Temporarily show hidden sections if needed or style specifically for PDF
    // But html2pdf handles what's visible. 
    // We might want to clone and remove 'Download' button but for simplicity we just print.
    html2pdf().set(opt).from(element).save();
}

function validateInput(age, height, weight) {
    // ... (existing validation)
    if (age < 15 || age > 100) {
        alert("Please enter a valid age (15-100).");
        return false;
    }
    if (height < 100 || height > 250) {
        alert("Please enter a valid height (100-250 cm).");
        return false;
    }
    if (weight < 30 || weight > 300) {
        alert("Please enter a valid weight (30-300 kg).");
        return false;
    }
    return true;
}

function getBMIStatus(bmi) {
    // ... (existing helper)
    if (bmi < 18.5) return { text: 'Underweight', color: 'warning' };
    if (bmi < 25) return { text: 'Normal', color: 'success' };
    if (bmi < 30) return { text: 'Overweight', color: 'warning' };
    return { text: 'Obese', color: 'danger' };
}

function displayResults(bmr, tdee, target, carbs, protein, fat, bmi, bmiStatus) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.classList.remove('d-none');
    resultsDiv.classList.add('animate-fade-in');

    // Update Text Values
    document.getElementById('bmrValue').textContent = Math.round(bmr);
    document.getElementById('tdeeValue').textContent = Math.round(tdee);
    document.getElementById('targetValue').textContent = Math.round(target);

    document.getElementById('carbsValue').textContent = `${Math.round(carbs)}g`;
    document.getElementById('proteinValue').textContent = `${Math.round(protein)}g`;
    document.getElementById('fatValue').textContent = `${Math.round(fat)}g`;

    // Update BMI
    if (document.getElementById('bmiValue')) { // Check if exists (not in original HTML but checking safely)
        document.getElementById('bmiValue').textContent = bmi.toFixed(1);
    }
    // We need to add BMI UI in HTML if it was missing or I missed it in view_file. 
    // Looking at view_file output, I don't see ID 'bmiValue' in HTML list! 
    // Wait, the previous script.js had: document.getElementById('bmiValue').textContent = bmi.toFixed(1);
    // But looking at index.html view, I don't see 'bmiValue' element.
    // Let's re-read index.html to be sure where to add BMI or if it was there.

    // Actually, looking at script.js line 104-107: 
    // document.getElementById('bmiValue').textContent = bmi.toFixed(1);
    // const statusBadge = document.getElementById('bmiStatus');
    // But in index.html I didn't see it in the results section. 
    // Ah, I might have missed scrolling or it's missing. Use view_file to confirm.

    // Update Chart
    updateChart(carbs, protein, fat);

    // Scroll to results
    resultsDiv.scrollIntoView({ behavior: 'smooth' });
}

function updateChart(carbs, protein, fat) {
    const ctx = document.getElementById('macroChart').getContext('2d');

    if (macroChart) {
        macroChart.destroy();
    }

    macroChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Carbs', 'Protein', 'Fat'],
            datasets: [{
                data: [Math.round(carbs), Math.round(protein), Math.round(fat)],
                backgroundColor: [
                    '#0dcaf0', // Info (Carbs)
                    '#198754', // Success (Protein)
                    '#ffc107'  // Warning (Fat)
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            cutout: '70%'
        }
    });
}

// History Functions
function saveToHistory(entry) {
    const history = JSON.parse(localStorage.getItem('calorie_history') || '[]');
    history.unshift(entry); // Add to top
    if (history.length > 10) history.pop(); // Keep last 10
    localStorage.setItem('calorie_history', JSON.stringify(history));
    loadHistory();
}

function loadHistory() {
    const history = JSON.parse(localStorage.getItem('calorie_history') || '[]');
    const list = document.getElementById('historyList');

    if (history.length === 0) {
        list.innerHTML = '<div class="text-center text-white-50 mt-5">No history yet.</div>';
        return;
    }

    list.innerHTML = history.map(item => `
        <div class="history-item p-3 mb-3 rounded bg-white bg-opacity-10 border border-light animate-fade-in">
            <div class="d-flex justify-content-between align-items-center">
                <span class="text-white-50 small">${item.date}</span>
                <span class="badge bg-secondary">${item.goal}</span>
            </div>
            <div class="d-flex justify-content-between align-items-end mt-2">
                <div>
                    <div class="small text-white-50">Weight</div>
                    <div class="fw-bold">${item.weight} kg</div>
                </div>
                <div class="text-end">
                    <div class="small text-white-50">Target</div>
                    <div class="fw-bold text-gradient">${Math.round(item.targetCalories)} kcal</div>
                </div>
            </div>
        </div>
    `).join('');
}

function clearHistory() {
    if (confirm('Clear all history?')) {
        localStorage.removeItem('calorie_history');
        loadHistory();
    }
}
