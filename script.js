// 2. Game State Variables
let score = 0;
let streak = 0; 
let currentCustomerOrder = []; // CHANGED: Now an array of items for multi-item orders
let currentCustomerProfile = null; // Store who is ordering
let patienceTimer = null;
let patienceLevel = 100;
let gameActive = true;
let currentLevel = 1;

// Fun Customer Profiles with Voice Settings
// NOTE: Pitches kept close to 1.0 to ensure compatibility with all browsers
const customers = [
    // KIDS (Standard Pitch, slightly fast)
    { emoji: "👦", type: "boy", pitch: 1.2, rate: 1.1 },
    { emoji: "👧", type: "girl", pitch: 1.2, rate: 1.1 },
    
    // ADULTS (Normal)
    { emoji: "👨", type: "man", pitch: 0.9, rate: 1.0 }, 
    { emoji: "👩", type: "woman", pitch: 1.0, rate: 1.0 }, 
    { emoji: "👨‍💼", type: "man", pitch: 0.9, rate: 1.0 }, 
    { emoji: "👩‍⚕️", type: "woman", pitch: 1.0, rate: 1.0 }, 

    // ELDERLY (Slower)
    { emoji: "👴", type: "elderly_man", pitch: 0.8, rate: 0.8 }, 
    { emoji: "👵", type: "elderly_woman", pitch: 0.9, rate: 0.8 }  
];

// DOM Elements
const deckEl = document.getElementById('vocab-deck');
const ticketEl = document.getElementById('ticket-slots');
const listenBtn = document.getElementById('listen-btn');
const submitBtn = document.getElementById('submit-btn');
const patienceBar = document.getElementById('patience-bar');
const feedbackMsg = document.getElementById('feedback-msg');
const scoreCounter = document.getElementById('score-counter');
const dayCounter = document.getElementById('day-counter');
const modalEl = document.getElementById('game-modal');
const modalTitle = document.getElementById('modal-title');
const modalMsg = document.getElementById('modal-message');
const modalIcon = document.getElementById('modal-icon');
const finalScoreVal = document.getElementById('final-score-val');
const restartBtn = document.getElementById('restart-btn');

// Start the game logic
const tutorialOverlay = document.getElementById('tutorial-overlay');
const startBtn = document.getElementById('start-game-btn');
const helpBtn = document.getElementById('help-btn');

// Sound Effects System (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    // Create oscillator and gain node
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;

    if (type === 'success') {
        // Ding! (Sine wave sweep up) - Happy sound
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.exponentialRampToValueAtTime(1000, now + 0.1);
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
    } else if (type === 'fail') {
        // Buzz! (Sawtooth wave sweep down) - Error sound
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.3);
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
    } else if (type === 'pop') {
        // Pop! (Short tick) - Interaction sound
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
    } else if (type === 'win') {
        // Victory Fanfare (Simple Arpeggio)
        playNote(523.25, 0, 0.2); // C5
        playNote(659.25, 0.2, 0.2); // E5
        playNote(783.99, 0.4, 0.4); // G5
        playNote(1046.50, 0.6, 0.6); // C6
    } else if (type === 'lose') {
        // Sad Trombone (Descending notes)
        playNote(493.88, 0, 0.4, 'sawtooth'); // B4
        playNote(466.16, 0.4, 0.4, 'sawtooth'); // Bb4
        playNote(440.00, 0.8, 0.8, 'sawtooth'); // A4
    }
}

// Helper for playing individual notes
function playNote(freq, startTime, duration, type = 'sine') {
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.type = type;
    osc.frequency.value = freq;
    
    const now = audioCtx.currentTime + startTime;
    
    gainNode.gain.setValueAtTime(0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);
    
    osc.start(now);
    osc.stop(now + duration);
}


// Help Button Logic
helpBtn.addEventListener('click', () => {
    tutorialOverlay.classList.remove('hidden');
    playSound('pop');
});

// Check if player has already seen the tutorial in this session
if (sessionStorage.getItem('skipTutorial')) {
    tutorialOverlay.classList.add('hidden');
    initGame();
} else {
    // Show cards in background
    renderDeck();
    
    startBtn.addEventListener('click', () => {
        tutorialOverlay.classList.add('hidden');
        sessionStorage.setItem('skipTutorial', 'true');
        
        // Initialize Audio Context on user interaction (browser policy)
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        playSound('success');
        initGame();
    });
}

// 3. Initialize Game
function initGame() {
    currentLevel = 1; // Start at level 1
    score = 0;
    scoreCounter.textContent = score;
    renderDeck();
    spawnCustomer();
    
    // Setup Drag and Drop for the Ticket Zone
    ticketEl.addEventListener('dragover', (e) => e.preventDefault());
    ticketEl.addEventListener('drop', handleDrop);
    ticketEl.addEventListener('click', returnCardToDeck); // Click to remove
}

// 4. Render the Vocabulary Cards
function renderDeck() {
    // Safety check if vocab is loaded
    if (typeof vocab === 'undefined') return;

    deckEl.innerHTML = '';
    
    // Get items for current level
    const levelConfig = levels[currentLevel];
    let currentPool = vocab;
    
    if (levelConfig && levelConfig.itemPool) {
        currentPool = vocab.filter(item => levelConfig.itemPool.includes(item.id));
    }

    const coldItems = ["dong_ling_caa", "hung_dau_bing", "ling_mat"];

    currentPool.forEach(item => {
        const card = document.createElement('div');
        
        // Determine type/color based on ID or guess
        let type = 'drink'; // default
        
        if (["bo_lo_baau", "daan_taat", "sai_do_si", "zyu_paa_baau", "gei_mei_baau", "saan_man_zi"].includes(item.id)) {
            type = 'snack';
        } 
        else if (["gon_caau_ngau_ho", "caa_siu_faan", "yeung_chow_caau_faan", "wan_tan_min", "ngau_naam_min", "sat_de_ngau_yuk_min"].includes(item.id)) {
            type = 'main';
        }
        else if (["siu_mai", "haa_gaau", "ceung_fan"].includes(item.id)) {
            type = 'dimsum';
        }

        card.className = `card ${type}`;
        card.draggable = true;
        card.id = item.id;
        
        // Add steam effect for hot items (everything not cold)
        let steamHtml = '';
        if (!coldItems.includes(item.id)) {
            steamHtml = `
                <div class="steam-container">
                    <div class="steam"></div>
                    <div class="steam"></div>
                    <div class="steam"></div>
                </div>
            `;
        }

        // Image path assumes .jpg format
        const imagePath = `images/${item.id}.jpg`;

        card.innerHTML = `
            ${steamHtml}
            <div class="card-image-container">
                <img src="${imagePath}" alt="${item.eng}" onerror="this.src='https://placehold.co/100x100?text=No+Image'">
            </div>
            <div class="jyutping" style="font-weight:bold;">${item.jyutping}</div>
            <div class="trad" style="font-size:1.2rem; margin:2px 0;">${item.trad}</div>
            <div class="eng" style="font-size:0.8rem; opacity:0.8;">${item.eng}</div>
        `;
        card.addEventListener('dragstart', (e) => {
            playSound('pop'); // Sound on pickup
            e.dataTransfer.setData('text/plain', e.target.id);
        });
        deckEl.appendChild(card);
    });
}

// 5. Drag & Drop Logic (Corrected for Multi-Order)
function handleDrop(e) {
    e.preventDefault();
    if (!gameActive) return;
    const cardId = e.dataTransfer.getData('text/plain');
    const sourceCard = document.getElementById(cardId);
    
    // Check if we are dragging from the deck (not already in ticket)
    if (sourceCard && sourceCard.parentElement !== ticketEl) {
        // CLONE the card so the original stays in the deck (allowing multiple of same item)
        const newCard = sourceCard.cloneNode(true);
        newCard.id = sourceCard.id; // Keep ID for validation
        newCard.classList.add('ticket-item'); // Mark as clone
        
        // Remove drag events from the clone in the ticket (optional cleanup)
        newCard.draggable = false; 

        ticketEl.appendChild(newCard);
        playSound('pop'); 
    }
}

function returnCardToDeck(e) {
    const card = e.target.closest('.card');
    if (card) {
        // Just remove from ticket, don't put back in deck (since deck still has original)
        card.remove();
        playSound('pop');
    };
}

// 6. Spawn a Customer
function spawnCustomer() {
    gameActive = true;
    feedbackMsg.textContent = "";
    feedbackMsg.className = ""; // Reset animations
    ticketEl.innerHTML = ''; // Clear ticket
    ticketEl.classList.remove('shake'); // Stop shaking
    renderDeck(); // Reset deck (to ensure deck is correct for level)
    
    // Pick a random customer PROFILE
    currentCustomerProfile = customers[Math.floor(Math.random() * customers.length)];
    document.getElementById('customer-avatar').textContent = currentCustomerProfile.emoji;

    // Pick a random order based on LEVEL
    const levelConfig = levels[currentLevel];
    let currentPool = vocab;
    if (levelConfig && levelConfig.itemPool) {
        currentPool = vocab.filter(item => levelConfig.itemPool.includes(item.id));
        
        // Safety check if pool becomes empty due to filter error
        if(currentPool.length === 0) currentPool = vocab;
    }

    // Determine how many items to order (1 to maxItems)
    const maxItems = levelConfig.maxItems || 1;
    const numItems = Math.floor(Math.random() * maxItems) + 1;
    
    currentCustomerOrder = [];
    for(let i=0; i<numItems; i++) {
        const randomItem = currentPool[Math.floor(Math.random() * currentPool.length)];
        currentCustomerOrder.push(randomItem);
    }
    
    // Update Shift Display
    // dayCounter is not always available in early levels if not in HTML
    if(dayCounter) {
         dayCounter.innerText = levels[currentLevel].name;
    }

    // Difficulty based on Level Config
    const timeMult = levelConfig ? levelConfig.timeMultiplier : 1.5;

    // Reset Timer
    patienceLevel = 100;
    patienceBar.style.width = '100%';
    patienceBar.style.backgroundColor = '#5cb85c';
    if(patienceTimer) clearInterval(patienceTimer);
    
    patienceTimer = setInterval(() => {
        if (!gameActive) return;
        
        // Drain multiplier
        patienceLevel -= 0.5 * timeMult; 
        patienceBar.style.width = patienceLevel + '%';
        
        if (patienceLevel < 50) patienceBar.style.backgroundColor = '#f0ad4e'; // Yellow
        if (patienceLevel < 20) patienceBar.style.backgroundColor = '#d9534f'; // Red
        
        if (patienceLevel <= 0) {
            clearInterval(patienceTimer);
            failOrder("Customer stormed off! 😡");
        }
    }, 100);
}

// Load voices when they become available
let availableVoices = [];
let currentUtterance = null; // Store globally to prevent Garbage Collection bugs

function loadVoices() {
    availableVoices = window.speechSynthesis.getVoices();
    console.log("Voices loaded:", availableVoices.length);
}

// Initial load attempt
loadVoices();

// Chrome/Edge/Safari require this event listener
if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = loadVoices;
}

// 7. Text-to-Speech (Strict Cantonese Version)
// Removes dropdown, uses browser best match for zh-HK

function speakOrder() {
    if (!currentCustomerOrder || currentCustomerOrder.length === 0) return;

    // 1. Play effect to confirm audio path works
    playSound('pop');

    // 2. Construct Sentence
    let sentence = ""; 
    currentCustomerOrder.forEach((item, index) => {
        sentence += item.trad;
        if (index < currentCustomerOrder.length - 1) {
            sentence += ", "; 
        }
    });

    // 3. Setup Utterance
    window.lastUtterance = new SpeechSynthesisUtterance(sentence);
    window.lastUtterance.rate = 0.9;
    window.lastUtterance.lang = 'zh-HK'; // STRICTLY Hong Kong Cantonese
    
    // 4. Force Voice Selection (If available)
    const allVoices = window.speechSynthesis.getVoices();
    
    // Strict priority for Cantonese
    let targetVoice = allVoices.find(v => v.lang === 'zh-HK');
    
    // Fallbacks that are still Cantonese
    if (!targetVoice) targetVoice = allVoices.find(v => v.name.includes('Cantonese'));
    if (!targetVoice) targetVoice = allVoices.find(v => v.name.includes('Hong Kong') && !v.name.includes('English'));
    
    if (targetVoice) {
        window.lastUtterance.voice = targetVoice;
        console.log("Selected Cantonese Voice:", targetVoice.name);
    } else {
        console.warn("No strict Cantonese voice found. Browser will attempt partial match for 'zh-HK'.");
    }

    // 5. Speak
    window.speechSynthesis.cancel();
    setTimeout(() => {
        // Force volume to max
        window.lastUtterance.volume = 1.0; 
        window.speechSynthesis.speak(window.lastUtterance);
    }, 100);
}

// Ensure listen button is wired up
listenBtn.onclick = speakOrder;

// Simple reset without dropdown logic
function resetAudio() {
    window.speechSynthesis.cancel();
    alert("Audio reset. Try 'Hear Customer' now.");
}
document.getElementById('reset-audio-btn').onclick = resetAudio;


// 8. Check the Order
submitBtn.addEventListener('click', () => {
    if (!gameActive) return;
    
    const submittedCards = Array.from(ticketEl.children).map(card => card.id);
    
    if (submittedCards.length === 0) {
        feedbackMsg.textContent = "Ticket is empty!";
        return;
    }
    
    // Check match Logic
    // Need to match content of submittedCards with currentCustomerOrder IDs
    
    // Create copies to sort and compare
    const targetIds = currentCustomerOrder.map(item => item.id).sort();
    const subIds = [...submittedCards].sort();
    
    // 1. Check length first
    if (targetIds.length !== subIds.length) {
        handleFail();
        return;
    }

    // 2. Check every element
    const isMatch = targetIds.every((val, index) => val === subIds[index]);

    if (isMatch) {
       successOrder();
    } else {
       handleFail();
    }
});

function handleFail() {
    feedbackMsg.textContent = "Wrong order! Check carefully.";
    playSound('fail');
    ticketEl.classList.add('shake');
    setTimeout(() => ticketEl.classList.remove('shake'), 500);
    
    // Penalty
    score -= 20;
    scoreCounter.innerText = score;
}

function successOrder() {
    clearInterval(patienceTimer);
    playSound('success');
    
    // Add Score
    const patienceBonus = Math.max(0, Math.floor(patienceLevel / 2));
    const baseScore = currentCustomerOrder.length * 50;
    const totalScore = baseScore + patienceBonus;
    score += totalScore;
    scoreCounter.innerText = score;
    
    feedbackMsg.textContent = `Perfect! +$${totalScore}`;
    feedbackMsg.className = "success-msg"; 

    // Check Level Progression
    const levelConfig = levels[currentLevel];
    if (score >= levelConfig.requiredScore) {
        if (levels[currentLevel + 1]) {
            currentLevel++;
            spawnModal("Level Up!", `Promoted to ${levels[currentLevel].name}!`, "🎉", true);
            playSound('win');
        } else {
            // Game Over Win
            spawnModal("YOU WIN!", `You completed the shift! Final Tips: $${score}`, "🏆", false);
            gameActive = false;
            playSound('win');
            return;
        }
    } else {
        setTimeout(spawnCustomer, 1500);
    }
}

function failOrder(reason) {
    gameActive = false;
    feedbackMsg.textContent = reason;
    playSound('fail');
    ticketEl.classList.add('shake');
    
    spawnModal("GAME OVER", `You were fired! ${reason} Final Tips: $${score}`, "💀", false);
    playSound('lose');
}

function spawnModal(title, msg, icon, isLevelUp = false) {
    modalTitle.textContent = title;
    modalMsg.textContent = msg;
    modalIcon.textContent = icon;
    finalScoreVal.textContent = score;
    modalEl.classList.remove('hidden');

    if (isLevelUp) {
        restartBtn.textContent = "Start Next Shift ➡️";
        restartBtn.onclick = function() {
            modalEl.classList.add("hidden");
            // Important: Start the next level logic
            renderDeck(); 
            spawnCustomer();
        };
    } else {
        restartBtn.textContent = "Start New Shift 🔄";
        // Ensure restart button works
        restartBtn.onclick = function() {
            location.reload();
        }
    }
}
