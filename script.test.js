// Set up the DOM before loading the module so getDisplay() resolves correctly
document.body.innerHTML = '<input type="text" id="display" value="">';

const {
    computeExpression,
    applyToggleSign,
    applyPercentage,
    appendToDisplay,
    clearDisplay,
    deleteLast,
    calculate,
    toggleSign,
    calculatePercentage,
} = require('./script.js');

// Helpers
function getVal() {
    return document.getElementById('display').value;
}
function setVal(v) {
    document.getElementById('display').value = v;
}

beforeEach(() => setVal(''));

// ---------------------------------------------------------------------------
// computeExpression — pure logic
// ---------------------------------------------------------------------------

describe('computeExpression', () => {
    describe('basic arithmetic', () => {
        test('addition', () => expect(computeExpression('2+3')).toBe('5'));
        test('subtraction', () => expect(computeExpression('10-4')).toBe('6'));
        test('multiplication', () => expect(computeExpression('6*7')).toBe('42'));
        test('division', () => expect(computeExpression('15/3')).toBe('5'));
        test('chained operations', () => expect(computeExpression('1+2+3+4')).toBe('10'));
        test('negative result', () => expect(computeExpression('3-10')).toBe('-7'));
    });

    describe('operator precedence', () => {
        test('multiplication before addition', () => expect(computeExpression('2+3*4')).toBe('14'));
        test('parentheses override precedence', () => expect(computeExpression('(2+3)*4')).toBe('20'));
    });

    describe('decimals', () => {
        test('decimal multiplication', () => expect(computeExpression('1.5*2')).toBe('3'));
        test('0.1+0.2 exposes floating-point imprecision', () => {
            // BUG: result is '0.30000000000000004', not '0.3'
            expect(computeExpression('0.1+0.2')).toBe('0.30000000000000004');
        });
    });

    describe('edge cases', () => {
        test('division by zero returns "Infinity" not "Error"', () => {
            // BUG: should ideally show 'Error' but eval returns Infinity
            expect(computeExpression('5/0')).toBe('Infinity');
        });
        test('empty expression returns "undefined" not "Error"', () => {
            // BUG: pressing = on an empty display shows 'undefined'
            expect(computeExpression('')).toBe('undefined');
        });
        test('invalid expression returns "Error"', () => {
            expect(computeExpression('2++3')).toBe('Error');
        });
        test('letters-only input returns "Error"', () => {
            expect(computeExpression('abc')).toBe('Error');
        });
        test('NaN-producing expression returns "NaN"', () => {
            expect(computeExpression('0/0')).toBe('NaN');
        });
        test('negative number input', () => {
            expect(computeExpression('-5+3')).toBe('-2');
        });
    });
});

// ---------------------------------------------------------------------------
// applyToggleSign — pure logic
// ---------------------------------------------------------------------------

describe('applyToggleSign', () => {
    test('adds minus to a positive number', () => {
        expect(applyToggleSign('42')).toBe('-42');
    });
    test('removes minus from a negative number', () => {
        expect(applyToggleSign('-42')).toBe('42');
    });
    test('removes minus from a negative decimal', () => {
        expect(applyToggleSign('-3.14')).toBe('3.14');
    });
    test('toggling empty string produces "-" (invalid state)', () => {
        // BUG: produces a bare '-' which is not a valid number
        expect(applyToggleSign('')).toBe('-');
    });
    test('toggling a multi-term expression only negates the first term', () => {
        // BUG: '-3+4' changes expression semantics rather than negating the whole result
        expect(applyToggleSign('3+4')).toBe('-3+4');
    });
    test('toggling "0" adds a minus sign', () => {
        expect(applyToggleSign('0')).toBe('-0');
    });
});

// ---------------------------------------------------------------------------
// applyPercentage — pure logic
// ---------------------------------------------------------------------------

describe('applyPercentage', () => {
    test('50 → 0.5', () => expect(applyPercentage('50')).toBe('0.5'));
    test('200 → 2', () => expect(applyPercentage('200')).toBe('2'));
    test('100 → 1', () => expect(applyPercentage('100')).toBe('1'));
    test('0 → 0', () => expect(applyPercentage('0')).toBe('0'));
    test('empty string returns "Error"', () => {
        expect(applyPercentage('')).toBe('Error');
    });
    test('multi-term expression has operator-precedence bug', () => {
        // BUG: '50+50%' computes as 50+(50/100)=50.5, not (50+50)/100=1
        expect(applyPercentage('50+50')).toBe('50.5');
    });
});

// ---------------------------------------------------------------------------
// appendToDisplay — DOM integration
// ---------------------------------------------------------------------------

describe('appendToDisplay', () => {
    test('appends a digit to an empty display', () => {
        appendToDisplay('5');
        expect(getVal()).toBe('5');
    });
    test('appends multiple values in sequence', () => {
        appendToDisplay('1');
        appendToDisplay('+');
        appendToDisplay('2');
        expect(getVal()).toBe('1+2');
    });
    test('appending after "Error" result creates invalid input (no guard)', () => {
        // BUG: no guard prevents building on top of 'Error'
        setVal('Error');
        appendToDisplay('5');
        expect(getVal()).toBe('Error5');
    });
    test('multiple decimal points are not prevented', () => {
        // BUG: '1.2.3' passes through to eval unchecked
        appendToDisplay('1');
        appendToDisplay('.');
        appendToDisplay('2');
        appendToDisplay('.');
        appendToDisplay('3');
        expect(getVal()).toBe('1.2.3');
    });
    test('leading operator is not prevented', () => {
        appendToDisplay('+');
        expect(getVal()).toBe('+');
    });
});

// ---------------------------------------------------------------------------
// clearDisplay — DOM integration
// ---------------------------------------------------------------------------

describe('clearDisplay', () => {
    test('clears a non-empty display', () => {
        setVal('123+456');
        clearDisplay();
        expect(getVal()).toBe('');
    });
    test('clearing an already-empty display is a no-op', () => {
        clearDisplay();
        expect(getVal()).toBe('');
    });
    test('clears an "Error" result', () => {
        setVal('Error');
        clearDisplay();
        expect(getVal()).toBe('');
    });
});

// ---------------------------------------------------------------------------
// deleteLast — DOM integration
// ---------------------------------------------------------------------------

describe('deleteLast', () => {
    test('removes the last character of a multi-char value', () => {
        setVal('123');
        deleteLast();
        expect(getVal()).toBe('12');
    });
    test('removes the only character leaving an empty display', () => {
        setVal('5');
        deleteLast();
        expect(getVal()).toBe('');
    });
    test('deleting from empty display is a no-op', () => {
        deleteLast();
        expect(getVal()).toBe('');
    });
    test('removes the last operator character', () => {
        setVal('12+');
        deleteLast();
        expect(getVal()).toBe('12');
    });
});

// ---------------------------------------------------------------------------
// calculate — DOM integration
// ---------------------------------------------------------------------------

describe('calculate', () => {
    test('evaluates and updates the display', () => {
        setVal('2+3');
        calculate();
        expect(getVal()).toBe('5');
    });
    test('respects operator precedence', () => {
        setVal('2+3*4');
        calculate();
        expect(getVal()).toBe('14');
    });
    test('shows "Error" for invalid expressions', () => {
        setVal('2++3');
        calculate();
        expect(getVal()).toBe('Error');
    });
    test('shows "Infinity" for division by zero (not "Error")', () => {
        // BUG: should show 'Error'
        setVal('5/0');
        calculate();
        expect(getVal()).toBe('Infinity');
    });
    test('shows "undefined" when display is empty (not "Error")', () => {
        // BUG: should clear or show 'Error'
        setVal('');
        calculate();
        expect(getVal()).toBe('undefined');
    });
    test('handles decimal results', () => {
        setVal('7/2');
        calculate();
        expect(getVal()).toBe('3.5');
    });
});

// ---------------------------------------------------------------------------
// toggleSign — DOM integration
// ---------------------------------------------------------------------------

describe('toggleSign', () => {
    test('negates a positive number', () => {
        setVal('5');
        toggleSign();
        expect(getVal()).toBe('-5');
    });
    test('un-negates a negative number', () => {
        setVal('-5');
        toggleSign();
        expect(getVal()).toBe('5');
    });
    test('toggling twice returns to original value', () => {
        setVal('99');
        toggleSign();
        toggleSign();
        expect(getVal()).toBe('99');
    });
});

// ---------------------------------------------------------------------------
// calculatePercentage — DOM integration
// ---------------------------------------------------------------------------

describe('calculatePercentage', () => {
    test('converts a number to its percentage', () => {
        setVal('50');
        calculatePercentage();
        expect(getVal()).toBe('0.5');
    });
    test('shows "Error" when display is empty', () => {
        setVal('');
        calculatePercentage();
        expect(getVal()).toBe('Error');
    });
    test('percentage of a calculated result', () => {
        setVal('200');
        calculatePercentage();
        expect(getVal()).toBe('2');
    });
});
