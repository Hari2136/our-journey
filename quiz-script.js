// The Questions Array
const questions = [
    {
        question: "Whats my favourite car from these:",
        options: ["Porsche 911GT", "Lamborghini Aventador", "Toyota Supra", "Nissar GTR"]
    },
    {
        question: "Whats my favourite drink:",
        options: ["Coca cola", "Pepsi", "Your wetn....", "Mountain Dew"]
    },
    {
        question: "Whats my favoutite thing about you:",
        options: ["Pretty eyes", "Cute face", "Nice Body", "Big bo.."]
    },
    {
        question: "My favourite Subject:",
        options: ["Physics", "Chemistry", "Maths", "BabyGirl Studies"]
    },
    {
        question: "Our baby's name:",
        options: ["Galaxy Annihlator", "Optimus Prime", "Asteroid Destroyer", "Pablo"]
    }
];

let currentQuestionIndex = 0;

// DOM Elements
const questionText = document.getElementById("question-text");
const optionsGrid = document.getElementById("options-grid");
const feedbackMsg = document.getElementById("feedback-message");
const nextBtn = document.getElementById("next-btn");

// Initialize Quiz
window.onload = () => {
    loadQuestion();
};

function loadQuestion() {
    feedbackMsg.innerText = "";
    nextBtn.style.display = "none";
    optionsGrid.innerHTML = "";

    const currentQ = questions[currentQuestionIndex];
    questionText.innerText = `${currentQuestionIndex + 1}. ${currentQ.question}`;

    currentQ.options.forEach(option => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.innerText = option;
        btn.onclick = () => selectOption(btn);
        optionsGrid.appendChild(btn);
    });
}

function selectOption(selectedBtn) {
    selectedBtn.classList.add("wrong");
    feedbackMsg.innerText = "❌ Incorrect!";

    const allBtns = document.querySelectorAll(".option-btn");
    allBtns.forEach(btn => {
        btn.classList.add("disabled");
        btn.onclick = null; 
    });

    nextBtn.style.display = "inline-block";
}

function nextQuestion() {
    currentQuestionIndex++;
    
    if (currentQuestionIndex < questions.length) {
        loadQuestion();
    } else {
        document.getElementById("quiz-container").style.display = "none";
        document.getElementById("transition-container").style.display = "block";
    }
}

// --- The Vibe Change ---

function triggerDarkVibe() {
    document.getElementById("transition-container").style.display = "none";
    document.body.classList.add("dark-mode");
    
    setTimeout(() => {
        document.getElementById("finale-container").style.display = "block";
    }, 500);
}

// --- The Button Trick & Finale Logic ---

let isTricked = false;

function handleTrickClick() {
    if (!isTricked) {
        // First click: Trick her
        isTricked = true;
        const trickBtn = document.getElementById("trick-btn");
        const trickText = document.getElementById("trick-text");

        trickBtn.classList.add("tricked");
        trickText.style.opacity = 0;

        setTimeout(() => {
            trickText.innerText = "Absolutely! 😏";
            trickText.style.opacity = 1;
        }, 500); 

    } else {
        // Second click: Finish the game
        finishGame();
    }
}

function finishGame() {
    // Show the final hidden message
    const finalMsg = document.getElementById("final-message");
    finalMsg.style.display = "block";
    
    setTimeout(() => {
        finalMsg.classList.add("visible");
    }, 50);

    // Redirect to Level 5 after she reads it!
    setTimeout(() => {
        window.location.href = "game.html";
    }, 3500); 
}