// --- Game Data ---
const journeyEvents = [
    {
        name: "Met on Video Call",
        icon: '<svg class="pixel-art" width="40" height="30" viewBox="0 0 10 7"><rect x="1" y="1" width="8" height="5" fill="#4b5563" /><rect x="2" y="2" width="6" height="3" fill="#ffffff" /><rect x="6" y="2" width="1" height="1" fill="#ec4899" /></svg>'
    },
    {
        name: "First Movies",
        icon: '<svg class="pixel-art" width="30" height="30" viewBox="0 0 10 10"><circle cx="4" cy="5" r="3" fill="#1f2937" /><rect x="1" y="5" width="8" height="2" fill="#1f2937" /></svg>'
    },
    {
        name: "The Lighthouse",
        icon: '<svg class="pixel-art" width="20" height="40" viewBox="0 0 5 10"><rect x="1" y="2" width="3" height="8" fill="#d1d5db" /><rect x="1" y="0" width="3" height="2" fill="#ef4444" /><rect x="2" y="3" width="1" height="1" fill="#4b5563" /></svg>'
    },
    {
        name: "Instagram DMs",
        icon: '<svg class="pixel-art" width="30" height="30" viewBox="0 0 10 10"><rect x="1" y="1" width="8" height="8" rx="2" fill="#ffffff" stroke="#c13584" stroke-width="0.5"/><circle cx="5" cy="5" r="2.5" fill="none" stroke="#c13584" stroke-width="0.5"/><circle cx="7.5" cy="2.5" r="0.5" fill="#c13584"/></svg>'
    },
    {
        name: "Walking to Hostel",
        icon: '<svg class="pixel-art" width="40" height="30" viewBox="0 0 12 7"><rect x="1" y="1" width="3" height="5" fill="#0284c7"/><rect x="8" y="1" width="3" height="5" fill="#db2777"/><rect x="4" y="3" width="4" height="1" fill="#4b5563"/></svg>'
    },
    {
        name: "Diamond Ring GF Day",
        icon: '<svg class="pixel-art" width="30" height="30" viewBox="0 0 10 10"><circle cx="5" cy="6" r="3" fill="none" stroke="#f59e0b" stroke-width="1"/><rect x="3" y="1" width="4" height="4" fill="#a1eafb" transform="rotate(45 5 3)" /></svg>'
    }
];

const totalToPin = journeyEvents.length;
let pinnedCount = 0;

const memoryPile = document.getElementById('memory-pile');
const pins = Array.from(document.querySelectorAll('.pin'));
const roadmapContainer = document.getElementById('roadmap-container');

// Physics Factor
const dragPhysicsFactor = 1.2; 
const rotationDecay = 0.85; 

// Custom Drag State Vars
let draggedElement = null;
let currentRotation = 0;
let prevMouseX = 0;
let offsetX = 0; 
let offsetY = 0;

// --- Initialization ---
window.onload = () => {
    buildMemoryPile();
};

function buildMemoryPile() {
    let randomizedPile = [...journeyEvents];
    randomizedPile.sort(() => Math.random() - 0.5);

    randomizedPile.forEach(eventData => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        
        const correctIndex = journeyEvents.indexOf(eventData);
        card.setAttribute('data-index', correctIndex);

        card.innerHTML = `
            <div class="pixel-art-wrapper">${eventData.icon}</div>
            <div class="event-name">${eventData.name}</div>
        `;

        const randomRot = (Math.random() - 0.5) * 6; 
        card.style.transform = `rotate(${randomRot}deg)`;
        
        // Attach custom interaction listeners
        card.addEventListener('mousedown', onMouseDown);
        card.addEventListener('touchstart', onTouchStart, {passive: false});

        memoryPile.appendChild(card);
    });
}

// --- Custom Drag Physics ---

function onMouseDown(e) { startDrag(e.clientX, e.clientY, e.currentTarget); }
function onTouchStart(e) { 
    if (e.touches.length === 1) {
        startDrag(e.touches[0].clientX, e.touches[0].clientY, e.currentTarget);
    }
}

function startDrag(clientX, clientY, target) {
    if (target.classList.contains('snapped')) return; 
    
    // BUG FIX: Clear any leftover inline positioning from a previous bounce!
    target.style.position = '';
    target.style.left = '';
    target.style.top = '';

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

    // Calculate Swing
    const deltaX = clientX - prevMouseX;
    let targetRotation = -deltaX * dragPhysicsFactor;
    targetRotation = Math.max(-40, Math.min(40, targetRotation));
    currentRotation += (targetRotation - currentRotation) * 0.3;
    prevMouseX = clientX;

    // Check hover over pins
    const hoveredPin = getHoveredPin(clientX, clientY);
    pins.forEach(pin => {
        if (pin === hoveredPin) pin.classList.add('over');
        else pin.classList.remove('over');
    });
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

// --- Collision & Game Logic ---

function getHoveredPin(x, y) {
    for (let pin of pins) {
        const rect = pin.getBoundingClientRect();
        // Generous hit box around the pin
        if (x >= rect.left - 20 && x <= rect.right + 20 &&
            y >= rect.top - 20 && y <= rect.bottom + 20) {
            return pin;
        }
    }
    return null;
}

function handleDrop(clientX, clientY) {
    if (!draggedElement) return;
    
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchUp);
    
    draggedElement.classList.remove('dragging');
    pins.forEach(p => p.classList.remove('over'));

    const targetPin = getHoveredPin(clientX, clientY);

    if (targetPin) {
        const draggedIndex = parseInt(draggedElement.getAttribute('data-index'));
        const targetIndex = parseInt(targetPin.getAttribute('data-index'));

        if (draggedIndex === targetIndex) {
            handleSuccessfulSnap(targetPin, draggedElement);
        } else {
            bounceBack(draggedElement);
        }
    } else {
        bounceBack(draggedElement);
    }

    draggedElement = null;
}

function handleSuccessfulSnap(pin, card) {
    card.classList.add('snapped');
    
    // Remove it from the pile and attach it to the roadmap container
    roadmapContainer.appendChild(card);
    
    // Match the percentage coordinates of the target pin
    card.style.position = 'absolute';
    card.style.left = pin.style.left;
    card.style.top = pin.style.top;
    
    pinnedCount++;

    // Pulse animation
    pin.style.transform = 'translate(-50%, -50%) scale(1.5)';
    pin.style.backgroundColor = '#10b981';
    setTimeout(() => { pin.style.transform = 'translate(-50%, -50%) scale(1)'; }, 300);

    if (pinnedCount === totalToPin) {
        showFinalHeartMessage();
    }
}

function bounceBack(el) {
    // Add a smooth, bouncy transition back to the pile
    el.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)'; 
    
    // BUG FIX: Completely clear the inline position so the CSS takes back control
    el.style.position = '';
    el.style.left = '';
    el.style.top = '';
    
    const randomRot = (Math.random() - 0.5) * 6;
    el.style.transform = `rotate(${randomRot}deg)`;
    
    // Clean up inline styles after animation finishes
    setTimeout(() => { 
        el.style.transition = 'box-shadow 0.2s, transform 0.1s ease-out'; 
    }, 500);
}

function showFinalHeartMessage() {
    setTimeout(() => {
        document.getElementById('final-heart-screen').classList.add('active');
        
        const sig = document.querySelector('.heart-box .signature');
        sig.animate([
            { opacity: 0, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 1000, delay: 1500, fill: 'forwards' });

    }, 800); 
}