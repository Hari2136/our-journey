// Function to show the hint with a smooth fade in
function showHint() {
    const hintElement = document.getElementById("hint-text");
    hintElement.style.display = "block";
    // Adding a tiny animation effect
    hintElement.animate([
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, transform: 'translateY(0)' }
    ], {
        duration: 400,
        fill: 'forwards'
    });
}

// Function to handle auto-focusing on inputs
const digitInputs = document.querySelectorAll('.code-digit');

digitInputs.forEach((input, index) => {
    // Prevent typing anything other than numbers
    input.addEventListener('keydown', (e) => {
        if (!((e.keyCode > 95 && e.keyCode < 106) // Numpad numbers
          || (e.keyCode > 47 && e.keyCode < 58) // Row numbers
          || e.keyCode == 8)) { // Backspace
            e.preventDefault();
        }
    });

    // Auto-focus next/previous input
    input.addEventListener('keyup', (e) => {
        if (e.keyCode >= 48 && e.keyCode <= 57 || e.keyCode >= 96 && e.keyCode <= 105) {
            // Number typed, focus next input
            if (index < digitInputs.length - 1) {
                digitInputs[index + 1].focus();
            }
            checkCodes(); 
        } else if (e.keyCode == 8) {
            // Backspace, focus previous input
            if (index > 0) {
                digitInputs[index - 1].focus();
            }
            checkCodes(); 
        }
    });
});

// Function to validate the codes
function checkCodes() {
    let enteredCode1 = '';
    const code1Digits = document.querySelectorAll('#code1-inputs .code-digit');
    code1Digits.forEach(digit => enteredCode1 += digit.value);

    let enteredCode2 = '';
    const code2Digits = document.querySelectorAll('#code2-inputs .code-digit');
    code2Digits.forEach(digit => enteredCode2 += digit.value);

    // *******************************************************
    // CHANGE THESE TO YOUR REAL BIRTHDAYS!
    // Example: If birthdays are 12 and 28 -> '1228'
    // If birth months are 05 and 10 -> '0510'
    const correctCode1 = '1521'; // Replace YYYY
    const correctCode2 = '0302'; // Replace ZZZZ
    // *******************************************************

    const startBtn = document.getElementById('start-hunt-btn');
    const msg = document.getElementById('validation-message');

    if (enteredCode1.length === 4 && enteredCode2.length === 4) {
        if (enteredCode1 === correctCode1 && enteredCode2 === correctCode2) {
            msg.innerText = '';
            startBtn.style.display = 'block';
            startBtn.animate([
                { opacity: 0, transform: 'scale(0.9)' },
                { opacity: 1, transform: 'scale(1)' }
            ], { duration: 300, fill: 'forwards' });
        } else {
            msg.innerText = 'Oops, not quite right! Try again 💕';
            startBtn.style.display = 'none';
        }
    } else {
        msg.innerText = '';
        startBtn.style.display = 'none';
    }
}

function startHunt() {
    window.location.href = "puzzle.html"; 
}