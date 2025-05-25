let display = document.getElementById('display');

function appendToDisplay(value) {
    display.value += value;
}

function clearDisplay() {
    display.value = '';
}

function deleteLast() {
    display.value = display.value.slice(0, -1); // Remove the last character
}

function calculate() {
    try {
        display.value = eval(display.value); // DANGEROUS: See security warning below
    } catch (error) {
        display.value = 'Error';
    }
}

function toggleSign() {
    try {
        if (display.value.startsWith('-')) {
            display.value = display.value.slice(1); // Remove minus sign
        } else {
            display.value = '-' + display.value; // Add minus sign
        }
    } catch (error) {
        display.value = 'Error';
    }
}

function calculatePercentage() {
  try {
    display.value = eval(display.value + '/100');
  } catch (error) {
    display.value = 'Error';
  }
}