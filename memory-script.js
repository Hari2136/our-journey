// The Master List of compliments with "forgiving" aliases
const memoryData = [
    { text: "Pretty", keys: ["pretty", "prety", "prity"] },
    { text: "Cutie", keys: ["cutie", "cute", "cuty"] },
    { text: "Beautiful", keys: ["beautiful", "beutiful", "beautyful"] },
    { text: "Gorgeous", keys: ["gorgeous", "gorg", "gorgeus", "gorgous"] },
    { text: "Kind", keys: ["kind"] },
    { text: "Funny", keys: ["funny", "funy"] },
    { text: "Hot", keys: ["hot"] },
    { text: "Sexy", keys: ["sexy", "sexi"] },
    { text: "Adorable", keys: ["adorable", "adorble", "adoreable"] },
    { text: "Patootie", keys: ["patootie", "patutie", "patooty"] },
    { text: "Kissable", keys: ["kissable", "kisable"] },
    { text: "Lovable", keys: ["lovable", "loveable"] },
    { text: "Thoughtful", keys: ["thoughtful", "thotful", "thougful"] },
    { text: "Helpful", keys: ["helpful", "helpfull"] },
    { text: "Caring", keys: ["caring", "careing"] },
    { text: "Loving", keys: ["loving", "loveing"] },
    { text: "Selfless", keys: ["selfless", "selfles"] },
    { text: "Hardworking", keys: ["hardworking", "hard worker", "hard work", "hard working"] },
    { text: "Amazing", keys: ["amazing", "amazeing", "amzing"] },
    { text: "Cool", keys: ["cool"] },
    { text: "Best Partner Ever", keys: ["best partner", "partner", "best partner ever"] },
    { text: "Best Wife", keys: ["best wife", "wife", "best wife ever"] },
    { text: "Best Girlfriend", keys: ["best girlfriend", "best gf", "gf", "best gf ever", "girlfriend"] },
    { text: "Best Friend", keys: ["best friend", "bestie", "best friend ever", "friend"] },
    { text: "Best Distraction", keys: ["best distraction", "distraction"] },
    { text: "My Drug for life", keys: ["drug", "my drug", "drug for life", "my drug for life"] },
    { text: "The Love of my Life", keys: ["love of my life", "love of life", "loml", "the love of my life"] }
];

// Array of random cute pets to spawn
const pets = ['🐶', '🐱', '🐕', '🐈', '🐩', '🐾', '😻', '🐶'];

let foundCount = 0;
const totalToFind = memoryData.length;
let thresholdReached = false; // NEW: tracks if we already showed the early win message

// Allow pressing "Enter" to submit
document.getElementById("compliment-input").addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        checkMemory();
    }
});

function checkMemory() {
    const inputEl = document.getElementById("compliment-input");
    const feedbackMsg = document.getElementById("feedback-message");
    
    // Normalize the input: lowercase, trim spaces, remove punctuation
    let guess = inputEl.value.toLowerCase().replace(/[^\w\s]|_/g, "").replace(/\s+/g, " ").trim();

    if (guess === "") return;

    let matchFound = false;

    for (let i = 0; i < memoryData.length; i++) {
        let item = memoryData[i];
        
        // Skip if she already found this one
        if (item.found) continue;

        // Check if her guess matches any of the allowed keys/aliases
        if (item.keys.includes(guess)) {
            
            // It's a match!
            item.found = true;
            matchFound = true;
            foundCount++;
            
            // Update UI
            document.getElementById("score-text").innerText = foundCount;
            feedbackMsg.innerText = "Got one! ✨";
            feedbackMsg.style.color = "#10b981"; // Green success text
            inputEl.value = ""; // Clear input for next guess
            
            // Spawn a pet and add to found list
            spawnPet();
            addFoundWord(item.text);

            break; // Stop looking through the list
        }
    }

    if (!matchFound) {
        // Check if she typed something she already found
        let alreadyFound = memoryData.some(item => item.found && item.keys.includes(guess));
        if (alreadyFound) {
            feedbackMsg.innerText = "You already got that one! Try another 💕";
            feedbackMsg.style.color = "#f59e0b"; // Orange warning text
        } else {
            feedbackMsg.innerText = "Hmm, not quite! Try again 🤔";
            feedbackMsg.style.color = "#ef4444"; // Red error text
        }
    }

    // Check Early Win Condition (Lowered to 6!)
    if (foundCount >= 6) {
        document.getElementById("next-btn").style.display = "inline-block";
        
        // Show a special message the exact moment she hits 6
        if (!thresholdReached) {
            feedbackMsg.innerText = "You remembered enough to proceed! But you can keep guessing if you want more pets 🐶💕";
            feedbackMsg.style.color = "#db2777"; // Cute pink text
            thresholdReached = true;
        }
    }
    
    // If she somehow gets all 27 perfectly
    if (foundCount === totalToFind) {
        feedbackMsg.innerText = "WOW! Perfect memory! You caught every single one! 🏆💕";
    }
}

function spawnPet() {
    const container = document.getElementById("pets-container");
    const petEl = document.createElement("div");
    petEl.className = "pet-icon";
    
    // Pick a random pet from the array
    const randomPet = pets[Math.floor(Math.random() * pets.length)];
    petEl.innerText = randomPet;
    
    container.appendChild(petEl);
}

function addFoundWord(word) {
    const list = document.getElementById("found-list");
    const wordEl = document.createElement("div");
    wordEl.className = "found-item";
    wordEl.innerText = word;
    list.appendChild(wordEl);
}

function nextLevel() {
    // We will link this to the grand finale!
    window.location.href = "finale.html"; 
}