// The custom 10x10 grid with all your words
const gridLetters = [
    ['N','A','N','D','U','U','U','R','F','U'],
    ['W','U','N','N','O','M','K','T','S','U'],
    ['P','B','A','L','A','H','H','H','M','B'],
    ['B','E','E','B','U','U','C','V','N','B'],
    ['X','O','J','N','A','Y','L','W','Y','U'],
    ['K','O','C','H','U','T','Y','R','Q','B'],
    ['O','J','N','J','U','N','J','O','P','W'],
    ['B','A','B','Y','Z','D','G','L','X','A'],
    ['I','H','B','A','B','E','S','C','D','E'],
    ['U','C','V','P','Q','L','O','V','E','R']
];

// Defining where the words actually start and end (Row, Column)
// Fixed the coordinates for Beebuu!
const targetWords = [
    { name: "Nanduuu", start: [0,0], end: [0,6], found: false },
    { name: "Balahhh", start: [2,1], end: [2,7], found: false },
    { name: "Kochuty", start: [5,0], end: [5,6], found: false },
    { name: "Beebuu",  start: [3,0], end: [3,5], found: false }, // FIXED
    { name: "Baby",    start: [7,0], end: [7,3], found: false },
    { name: "Babes",   start: [8,2], end: [8,6], found: false },
    { name: "Njunjo",  start: [6,2], end: [6,7], found: false },
    { name: "Monnu",   start: [1,5], end: [1,1], found: false }, // Backwards
    { name: "Anjo",    start: [4,4], end: [4,1], found: false }, // Backwards
    { name: "Bubbuu",  start: [5,9], end: [0,9], found: false }  // Upwards
];

let firstClick = null;

// Initialize the game when the page loads
window.onload = () => {
    buildGrid();
    buildWordList();
};

function buildGrid() {
    const container = document.getElementById('grid-container');
    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            cell.id = `cell-${r}-${c}`;
            cell.innerText = gridLetters[r][c];
            cell.onclick = () => handleCellClick(r, c);
            container.appendChild(cell);
        }
    }
}

// Helper function to create the "B _ _ _ _ u" format
function getMaskedWord(word) {
    if (word.length <= 2) return word;
    const firstLetter = word.charAt(0);
    const lastLetter = word.charAt(word.length - 1);
    const blanks = Array(word.length - 2).fill('_').join(' ');
    return `${firstLetter} ${blanks} ${lastLetter}`;
}

function buildWordList() {
    const list = document.getElementById('word-list');
    targetWords.forEach((word, index) => {
        const li = document.createElement('li');
        li.id = `word-${index}`;
        // Show masked word initially
        li.innerText = getMaskedWord(word.name);
        list.appendChild(li);
    });
}

function handleCellClick(row, col) {
    if (!firstClick) {
        // First click
        firstClick = { r: row, c: col };
        document.getElementById(`cell-${row}-${col}`).classList.add('pending');
    } else {
        // Second click
        let secondClick = { r: row, c: col };
        checkWordMatch(firstClick, secondClick);
        
        // Remove the pink highlight from the first click
        document.getElementById(`cell-${firstClick.r}-${firstClick.c}`).classList.remove('pending');
        firstClick = null; 
    }
}

function checkWordMatch(pos1, pos2) {
    for (let i = 0; i < targetWords.length; i++) {
        let w = targetWords[i];
        if (w.found) continue;

        // Check if the two clicks match the start/end points (in either order)
        let matchForward = (pos1.r === w.start[0] && pos1.c === w.start[1] && pos2.r === w.end[0] && pos2.c === w.end[1]);
        let matchBackward = (pos1.r === w.end[0] && pos1.c === w.end[1] && pos2.r === w.start[0] && pos2.c === w.start[1]);

        if (matchForward || matchBackward) {
            w.found = true;
            highlightGridWord(w);
            
            // Reveal the full word and cross it out!
            const listItem = document.getElementById(`word-${i}`);
            listItem.innerText = w.name; 
            listItem.classList.add('word-found');
            
            checkWinCondition();
            return;
        }
    }
}

function highlightGridWord(w) {
    // Calculate the direction to draw the green line
    let rStep = Math.sign(w.end[0] - w.start[0]);
    let cStep = Math.sign(w.end[1] - w.start[1]);
    let length = Math.max(Math.abs(w.end[0] - w.start[0]), Math.abs(w.end[1] - w.start[1])) + 1;

    let r = w.start[0];
    let c = w.start[1];
    
    for (let i = 0; i < length; i++) {
        document.getElementById(`cell-${r}-${c}`).classList.add('found');
        r += rStep;
        c += cStep;
    }
}

function checkWinCondition() {
    const allFound = targetWords.every(w => w.found === true);
    if (allFound) {
        document.getElementById('next-level-btn').style.display = 'inline-block';
        document.getElementById('next-level-btn').animate([
            { opacity: 0, transform: 'scale(0.9)' },
            { opacity: 1, transform: 'scale(1)' }
        ], { duration: 400, fill: 'forwards' });
    }
}

function showHint() {
    document.getElementById("hint-text").style.display = "block";
}

function nextLevel() {
    // Updated link to point to Level 3!
    window.location.href = "compliments.html"; 
}