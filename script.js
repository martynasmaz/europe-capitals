// European countries and capitals data
const countriesData = {
    'iceland': { name: 'Iceland', capital: 'Reykjavik', alternates: ['reykjavík'] },
    'norway': { name: 'Norway', capital: 'Oslo', alternates: [] },
    'sweden': { name: 'Sweden', capital: 'Stockholm', alternates: [] },
    'finland': { name: 'Finland', capital: 'Helsinki', alternates: [] },
    'russia': { name: 'Russia', capital: 'Moscow', alternates: ['moskva', 'moskow'] },
    'estonia': { name: 'Estonia', capital: 'Tallinn', alternates: ['talin'] },
    'latvia': { name: 'Latvia', capital: 'Riga', alternates: [] },
    'lithuania': { name: 'Lithuania', capital: 'Vilnius', alternates: [] },
    'belarus': { name: 'Belarus', capital: 'Minsk', alternates: [] },
    'ukraine': { name: 'Ukraine', capital: 'Kyiv', alternates: ['kiev'] },
    'moldova': { name: 'Moldova', capital: 'Chisinau', alternates: ['chișinău', 'kishinev'] },
    'poland': { name: 'Poland', capital: 'Warsaw', alternates: ['warszawa'] },
    'germany': { name: 'Germany', capital: 'Berlin', alternates: [] },
    'denmark': { name: 'Denmark', capital: 'Copenhagen', alternates: ['københavn', 'kobenhavn'] },
    'netherlands': { name: 'Netherlands', capital: 'Amsterdam', alternates: [] },
    'belgium': { name: 'Belgium', capital: 'Brussels', alternates: ['bruxelles', 'brussel'] },
    'luxembourg': { name: 'Luxembourg', capital: 'Luxembourg', alternates: ['luxembourg city'] },
    'france': { name: 'France', capital: 'Paris', alternates: [] },
    'uk': { name: 'United Kingdom', capital: 'London', alternates: [] },
    'ireland': { name: 'Ireland', capital: 'Dublin', alternates: [] },
    'spain': { name: 'Spain', capital: 'Madrid', alternates: [] },
    'portugal': { name: 'Portugal', capital: 'Lisbon', alternates: ['lisboa'] },
    'andorra': { name: 'Andorra', capital: 'Andorra la Vella', alternates: ['andorra'] },
    'monaco': { name: 'Monaco', capital: 'Monaco', alternates: [] },
    'italy': { name: 'Italy', capital: 'Rome', alternates: ['roma'] },
    'san-marino': { name: 'San Marino', capital: 'San Marino', alternates: [] },
    'vatican': { name: 'Vatican City', capital: 'Vatican City', alternates: ['vatican'] },
    'switzerland': { name: 'Switzerland', capital: 'Bern', alternates: ['berne'] },
    'liechtenstein': { name: 'Liechtenstein', capital: 'Vaduz', alternates: [] },
    'austria': { name: 'Austria', capital: 'Vienna', alternates: ['wien'] },
    'czechia': { name: 'Czech Republic', capital: 'Prague', alternates: ['praha'] },
    'slovakia': { name: 'Slovakia', capital: 'Bratislava', alternates: [] },
    'hungary': { name: 'Hungary', capital: 'Budapest', alternates: [] },
    'slovenia': { name: 'Slovenia', capital: 'Ljubljana', alternates: [] },
    'croatia': { name: 'Croatia', capital: 'Zagreb', alternates: [] },
    'bosnia': { name: 'Bosnia and Herzegovina', capital: 'Sarajevo', alternates: [] },
    'serbia': { name: 'Serbia', capital: 'Belgrade', alternates: ['beograd'] },
    'montenegro': { name: 'Montenegro', capital: 'Podgorica', alternates: [] },
    'kosovo': { name: 'Kosovo', capital: 'Pristina', alternates: ['prishtina', 'priština'] },
    'north-macedonia': { name: 'North Macedonia', capital: 'Skopje', alternates: [] },
    'albania': { name: 'Albania', capital: 'Tirana', alternates: ['tirane', 'tiranë'] },
    'greece': { name: 'Greece', capital: 'Athens', alternates: ['athina', 'athinai'] },
    'bulgaria': { name: 'Bulgaria', capital: 'Sofia', alternates: ['sofiya'] },
    'romania': { name: 'Romania', capital: 'Bucharest', alternates: ['bucuresti', 'bucurești'] },
    'turkey': { name: 'Turkey', capital: 'Ankara', alternates: [] },
    'cyprus': { name: 'Cyprus', capital: 'Nicosia', alternates: ['lefkosia', 'lefkoşa'] },
    'malta': { name: 'Malta', capital: 'Valletta', alternates: ['valetta'] }
};

// Game state
let gameMode = null; // 'free' or 'timed'
let foundCountries = new Set();
let timerInterval = null;
let startTime = null;
let elapsedSeconds = 0;

// DOM elements
const modeSelect = document.getElementById('mode-select');
const gameArea = document.getElementById('game-area');
const results = document.getElementById('results');
const capitalInput = document.getElementById('capital-input');
const hint = document.getElementById('hint');
const scoreDisplay = document.getElementById('score');
const totalDisplay = document.getElementById('total');
const timerDisplay = document.getElementById('timer-display');
const timerElement = document.getElementById('timer');
const countriesList = document.getElementById('countries-list');
const finalScore = document.getElementById('final-score');
const finalTotal = document.getElementById('final-total');
const finalTimeDisplay = document.getElementById('final-time-display');

// Initialize
function init() {
    totalDisplay.textContent = Object.keys(countriesData).length;
    createCountriesList();
    setupEventListeners();
}

// Create countries list tags
function createCountriesList() {
    countriesList.innerHTML = '';
    Object.entries(countriesData).forEach(([id, data]) => {
        const tag = document.createElement('span');
        tag.className = 'country-tag';
        tag.id = `tag-${id}`;
        tag.textContent = data.name;
        countriesList.appendChild(tag);
    });
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('free-play-btn').addEventListener('click', () => startGame('free'));
    document.getElementById('timed-btn').addEventListener('click', () => startGame('timed'));
    document.getElementById('quit-btn').addEventListener('click', endGame);
    document.getElementById('play-again-btn').addEventListener('click', resetToMenu);

    capitalInput.addEventListener('input', handleInput);

    // Hover effect on map
    Object.keys(countriesData).forEach(id => {
        const country = document.getElementById(id);
        if (country) {
            country.addEventListener('mouseenter', () => showCountryHint(id));
            country.addEventListener('mouseleave', () => clearHint());
        }
    });
}

// Start game
function startGame(mode) {
    gameMode = mode;
    foundCountries = new Set();
    elapsedSeconds = 0;

    modeSelect.style.display = 'none';
    gameArea.style.display = 'flex';
    results.style.display = 'none';

    scoreDisplay.textContent = '0';
    capitalInput.value = '';
    capitalInput.focus();

    // Reset map colors
    Object.keys(countriesData).forEach(id => {
        const country = document.getElementById(id);
        if (country) {
            country.classList.remove('found', 'highlighted');
        }
        const tag = document.getElementById(`tag-${id}`);
        if (tag) {
            tag.classList.remove('found');
        }
    });

    if (mode === 'timed') {
        timerDisplay.style.display = 'block';
        startTime = Date.now();
        timerInterval = setInterval(updateTimer, 1000);
    } else {
        timerDisplay.style.display = 'none';
    }
}

// Update timer
function updateTimer() {
    elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(elapsedSeconds / 60);
    const seconds = elapsedSeconds % 60;
    timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Handle input
function handleInput(e) {
    const input = e.target.value.toLowerCase().trim();

    if (input.length < 2) {
        clearHighlights();
        return;
    }

    // Check for matches
    let matched = false;
    Object.entries(countriesData).forEach(([id, data]) => {
        if (foundCountries.has(id)) return;

        const capitalLower = data.capital.toLowerCase();
        const allNames = [capitalLower, ...data.alternates.map(a => a.toLowerCase())];

        // Check for exact match
        if (allNames.includes(input)) {
            markCountryFound(id, data);
            matched = true;
        }
        // Highlight partial matches
        else if (allNames.some(name => name.startsWith(input))) {
            highlightCountry(id);
        }
    });

    if (matched) {
        capitalInput.value = '';
        clearHighlights();
    }
}

// Mark country as found
function markCountryFound(id, data) {
    foundCountries.add(id);

    const country = document.getElementById(id);
    if (country) {
        country.classList.remove('highlighted');
        country.classList.add('found');
    }

    const tag = document.getElementById(`tag-${id}`);
    if (tag) {
        tag.classList.add('found');
    }

    scoreDisplay.textContent = foundCountries.size;
    hint.textContent = `✓ ${data.capital} - ${data.name}`;

    // Check if game is complete
    if (foundCountries.size === Object.keys(countriesData).length) {
        setTimeout(showResults, 500);
    }
}

// Highlight country on map
function highlightCountry(id) {
    const country = document.getElementById(id);
    if (country && !foundCountries.has(id)) {
        country.classList.add('highlighted');
    }
}

// Clear all highlights
function clearHighlights() {
    Object.keys(countriesData).forEach(id => {
        if (!foundCountries.has(id)) {
            const country = document.getElementById(id);
            if (country) {
                country.classList.remove('highlighted');
            }
        }
    });
}

// Show country hint on hover
function showCountryHint(id) {
    if (foundCountries.has(id)) {
        const data = countriesData[id];
        hint.textContent = `${data.name}: ${data.capital}`;
    } else {
        hint.textContent = `Hint: Type the capital to find this country`;
    }
}

// Clear hint
function clearHint() {
    if (!capitalInput.value) {
        hint.textContent = '';
    }
}

// End game
function endGame() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    showResults();
}

// Show results
function showResults() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }

    gameArea.style.display = 'none';
    results.style.display = 'flex';

    finalScore.textContent = foundCountries.size;
    finalTotal.textContent = Object.keys(countriesData).length;

    if (gameMode === 'timed') {
        const minutes = Math.floor(elapsedSeconds / 60);
        const seconds = elapsedSeconds % 60;
        finalTimeDisplay.textContent = `Time: ${minutes}:${seconds.toString().padStart(2, '0')}`;
        finalTimeDisplay.style.display = 'block';
    } else {
        finalTimeDisplay.style.display = 'none';
    }

    // Update results title based on score
    const percentage = (foundCountries.size / Object.keys(countriesData).length) * 100;
    const resultsTitle = document.getElementById('results-title');
    if (percentage === 100) {
        resultsTitle.textContent = 'Perfect Score! 🎉';
    } else if (percentage >= 80) {
        resultsTitle.textContent = 'Excellent! 🌟';
    } else if (percentage >= 50) {
        resultsTitle.textContent = 'Good Job! 👍';
    } else {
        resultsTitle.textContent = 'Keep Practicing! 📚';
    }
}

// Reset to menu
function resetToMenu() {
    results.style.display = 'none';
    modeSelect.style.display = 'flex';
    gameMode = null;
}

// Start the game
init();
