function getDisplay() {
    return document.getElementById('display');
}

// Pure logic — no DOM dependency, fully testable in isolation

function computeExpression(expr) {
    try {
        return String(eval(expr)); // eslint-disable-line no-eval
    } catch (error) {
        return 'Error';
    }
}

function applyToggleSign(value) {
    if (value.startsWith('-')) {
        return value.slice(1);
    }
    return '-' + value;
}

function applyPercentage(expr) {
    try {
        return String(eval(expr + '/100')); // eslint-disable-line no-eval
    } catch (error) {
        return 'Error';
    }
}

// DOM functions — delegate to pure logic above

function appendToDisplay(value) {
    getDisplay().value += value;
}

function clearDisplay() {
    getDisplay().value = '';
}

function deleteLast() {
    const display = getDisplay();
    display.value = display.value.slice(0, -1);
}

function calculate() {
    const display = getDisplay();
    display.value = computeExpression(display.value);
}

function toggleSign() {
    const display = getDisplay();
    display.value = applyToggleSign(display.value);
}

function calculatePercentage() {
    const display = getDisplay();
    display.value = applyPercentage(display.value);
}

if (typeof module !== 'undefined') {
    module.exports = {
        computeExpression,
        applyToggleSign,
        applyPercentage,
        appendToDisplay,
        clearDisplay,
        deleteLast,
        calculate,
        toggleSign,
        calculatePercentage,
    };
}
