let dispElement = document.getElementById('display-v');
dispElement.style.textAlign = 'right';

let disp2Element = document.getElementById('display-v2');
disp2Element.style.textAlign = 'right';

let currInput = '';
let justCalculated = false;

function button_click(value){
    const operators = "-+x÷";

    if (justCalculated && /\d/.test(value)) {
        const lastChar = currInput.slice(-1);
        if (!operators.includes(lastChar)) {
            currInput = "";        
        }
        justCalculated = false;   
    }

    if (operators.includes(value)) {
        justCalculated = false;
    }

    if (currInput.length === 0) {
        if (value === '+' || value === 'x' || value === '÷' || value === '%') {
            return; 
        }
    }

    if (operators.includes(currInput.slice(-1)) && operators.includes(value)){
        currInput = currInput.slice(0,-1);
    } else if(value === '0' && currInput.length === 1 && currInput[0] === '0'){
        return;// currInput = currInput.slice(0,-1);
    }

    if (value === ".") {
        let lastNumber = currInput.split(/[-+x÷]/).pop();
        if (lastNumber.includes(".")) {
            return;
        }
    }

    currInput += value;

    // currInput = currInput.replace(/\b0+(\d)/g, '$1'); this is wrong because it removes leading 0's after decimals

    currInput = currInput.replace(/(^|[-+x÷])0+(?=\d)(?!\.)/g, '$1');

    dispElement.value = currInput;
}

function clearDisplay() {
    currInput = "";
    dispElement.value = currInput;
    disp2Element.value = currInput;
}

function bckSpace() {
    if (disp2Element.value === 'Error') {
        disp2Element.value = ''
    } else {
        currInput = currInput.slice(0, -1);
        dispElement.value = currInput;
        alwaysOn();
    }
}

function calculation() {
    let result = calc(currInput);
    if (!isNaN(result)) {
        dispElement.value = result;
        currInput = result.toString();
        disp2Element.value = '';
        justCalculated = true;
    } else {
        // dispElement.value = "Error";
        disp2Element.value = 'Error';
    }
}


const btnElem = document.querySelectorAll('button');
for (i = 0; i < btnElem.length; i++) {
    btnElem[i].addEventListener('click', function(){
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
            button_click(value);
            alwaysOn()
        }
    })
}

function calc(currInput) {
    currInput = currInput.replace(/x/g, "*").replace(/÷/g, "/");
    // console.log(typeof currInput);

    let tokens = currInput.match(/(\d+(\.\d+)?%*|\.\d+%*|[+\-*/])/g);
    // console.log(tokens);

    // Guard: no valid numbers or ends with operator
    if (!tokens || tokens.length === 0) return NaN;

    if (tokens[0] === '-') {
        if (tokens.length > 1 && !isNaN(tokens[1])) {
            tokens[1] = tokens[0] + tokens[1];
            tokens.shift();
        } else {
            return NaN;
        }
    }

    if (/^[+\*/]$/.test(tokens[0]) && tokens.length === 1) return NaN;
    if (/^[+\*/]$/.test(tokens[tokens.length - 1])) return NaN;


    if (tokens) {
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

        let = result = Number(tokens[0]);
        return result;
    }

    return NaN;
}

function alwaysOn() {
    const pattern = /\d+[+\-x÷]\d+$/;
    let result = calc(currInput);
    console.log(result);
    if (pattern.test(currInput)) {
        if (!isNaN(result)) {
            disp2Element.value = result;
        }
    } 
}