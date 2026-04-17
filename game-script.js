// --- Game Data ---
const targetFoods = [
    "Qahwa Loaded Fries",
    "French Corner Chicken Momos",
    "That one shop next to Half $ Broasted Chicken",
    "Lapinos Pizza",
    "Cream of Mushroom",
    "Alfaham Mandi"
];

// The distractor items she needs to avoid!
const badFoods = [
    "Raw Broccoli", "Dish Soap", "Cardboard Box", 
    "Soggy Cereal", "A literal shoe", "Black Licorice", 
    "Stale Crackers", "Boiled Tofu"
];

// Combine into one pool
let spawnPool = [];
targetFoods.forEach(food => spawnPool.push({ text: food, isTarget: true }));
badFoods.forEach(food => spawnPool.push({ text: food, isTarget: false }));

// --- Game State ---
const board = document.getElementById("game-board");
const basket = document.getElementById("basket");
const scoreText = document.getElementById("score-text");

let gameActive = false;
let score = 0;
let basketX = 250; // Initial middle position
let fallingObjects = [];
let spawnInterval;
let animationFrame;

// --- Controls ---

// Mouse control
board.addEventListener("mousemove", (e) => {
    if (!gameActive) return;
    const rect = board.getBoundingClientRect();
    let x = e.clientX - rect.left;
    updateBasketPosition(x);
});

// Touch control for phones
board.addEventListener("touchmove", (e) => {
    if (!gameActive) return;
    e.preventDefault(); // Stop screen from scrolling
    const rect = board.getBoundingClientRect();
    let x = e.touches[0].clientX - rect.left;
    updateBasketPosition(x);
});

function updateBasketPosition(x) {
    // Keep basket within the board bounds
    const boardWidth = board.clientWidth;
    x = Math.max(30, Math.min(x, boardWidth - 30));
    basketX = x;
    basket.style.left = `${basketX}px`;
}

// --- Game Engine ---

function startGame() {
    document.getElementById("start-screen").style.display = "none";
    gameActive = true;
    
    // Spawn an item every 1.5 seconds
    spawnInterval = setInterval(spawnItem, 1500);
    
    // Start the physics loop
    gameLoop();
}

function spawnItem() {
    if (!gameActive || spawnPool.length === 0) return;

    // Pick a random food from the current pool
    const randomIndex = Math.floor(Math.random() * spawnPool.length);
    const itemData = spawnPool[randomIndex];

    // Create the DOM element
    const el = document.createElement("div");
    el.className = "food-item";
    el.innerText = itemData.text;
    
    // Random horizontal starting position
    const startX = 40 + Math.random() * (board.clientWidth - 80);
    
    board.appendChild(el);

    // Physics object
    fallingObjects.push({
        element: el,
        data: itemData,
        poolIndex: randomIndex, // Track where it came from so we can remove targets
        x: startX,
        y: -50, // Start above the board
        vy: 2.5 + Math.random() * 1.5, // Random falling speed
        vx: 0, // Horizontal speed (used if it bounces)
        rotation: 0,
        bounced: false
    });
}

function gameLoop() {
    if (!gameActive) return;

    const basketRect = basket.getBoundingClientRect();

    for (let i = fallingObjects.length - 1; i >= 0; i--) {
        let obj = fallingObjects[i];
        
        // Apply Physics
        obj.y += obj.vy;
        obj.x += obj.vx;
        
        // If it was bounced, add gravity and spin
        if (obj.bounced) {
            obj.vy += 0.4; // Gravity pulling it back down
            obj.rotation += obj.vx * 2; // Spin based on horizontal speed
        }

        obj.element.style.transform = `translate(-50%, ${obj.y}px) rotate(${obj.rotation}deg)`;
        obj.element.style.left = `${obj.x}px`;

        // Check if it fell completely off the bottom
        if (obj.y > board.clientHeight + 100) {
            obj.element.remove();
            fallingObjects.splice(i, 1);
            continue; // It recirculates naturally because it's still in the spawnPool
        }

        // Collision Detection (Only if it hasn't bounced already)
        if (!obj.bounced) {
            const itemRect = obj.element.getBoundingClientRect();
            
            // Simple overlap check
            if (
                itemRect.bottom >= basketRect.top + 10 &&
                itemRect.top <= basketRect.bottom &&
                itemRect.right >= basketRect.left &&
                itemRect.left <= basketRect.right
            ) {
                // Hit the basket!
                if (obj.data.isTarget) {
                    // CAUGHT A TARGET!
                    catchTarget(obj, i);
                } else {
                    // HIT A BAD FOOD - BOUNCE IT!
                    bounceBadFood(obj);
                }
            }
        }
    }

    animationFrame = requestAnimationFrame(gameLoop);
}

function catchTarget(obj, indexInArray) {
    // 1. Remove from screen
    obj.element.remove();
    fallingObjects.splice(indexInArray, 1);
    
    // 2. Remove permanently from the spawn pool so it doesn't fall again
    const poolIndex = spawnPool.indexOf(obj.data);
    if (poolIndex > -1) {
        spawnPool.splice(poolIndex, 1);
    }

    // 3. Update Score
    score++;
    scoreText.innerText = score;

    // 4. Check Win Condition
    if (score === targetFoods.length) {
        endGame();
    }
}

function bounceBadFood(obj) {
    obj.bounced = true;
    obj.vy = -8; // Shoot it upwards!
    obj.vx = (Math.random() - 0.5) * 10; // Shoot it randomly left or right!
    obj.element.style.borderColor = "#ef4444"; // Turn border red
    obj.element.style.color = "#ef4444";
}

function endGame() {
    gameActive = false;
    clearInterval(spawnInterval);
    
    // Hide game board and show win screen
    document.querySelector(".game-wrapper").style.display = "none";
    document.getElementById("win-screen").style.display = "block";
}

// --- The Reward ---

function showReward() {
    const btn = document.getElementById("reward-btn");
    const cringeText = document.getElementById("cringe-line");
    const nextBtn = document.getElementById("next-btn");

    btn.style.display = "none";
    
    // Extremely cringe but thematic pickup line
    cringeText.innerText = "Are you a plate of Cream of Mushroom soup? Because you make my heart turn to mush 🥺🍄❤️";
    
    cringeText.style.display = "block";
    nextBtn.style.display = "inline-block";
}

function nextLevel() {
    // Links the falling food game to the memory game
    window.location.href = "memory.html"; 
}