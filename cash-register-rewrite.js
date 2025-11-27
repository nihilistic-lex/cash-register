// DOM elements
const total = document.getElementById('price');
const cashReceived = document.getElementById('cash-received');
const change = document.getElementById('change');
const btns = document.querySelectorAll('.btn');
const cidBtn = document.getElementById('cid-btn');
const transBtn = document.getElementById('transaction-btn');
const changeDue = document.getElementById('change-due');
const cashInDrawer = document.getElementById('cash-in-drawer');
const lock = document.querySelector('.lock');

// cash in drawer array
let cid = [
    ['PENNY', 1.01],
    ['NICKEL', 2.05],
    ['DIME', 3.1],
    ['QUARTER', 4.25],
    ['ONE', 90],
    ['FIVE', 55],
    ['TEN', 20],
    ['TWENTY', 60],
    ['ONE HUNDRED', 100]
];

// cash unit values
const cashUnits = {
    'PENNY': 1,
    'NICKEL': 5,
    'DIME': 10,
    'QUARTER': 25,
    'ONE': 100,
    'FIVE': 500,
    'TEN': 1000,
    'TWENTY': 2000,
    'ONE HUNDRED': 10000
};

// current price total
let price = 1.87;

// displays price total
total.textContent = `$${price}`;

// total cash received
let cashInput = '';

// total amount of cash in drawer 
const totalCidAmount = cid.reduce((sum, [_, amount]) => sum + amount, 0);

// number input display
btns.forEach(btn => {
    btn.addEventListener('click', () => {
        const btnVal = btn.value;

        // clear button
        if (btnVal === 'C') {
            cashInput = '';
            cashReceived.textContent = '';
            change.textContent = '';
            changeDue.textContent = '';
            cashInDrawer.classList.remove('show');
            lock.classList.remove('hidden');
            lock.style.transition = 'height 0.5s ease-out, opacity 0.5s ease-in-out 0.4s';
            return;
        }

        cashInput += btnVal;

        // prevents multiple decimals
        if ((cashInput.match(/\./g) || []).length > 1) {
            cashInput = cashInput.slice(0, -1);
        }

        // displays cash received to 2 decimal places, edge case of starting with . dealt with
        const displayCash = parseFloat(cashInput);
        cashReceived.textContent = isNaN(displayCash) ? '' : `$${displayCash.toFixed(2)}`;
    });
});

// handles the transaction and returns the change
const handleTransaction = () => {
    // alert if user has not input a number, ends function
    if (cashInput === '') {
        alert('Please enter an amount');
        return;
    }

    const cashInputWholeNum = Math.round(parseFloat(cashInput) * 100); // rounds cash input to whole number
    const priceWholeNum = Math.round(price * 100); // rounds price to whole number
    const changeGiven = cashInputWholeNum - priceWholeNum;
    change.textContent = `$${(changeGiven / 100).toFixed(2)}`;
    cashInDrawer.textContent = '';

    // alert if cash received is less than the price
    if (parseFloat(cashInput) < price) {
        changeDue.textContent = 'Status: INSUFFICIENT_FUNDS_RECEIVED';
        alert('Customer does not have enough money to purchase the item');
        return;
    }

    // when customer pays exact amount and no change is needed
    if (changeGiven === 0) {
        changeDue.textContent = 'No change due - customer paid with exact cash';
        return;
    }

    calculateChange(changeGiven);

    // displays the cash in drawer after transaction
    cid.forEach(([name, amount]) => {
        cashInDrawer.classList.add('show');
        lock.classList.add('hidden');
        lock.style.transition = 'height 0.2s ease-in 0s, opacity 0.2s ease-in-out 0s';

        const msg = document.createElement('p');
        msg.textContent = `${name}: $${amount.toFixed(2)}`;
        cashInDrawer.appendChild(msg);
    });

    const cidTotal = document.createElement('p');
    cidTotal.textContent = `Total: $${totalCidAmount.toFixed(2)}`;
    cidTotal.classList.add('cid-total');
    cashInDrawer.appendChild(cidTotal);
}

const calculateChange = (changeGiven) => {
    changeDue.innerHTML = '';

    // alert if cash in drawer is less than change needed
    if (totalCidAmount < changeGiven / 100) {
        changeDue.textContent = 'Status: INSUFFICIENT_FUNDS';
        return;
    }

    // converts cash drawer amount into cents for better calculation
    const newCid = cid.map(pair => {
        const name = pair[0];
        const amount = Math.round(pair[1] * 100);
        return [name, amount];
    });

    const changeResult = [];
    let remainingChange = changeGiven;

    // starts from the largest denomination to figure out how much change can be given
    for (let i = newCid.length - 1; i >= 0; i--) {
        const denom = newCid[i][0]; // cash name
        let available = newCid[i][1]; // cash amount
        const unitValue = cashUnits[denom]; // cash unit

        let amountToReturn = 0;

        // keeps subtracting this denomination until no more can be given or no more is needed
        while (remainingChange >= unitValue && available >= unitValue) {
            remainingChange -= unitValue;
            available -= unitValue;
            amountToReturn += unitValue;
        }

        // converts change name and amount into an array
        if (amountToReturn > 0) {
            changeResult.push([denom, (amountToReturn / 100)]);
        }

        // updates cid with new amounts after change has been given
        const indexInCid = cid.findIndex(item => item[0] === denom);
        cid[indexInCid][1] -= amountToReturn / 100;
    }

    // if change is still owed but no suitable denominations available, display insufficient funds
    if (remainingChange > 0) {
        changeDue.textContent = 'Status: INSUFFICIENT_FUNDS';
        return;
    }

    // checks if change needed is equal to the amount available in the drawer
    // displays cash available in the drawer
    if ((changeGiven / 100) === totalCidAmount) {
        let output = 'Status: CLOSED\n';
        changeResult.forEach(item => {
            const [ denom, amount ] = item;
            output += `${denom}: $${amount.toFixed(2)}\n`;
        });
        changeDue.textContent = output;
        return;
    }

    // displays exact change needed to give
    let output = 'Status: OPEN\n';
    changeResult.forEach(item => {
        const [ denom, amount ] = item;
        output += `${denom}: $${amount.toFixed(2)}\n`;
    });
    changeDue.textContent = output;
}

// show and hide cash in drawer and lock icon with smooth transition
cidBtn.addEventListener('click', () => {
    cashInDrawer.textContent = '';
    cashInDrawer.classList.toggle('show');

    if (lock.classList.contains('hidden')) {
        lock.style.transition = 'height 0.5s ease-out 0s, opacity 0.5s ease-in-out 0.4s';
        lock.classList.remove('hidden');
    } else {
        lock.style.transition = 'height 0.2s ease-in 0s, opacity 0.2s ease-in-out 0s';
        lock.classList.add('hidden');
    }

    cid.forEach(([name, amount]) => {
        const msg = document.createElement('p');
        msg.textContent = `${name}: $${amount.toFixed(2)}`;
        cashInDrawer.appendChild(msg);
    });

    const cidTotal = document.createElement('p');
    cidTotal.textContent = `Total: $${totalCidAmount.toFixed(2)}`;
    cidTotal.classList.add('cid-total');
    cashInDrawer.appendChild(cidTotal);
});

// transaction button event listener
transBtn.addEventListener('click', handleTransaction);

// cspell:ignore denom