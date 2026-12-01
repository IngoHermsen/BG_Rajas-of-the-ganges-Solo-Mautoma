let difficulty;

let actionSets;
let actionIdxOrder = [];
let defaultView = null;

// View Action reference

let actionTypeRefIdx;
let actionValueRefIdx;

// Card Render Data

let cardTitle;
let fullImageName;
let fameRewardValue;
let coinRewardValue;
let masterBuilderRemovesTile = null;

// History of played cards

let showHistory = false;
let playedActions = [];

// DOM Elements

const activeActionElement = document.getElementById('activeAction')
const actionTitleElement = document.getElementById('actionTitleText');

const actionTypeElement = document.getElementById('actionType');
const actionImgElement = document.getElementById('actionImage');
const masterBuilderTileElement = document.getElementById('tileRemovalPreview')

const coinRewardElement = document.getElementById('coinReward');
const fameRewardElement = document.getElementById('fameReward');

const historyClockElement = document.getElementById('history-clock-img');
const closeElement = document.getElementById('close');
const historyOverlayElement = document.getElementById('history-overlay')
const controlPrevElement = document.getElementById('control-prev');
const controlNextElement = document.getElementById('control-next');

function setDifficulty(modeString) {
    const optionElements = document.getElementsByClassName('option');
    const buttonElement = document.getElementById('startBtn');

    for (el of optionElements) {
        if (el.id == modeString) {
            el.classList.add('selected');
        } else {
            el.classList.remove('selected')
        }
    }

    buttonElement.disabled = false;
    difficulty = modeString;
};

function start() {
    const startScreenElements = document.getElementsByClassName('start');

    for (const el of startScreenElements) {
        el.style.display = 'none';
    };

    init()
};

async function init() {
    try {

        actionSets = await loadActionSets();
        shuffleIndexes(actionSets.length);

        actionTypeRefIdx = actionIdxOrder[0];
        actionValueRefIdx = actionIdxOrder[1];

        defaultView = true;

        createView()

    } catch (err) {
        console.error("Initialization failed:", err);
    }
};

async function loadActionSets() {
    const response = await fetch('actionSets.json');

    if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
    }

    return await response.json()
}

function shuffleIndexes(length) {
    actionIdxOrder = []
    // create numbers from 0 to length-1
    for (let i = 0; i < length; i++) {
        actionIdxOrder.push(i);
    }

    // Fisher-Yates Shuffle
    for (let i = actionIdxOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [actionIdxOrder[i], actionIdxOrder[j]] = [actionIdxOrder[j], actionIdxOrder[i]];
    }

    actionIdxOrder = [4, 7, 3, 10, 5, 8, 2, 6, 11, 12, 1, 9]
};

function createView() {
    setViewElements();
    getActionData();
    renderCard();
};

function nextAction() {
    masterBuilderTileElement.src = '';

    const historyObj = {
        count: playedActions.length + 1,
        imgName: fullImageName,
        coinRewardValue: coinRewardValue,
        fameRewardValue: fameRewardValue,
        difficulty: difficulty,
    }

    masterBuilderRemovesTile = null;


    playedActions.push(historyObj);
    actionIdxOrder.shift();

    if (actionIdxOrder.length == 1) {
        shuffleIndexes(actionSets.length)
    }

    setActionIndexes();

    createView()
};

function setActionIndexes() {
    actionTypeRefIdx = actionIdxOrder[0];
    actionValueRefIdx = actionIdxOrder[1];
};

function toggleHistory() {
    showHistory = !showHistory;

    historyOverlayElement.style.display = showHistory ? 'block' : 'none';
    activeActionElement.style.opacity = showHistory ? 0 : 1;


    if (showHistory) {
        renderHistory();
    }
}

function setViewElements() {

    if (playedActions.length == 0) {
        historyClockElement.style.display = 'none';
    } else {
        historyClockElement.style.display = 'block';
    };

    fameRewardElement.classList.add(difficulty);
    coinRewardElement.classList.add(difficulty)
}

function getActionData() {
    // card 1 reveals the action type to play in this automa turn
    // card 2 reveals the specific action variant of this action type
    const actionProperties = actionSets[actionTypeRefIdx].action.properties
    const type = actionProperties.actionType

    // The second card takes that type and saves its value as 'value' variable
    const value = actionSets[actionValueRefIdx].actionValues.properties[type];

    fameRewardValue = actionProperties.fameReward[difficulty];
    coinRewardValue = actionProperties.coinReward[difficulty]

    fullImageName = `${type}_${value}`;

    if (value === 'MasterBuilder') {
        setTileRemoval()
    }

    cardTitle = getAreaTitle(type);
};

function setTileRemoval() {
    let referenceActionForTileRemoval = null;
    let tileSelection = null;

    if (actionIdxOrder.length < 4) {
        shuffleIndexes(actionSets.length);
        referenceActionForTileRemoval = actionSets[actionIdxOrder[1]];
        actionIdxOrder.shift();
    } else {
        referenceActionForTileRemoval = actionSets[actionIdxOrder[2]]
        actionIdxOrder = actionIdxOrder.slice(2);
    }

    masterBuilderRemovesTile = referenceActionForTileRemoval.actionValues.properties.provinceTileRemoval;
}

function renderCard() {
    actionTitleElement.innerHTML = cardTitle.toUpperCase();

    changeImage()

    fameRewardElement.innerHTML = fameRewardValue;

    coinRewardElement.innerHTML = coinRewardValue;
}

function changeImage() {
    // Animation entfernen
    actionImgElement.classList.remove("animate-zoom");

    // Source-Attribut entfernen
    actionImgElement.removeAttribute('src');

    // Neue Bildquelle hinzufügen
    actionImgElement.setAttribute('src', `assets/actionIcons/${fullImageName}.webp`);

    // Nächsten Frame abwarten
    requestAnimationFrame(() => {
        actionImgElement.classList.add("animate-zoom");
    });

    if (masterBuilderRemovesTile) {
        masterBuilderTileElement.src = `assets/actionIcons/provinceTileRemoval_${masterBuilderRemovesTile}.webp`
    }
}

function renderHistory() {
    const historyListElement = document.getElementById('history-list');
    historyListElement.innerHTML = '';

    playedActions.toReversed().forEach((a, idx) => {
        historyListElement.insertAdjacentHTML('beforeEnd',
            `<div class="entry ${(a.count % 2) == 0 ? 'evenEntry' : ''}">
                        <span class="count">${a.count}</span>
                        <img src="assets/actionIcons/${a.imgName}.webp" alt="${a.imgName}">
                        <div class="entry-rewards">
                            <div class="block">
                                <img class="icon" src="assets/fame.webp" alt="fame-icon">
                                <span class="fame-value ${a.difficulty}">${a.fameRewardValue}</span>
                            </div>
                            <div class="block">
                                <img class="icon" src="assets/coin.webp" alt="coin-icon">
                                <span class="coin-value ${a.difficulty}">${a.coinRewardValue}</span>
                            </div>
                        </div>
                    </div>`
        )
    })

}

function getAreaTitle(type) {
    // title depending on type
    switch (type) {
        case 'provinceTileRemoval':
            return 'Quarry';
        case 'chambers':
            return 'Chambers';
        case 'marketPlace':
            return 'Market place';
        case 'harbor':
            return 'Harbor';
        case 'outerPalace':
            return 'Palace'
    }
}

