// Get the main display element and align its text to the right.
let dispElement = document.getElementById('display-v');
dispElement.style.textAlign = 'right';

// Get the secondary display element and align its text to the right.
let disp2Element = document.getElementById('display-v2');
disp2Element.style.textAlign = 'right';

// Global variables to store the current input string and track if a calculation was just performed.
let currInput = '';
let justCalculated = false;

// Handles button clicks and updates the input string.
function button_click(value){
    const operators = "-+x÷";

    // If a calculation was just performed and a number is pressed,
    // clear the current input unless the last action was pressing an operator.
    if (justCalculated && /\d/.test(value)) {
        const lastChar = currInput.slice(-1);
        if (!operators.includes(lastChar)) {
            currInput = "";        
        }
        justCalculated = false;   
    }

    // If an operator is clicked, reset the justCalculated flag.
    if (operators.includes(value)) {
        justCalculated = false;
    }

    // Prevent starting an expression with certain operators.
    if (currInput.length === 0) {
        if (value === '+' || value === 'x' || value === '÷' || value === '%') {
            return; 
        }
    }

    // If the last character is an operator and a new operator is clicked, replace the last one.
    if (operators.includes(currInput.slice(-1)) && operators.includes(value)){
        currInput = currInput.slice(0,-1);
    // Prevent multiple leading zeros.
    } else if(value === '0' && currInput.length === 1 && currInput[0] === '0'){
        return;// currInput = currInput.slice(0,-1);
    }

    // Prevent adding multiple decimal points to a single number.
    if (value === ".") {
        let lastNumber = currInput.split(/[-+x÷]/).pop();
        if (lastNumber.includes(".")) {
            return;
        }
    }

    // Append the new value to the input string.
    currInput += value;

    // currInput = currInput.replace(/\b0+(\d)/g, '$1'); this is wrong because it removes leading 0's after decimals

    // Remove leading zeros from numbers (e.g., "07" becomes "7"), but allows for "0."
    currInput = currInput.replace(/(^|[-+x÷])0+(?=\d)(?!\.)/g, '$1');

    // Update the main display.
    dispElement.value = currInput;
}

// Clears both displays and resets the current input.
function clearDisplay() {
    currInput = "";
    dispElement.value = currInput;
    disp2Element.value = currInput;
}

// Implements the backspace functionality.
function bckSpace() {
    // If the secondary display shows 'Error', clear it.
    if (disp2Element.value === 'Error') {
        disp2Element.value = ''
    } else {
        currInput = currInput.slice(0, -1);
        dispElement.value = currInput;
        alwaysOn();
    }
}

// Performs the calculation when the '=' button is pressed.
function calculation() {
    let result = calc(currInput);
    // If the result is a valid number, update the display and set flags.
    if (!isNaN(result)) {
        dispElement.value = result;
        currInput = result.toString();
        disp2Element.value = '';
        justCalculated = true;
    } else {
        // dispElement.value = "Error";
        // If the calculation results in an error, show 'Error' on the secondary display.
        disp2Element.value = 'Error';
    }
}

// Add event listeners to all buttons on the calculator.
const btnElem = document.querySelectorAll('button');
for (i = 0; i < btnElem.length; i++) {
    btnElem[i].addEventListener('click', function(){
        // Get the value from the button, either from its text content or data-value attribute.
        let value = this.textContent;
        if (value === '') {
            value = this.dataset.value;
        }
        if (value === 'AC') {
            clearDisplay();
        } else if (value === 'del') {
            bckSpace();
        } else if (value === '=') {
            calculation();
        } else {
            // For numbers and operators, call button_click and update the live calculation preview.
            button_click(value);
            alwaysOn()
        }
    })
}

function calc(currInput) {
    // Replace 'x' and '÷' with '*' and '/' for evaluation.
    currInput = currInput.replace(/x/g, "*").replace(/÷/g, "/");
    // console.log(typeof currInput);

    // Tokenize the input string into numbers (including percentages) and operators.
    let tokens = currInput.match(/(\d+(\.\d+)?%*|\.\d+%*|[+\-*/])/g);
    // console.log(tokens);

    // Guard clauses for invalid expressions.
    if (!tokens || tokens.length === 0) return NaN;

    // Handle negative starting numbers.
    if (tokens[0] === '-') {
        if (tokens.length > 1 && !isNaN(tokens[1])) {
            tokens[1] = tokens[0] + tokens[1];
            tokens.shift();
        } else {
            // Invalid use of '-' at the start.
            return NaN;
        }
    }

    // An expression cannot be just a single operator (except '-').
    if (/^[+\*/]$/.test(tokens[0]) && tokens.length === 1) return NaN;
    // An expression cannot end with an operator.
    if (/^[+\*/]$/.test(tokens[tokens.length - 1])) return NaN;


    if (tokens) {
        // Process percentage tokens.
        tokens = tokens.map(function(token) {
            let count = (token.match(/%/g) || []).length; 
            if (count > 0) {
                let numberPart = token.replace(/%/g, "");
                let numberValue = Number(numberPart);
                let decimalValue = numberValue / (100 ** count);
                return decimalValue.toString();
            }
            return token;
        });

        // Perform multiplication and division first (order of operations).
        let i = 0;
        while (i < tokens.length) {
            if (tokens[i] === '*') {
                let left = Number(tokens[i - 1]);
                let right = Number(tokens[i + 1]);
                let result = left * right;
                tokens.splice(i - 1, 3, result.toString());
                i = i - 1;
            } else if (tokens[i] === '/') {
                let left = Number(tokens[i - 1]);
                let right = Number(tokens[i + 1]);
                let result = left / right;
                tokens.splice(i - 1, 3, result.toString());
                i = i - 1;
            } else {
                i = i + 1;
            }
        }

        // Perform addition and subtraction next.
        i = 0;
        while (i < tokens.length) {
            if (tokens[i] === '+') {
                let left = Number(tokens[i - 1]);
                let right = Number(tokens[i + 1]);
                let result = left + right;
                tokens.splice(i - 1, 3, result.toString());
                i = i - 1;
            } else if (tokens[i] === '-') {
                let left = Number(tokens[i - 1]);
                let right = Number(tokens[i + 1]);
                let result = left - right;
                tokens.splice(i - 1, 3, result.toString());
                i = i - 1;
            } else {
                i = i + 1;
            }
        }

        // The final result is the only remaining element in the tokens array.
        let = result = Number(tokens[0]);
        return result;
    }

    // Return NaN if the input cannot be calculated.
    return NaN;
}

// Provides a live preview of the result in the secondary display.
function alwaysOn() {
    const pattern = /\d+[+\-x÷]\d+$/;
    let result = calc(currInput);
    // console.log(result);
    // Check if the current input looks like a partial expression that can be calculated.
    if (pattern.test(currInput)) {
        if (!isNaN(result)) {
            // If the partial result is a valid number, display it.
            disp2Element.value = result;
        }
    } 
}
