const inputSlider = document.querySelector("[data-lengthslider]");
const lengthDisplay = document.querySelector("[data-lengthNumber]");
const msgcopy = document.querySelector("[data-copymsg]");
const generate = document.querySelector(".generatebutton");
const passwordDisplay = document.querySelector("[data-passwordDisplay]");
const uppercaseCheck = document.querySelector("#uppercase");
const lowercaseCheck = document.querySelector("#lowercase");
const symbolscheck = document.querySelector("#symbols");
const numberCheck = document.querySelector("#numbers");
const copybtn = document.querySelector("[data-copybtn]");
const allcheckbox = document.querySelectorAll("input[type=checkbox]");
const symbols = '~`!@#$%^&*()_+=-/*|{}[]:;"<>,?.';

let password = "";
let passwordlength = 10;
let checkCount = 0;

// Initialize defaults
uppercaseCheck.checked = true;
lowercaseCheck.checked = true;
numberCheck.checked = true;
symbolscheck.checked = false;

// Initialize Slider and Checkboxes
handleCheckboxChange();
handleSlider();

// Set password length and slider background color
function handleSlider() {
    inputSlider.value = passwordlength;
    lengthDisplay.innerText = passwordlength;
    
    // Dynamic progress fill for track
    const min = inputSlider.min || 1;
    const max = inputSlider.max || 20;
    const percent = ((passwordlength - min) / (max - min)) * 100;
    inputSlider.style.background = `linear-gradient(to right, #a855f7 0%, #a855f7 ${percent}%, rgba(255, 255, 255, 0.1) ${percent}%, rgba(255, 255, 255, 0.1) 100%)`;
}

// 4-Bar Strength Indicator
function setIndicator(tier) {
    const bars = document.querySelectorAll("[data-strengthBars] > div");
    const strengthText = document.querySelector("[data-strengthText]");
    
    // Reset all bars
    bars.forEach(bar => {
        bar.style.backgroundColor = "transparent";
        bar.className = "w-1.5 h-4 rounded-[2px] bg-slate-800 transition-all duration-300";
        bar.style.boxShadow = "none";
    });

    let text = "Too Weak";
    let colorClass = "text-slate-500";
    let barColor = "#374151";
    let activeBars = 1;

    switch(tier) {
        case 5: // Secure
            text = "Secure";
            colorClass = "text-cyan-455";
            barColor = "#06b6d4"; // cyan-500
            activeBars = 4;
            break;
        case 4: // Strong
            text = "Strong";
            colorClass = "text-emerald-455";
            barColor = "#10b981"; // emerald-500
            activeBars = 4;
            break;
        case 3: // Medium
            text = "Medium";
            colorClass = "text-yellow-455";
            barColor = "#eab308"; // yellow-500
            activeBars = 3;
            break;
        case 2: // Weak
            text = "Weak";
            colorClass = "text-orange-455";
            barColor = "#f97316"; // orange-500
            activeBars = 2;
            break;
        case 1: // Too Weak
        default:
            text = "Too Weak";
            colorClass = "text-red-500";
            barColor = "#ef4444"; // red-500
            activeBars = 1;
            break;
    }

    strengthText.innerText = text;
    // Replace text color classes dynamically
    strengthText.className = `text-xs font-bold uppercase tracking-wider ${colorClass} mr-1`;

    // Apply colors and glows to active bars
    for (let i = 0; i < activeBars; i++) {
        bars[i].style.backgroundColor = barColor;
        bars[i].style.boxShadow = `0px 0px 8px ${barColor}88`;
        bars[i].className = "w-1.5 h-4 rounded-[2px] transition-all duration-300";
    }
}

// Helper generators
function getRndInteger(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}

function generateRandom() {
    return getRndInteger(0, 10); // 0-9
}

function generateLowercase() {
    return String.fromCharCode(getRndInteger(97, 123)); // a-z
}

function generateUppercase() {
    return String.fromCharCode(getRndInteger(65, 91)); // A-Z
}

function generateSymbol() {
    const randNum = getRndInteger(0, symbols.length);
    return symbols.charAt(randNum);
}

// Strength classification
function calcStrength() {
    let hasUpper = uppercaseCheck.checked;
    let hasLower = lowercaseCheck.checked;
    let hasNum = numberCheck.checked;
    let hasSym = symbolscheck.checked;
    
    let count = 0;
    if (hasUpper) count++;
    if (hasLower) count++;
    if (hasNum) count++;
    if (hasSym) count++;

    if (count === 4 && passwordlength >= 12) {
        setIndicator(5);
    } else if (count >= 3 && passwordlength >= 8) {
        setIndicator(4);
    } else if (count >= 2 && passwordlength >= 6) {
        setIndicator(3);
    } else if (count >= 1 && passwordlength >= 4) {
        setIndicator(2);
    } else {
        setIndicator(1);
    }
}

// Clipboard copying
async function copyContent() {
    try {
        await navigator.clipboard.writeText(passwordDisplay.value);
        msgcopy.innerText = "Copied!";
        
        // Custom success icon check
        const copyIcon = copybtn.querySelector("i");
        copyIcon.className = "fa-solid fa-check text-emerald-400";
        
        setTimeout(() => {
            copyIcon.className = "fa-regular fa-copy text-lg text-slate-400";
        }, 2000);
    } catch(error) {
        msgcopy.innerText = "Failed";
    }
    
    msgcopy.classList.add("active");
    setTimeout(() => {
        msgcopy.classList.remove("active");
    }, 2000);    
}

// Fisher-Yates Shuffling algorithm
function shufflePassword(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
    return array.join("");
}

// Handle checkbox updates
function handleCheckboxChange() {
    checkCount = 0;
    allcheckbox.forEach((checkbox) => {
        if(checkbox.checked)
            checkCount++; 
    });
    
    // Ensure password length is at least the number of checked elements
    if(passwordlength < checkCount) {
        passwordlength = checkCount;
        handleSlider();
    }
    
    calcStrength();
}

// Event Listeners
allcheckbox.forEach((checkbox) => {
    checkbox.addEventListener('change', handleCheckboxChange);
});

inputSlider.addEventListener('input', (e) => {
    passwordlength = Number(e.target.value);
    handleSlider();
    calcStrength();
});

copybtn.addEventListener('click', () => {
    if(passwordDisplay.value) {
        copyContent();
    }
});

generate.addEventListener('click', () => {
    if(checkCount <= 0) return;

    if(passwordlength < checkCount) {
        passwordlength = checkCount;
        handleSlider();
    }

    password = "";
    let funArr = [];

    if(uppercaseCheck.checked) funArr.push(generateUppercase);
    if(lowercaseCheck.checked) funArr.push(generateLowercase);
    if(numberCheck.checked) funArr.push(generateRandom);
    if(symbolscheck.checked) funArr.push(generateSymbol);

    // 1. Add compulsory characters (one of each type)
    funArr.forEach(fun => {
        password += fun();
    });

    // 2. Add remaining characters randomly
    const remainingCount = passwordlength - funArr.length;
    for(let i = 0; i < remainingCount; i++) {
        let randIndex = getRndInteger(0, funArr.length);
        password += funArr[randIndex]();
    }

    // 3. Shuffle characters to prevent sequential patterns
    password = shufflePassword(Array.from(password));

    // 4. Update UI
    passwordDisplay.value = password;
    calcStrength();
});