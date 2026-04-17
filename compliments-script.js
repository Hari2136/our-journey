// --- Configuration ---

const complimentListNormal = [
    "Pretty", "Cutie", "Beautiful", "Gorgeous", "Kind", "Funny", "Hot", 
    "Sexy", "Adorable", "Patootie", "Kissable", "Lovable", "Thoughtful", 
    "Helpful", "Caring", "Loving", "Selfless", "Hardworking", "Amazing", 
    "Cool", "Best Partner Ever", "Best Wife", "Best Girlfriend", 
    "Best Friend", "Best Distraction", "My Drug for life"
];

const finaleComplimentText = "The Love of my Life";

// NEW: Array of cute encouraging messages!
const encouragingMessages = [
    "Keep going, my love! 💕",
    "So many wonderful things about you! ✨",
    "The jar is filling up with love! 🥺",
    "Don't stop now, gorgeous! 🌸",
    "I could do this all day... ❤️",
    "You are all of these and more! 🦋",
    "Dropping some sweetness in! 🍯",
    "Still so many more to go! 🥰",
    "Yep, definitely that one too! 😘"
];

// Physics factor: How dramatic is the swing? (Higher = more swing)
const dragPhysicsFactor = 1.3; 
// How much does the rotation decay when mouse stops (0 to 1)
const rotationDecay = 0.85; 

// --- Game State & DOM Elements ---

let complimentsInJar = 0;
const totalNormalCount = complimentListNormal.length;
let finalItemTriggered = false;

const listContainer = document.getElementById('compliments-list');
const jarGlass = document.querySelector('.jar-glass');
const liquid = document.getElementById('liquid');
const subtitleText = document.querySelector('.subtitle'); // NEW: Grab the subtitle element

// Custom Drag State Vars
let draggedElement = null;
let currentRotation = 0;
let prevMouseX = 0;
let offsetX = 0; 
let offsetY = 0;

// --- Initialization ---

window.onload = () => {
    buildComplimentList();
    setupCustomDragListeners();
    setInterval(createHeartBubble, 1000);
};

// 1. Populates the list with normal compliments
function buildComplimentList() {
    complimentListNormal.forEach(text => createPaperCutout(text, false));
}

// 2. Helper to create a DOM paper cutout
function createPaperCutout(text, isFinaleItem) {
    const item = document.createElement('div');
    item.className = 'compliment-item';
    if (isFinaleItem) item.classList.add('finale-item');
    item.innerText = text;
    
    const randomRot = (Math.random() - 0.5) * 4; 
    item.style.transform = `rotate(${randomRot}deg)`;
    
    item.addEventListener('mousedown', onMouseDown);
    item.addEventListener('touchstart', onTouchStart, {passive: false});

    listContainer.appendChild(item);
}

// --- Custom Drag Logic ---

function onMouseDown(e) { startDrag(e.clientX, e.clientY, e.target); }
function onTouchStart(e) { 
    if (e.touches.length === 1) {
        startDrag(e.touches[0].clientX, e.touches[0].clientY, e.target);
    }
}

function startDrag(clientX, clientY, target) {
    if (!target.classList.contains('compliment-item')) return;
    
    draggedElement = target;
    const rect = draggedElement.getBoundingClientRect();
    
    offsetX = clientX - rect.left;
    offsetY = clientY - rect.top;
    prevMouseX = clientX;
    currentRotation = 0;

    draggedElement.classList.add('dragging');
    
    draggedElement.style.left = `${clientX - offsetX}px`;
    draggedElement.style.top = `${clientY - offsetY}px`;
    
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('touchmove', onTouchMove, {passive: false});
    window.addEventListener('touchend', onTouchUp);
    
    requestAnimationFrame(physicsLoop);
}

function onMouseMove(e) { handleMove(e.clientX, e.clientY); }
function onTouchMove(e) {
    if (e.touches.length === 1) {
        e.preventDefault(); 
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
    }
}

function handleMove(clientX, clientY) {
    if (!draggedElement) return;

    draggedElement.style.left = `${clientX - offsetX}px`;
    draggedElement.style.top = `${clientY - offsetY}px`;

    const deltaX = clientX - prevMouseX;
    let targetRotation = -deltaX * dragPhysicsFactor;
    
    const maxSwing = 50;
    targetRotation = Math.max(-maxSwing, Math.min(maxSwing, targetRotation));
    
    currentRotation += (targetRotation - currentRotation) * 0.3;
    prevMouseX = clientX;

    if (isOverJar(clientX, clientY)) {
        jarGlass.classList.add('over');
    } else {
        jarGlass.classList.remove('over');
    }
}

function physicsLoop() {
    if (!draggedElement) return;
    draggedElement.style.transform = `rotate(${currentRotation}deg)`;
    currentRotation *= rotationDecay;
    if (Math.abs(currentRotation) < 0.1) currentRotation = 0;
    requestAnimationFrame(physicsLoop);
}

function onMouseUp(e) { handleDrop(e.clientX, e.clientY); }
function onTouchUp(e) {
    if (draggedElement) {
        const rect = draggedElement.getBoundingClientRect();
        handleDrop(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
}

function handleDrop(clientX, clientY) {
    if (!draggedElement) return;
    
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchUp);
    
    jarGlass.classList.remove('over');
    draggedElement.classList.remove('dragging');

    if (isOverJar(clientX, clientY)) {
        dissolveIntoJar(draggedElement);
    } else {
        draggedElement.style.transition = 'all 0.3s ease-out';
        draggedElement.style.position = 'relative';
        draggedElement.style.left = '0px';
        draggedElement.style.top = '0px';
        draggedElement.style.transform = 'rotate(0deg)';
        
        const el = draggedElement;
        setTimeout(() => { el.style.transition = 'box-shadow 0.2s, transform 0.1s ease-out'; }, 300);
    }

    draggedElement = null;
}

function isOverJar(x, y) {
    const jarRect = jarGlass.getBoundingClientRect();
    return (
        x >= jarRect.left &&
        x <= jarRect.right &&
        y >= (jarRect.top - 50) && 
        y <= jarRect.bottom
    );
}

// --- Game Logic: Filling the Jar & Finale ---

function dissolveIntoJar(element) {
    element.style.pointerEvents = 'none'; 
    element.style.animation = 'dissolve 0.6s forwards ease-in';
    
    setTimeout(() => { element.remove(); }, 600);
    
    complimentsInJar++;
    updateLiquidLevel();
    
    // NEW: Update the subtitle text with a random cute message!
    if (!finalItemTriggered && complimentsInJar < totalNormalCount) {
        const randomMsg = encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
        subtitleText.innerText = randomMsg;
    }
    
    for(let i=0; i<3; i++) setTimeout(createHeartBubble, i*150);

    if (!finalItemTriggered && complimentsInJar === totalNormalCount) {
        triggerFinaleSpawn();
    } else if (finalItemTriggered && element.classList.contains('finale-item')) {
        startFullFillFinale();
    }
}

function updateLiquidLevel() {
    let percentage = (complimentsInJar / totalNormalCount) * 100;
    if (percentage > 95) percentage = 110; 
    liquid.style.height = `${percentage}%`;
}

function triggerFinaleSpawn() {
    finalItemTriggered = true;
    setTimeout(() => {
        createPaperCutout(finaleComplimentText, true);
        // The script naturally updates the subtitle one last time here!
        subtitleText.innerText = "And finally, the most important one... ❤️";
    }, 800);
}

function startFullFillFinale() {
    liquid.style.transition = 'height 2s ease-in';
    liquid.style.height = '150%'; 
    
    const bubbleInt = setInterval(createHeartBubble, 100);

    setTimeout(() => {
        document.getElementById('finale-overlay').classList.add('active');
        clearInterval(bubbleInt); 
    }, 1500);
}

function createHeartBubble() {
    if (complimentsInJar === 0 && !finalItemTriggered) return;

    const heart = document.createElement('div');
    heart.className = 'heart-bubble';
    
    const randomLeft = 10 + Math.random() * 80; 
    heart.style.left = `${randomLeft}%`;
    
    const scale = 0.5 + Math.random() * 0.7;
    heart.style.transform += ` scale(${scale})`;
    
    const duration = 2 + Math.random() * 2;
    heart.style.animationDuration = `${duration}s`;

    liquid.appendChild(heart);
    
    setTimeout(() => { heart.remove(); }, duration * 1000);
}

function nextLevel() {
    // This will instantly take her to the quiz!
    window.location.href = "quiz.html"; 
}