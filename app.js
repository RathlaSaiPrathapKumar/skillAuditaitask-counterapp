/* ==========================================
   TallyPro - Premium Mobile Tally Counter
   Application Logic & State Management
   ========================================== */

// --- Application State ---
let state = {
  count: 0,
  stepSize: 1,
  target: 0,
  title: 'Tally Count',
  soundEnabled: true,
  hapticEnabled: true,
  theme: 'light',
  history: []
};

// --- Web Audio API Synth (No external files needed) ---
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume context if suspended (common browser security behavior)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSound(type) {
  if (!state.soundEnabled) return;
  
  try {
    initAudio();
    const now = audioCtx.currentTime;
    
    switch (type) {
      case 'increment': {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(700, now + 0.08);
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }
      case 'decrement': {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.08);
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.08);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }
      case 'reset': {
        // Double note chime
        const notes = [300, 450];
        notes.forEach((freq, index) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + index * 0.06);
          
          gain.gain.setValueAtTime(0.1, now + index * 0.06);
          gain.gain.linearRampToValueAtTime(0.01, now + index * 0.06 + 0.1);
          
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          
          osc.start(now + index * 0.06);
          osc.stop(now + index * 0.06 + 0.12);
        });
        break;
      }
      case 'error': {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }
      case 'milestone': {
        // Beautiful arpeggio (C Major chord)
        const chord = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        chord.forEach((freq, index) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + index * 0.08);
          
          gain.gain.setValueAtTime(0.15, now + index * 0.08);
          gain.gain.linearRampToValueAtTime(0.005, now + index * 0.08 + 0.25);
          
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          
          osc.start(now + index * 0.08);
          osc.stop(now + index * 0.08 + 0.3);
        });
        break;
      }
    }
  } catch (error) {
    console.warn("Audio Context playback failed or blocked by autoplay settings", error);
  }
}

// --- Haptics Visual/API ---
function triggerHaptic(type) {
  if (!state.hapticEnabled) return;
  
  // Real mobile vibration support
  if (navigator.vibrate) {
    if (type === 'light') navigator.vibrate(12);
    else if (type === 'medium') navigator.vibrate(25);
    else if (type === 'success') navigator.vibrate([15, 30, 15, 45, 30]);
    else if (type === 'error') navigator.vibrate([40, 20, 40]);
  }
  
  // Visual pulse fallback effect
  const screen = document.querySelector('.phone-screen');
  screen.classList.remove('pulse-active', 'pulse-success', 'pulse-error');
  void screen.offsetWidth; // Trigger reflow
  
  if (type === 'success') {
    screen.style.boxShadow = 'inset 0 0 40px rgba(16, 185, 129, 0.2)';
    setTimeout(() => screen.style.boxShadow = '', 400);
  } else if (type === 'error') {
    screen.style.boxShadow = 'inset 0 0 40px rgba(239, 68, 68, 0.2)';
    setTimeout(() => screen.style.boxShadow = '', 400);
  } else {
    screen.style.boxShadow = 'inset 0 0 15px var(--accent-glow)';
    setTimeout(() => screen.style.boxShadow = '', 200);
  }
}

// --- DOM References ---
const counterValEl = document.getElementById('counter-value');
const counterLabelDescEl = document.getElementById('counter-label-desc');
const targetIndicatorEl = document.getElementById('target-indicator');
const progressRingFill = document.getElementById('progress-ring-fill');

const btnIncrement = document.getElementById('btn-increment');
const btnDecrement = document.getElementById('btn-decrement');
const btnReset = document.getElementById('btn-reset');

const themeToggleBtn = document.getElementById('theme-toggle');
const sunIcon = themeToggleBtn.querySelector('.icon-sun');
const moonIcon = themeToggleBtn.querySelector('.icon-moon');

const settingsToggleBtn = document.getElementById('settings-toggle');
const settingsModal = document.getElementById('settings-modal');
const closeModalBtn = document.getElementById('close-modal');
const saveSettingsBtn = document.getElementById('save-settings');
const targetInput = document.getElementById('target-input');
const titleInput = document.getElementById('title-input');

const soundToggleBtn = document.getElementById('sound-toggle');
const hapticToggleBtn = document.getElementById('haptic-toggle');

const historyDrawer = document.getElementById('history-drawer');
const drawerHeader = document.getElementById('drawer-header');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');

// --- Storage Helper ---
function saveToLocalStorage() {
  localStorage.setItem('tallypro_state', JSON.stringify(state));
}

function loadFromLocalStorage() {
  const data = localStorage.getItem('tallypro_state');
  if (data) {
    try {
      const parsed = JSON.parse(data);
      state = { ...state, ...parsed };
    } catch (e) {
      console.error("Error parsing localstorage data", e);
    }
  }
}

// --- Render UI ---
const CIRCUMFERENCE = 596.9; // 2 * pi * r (95)

function updateUI() {
  // Update count text
  counterValEl.textContent = state.count;
  counterLabelDescEl.textContent = state.title || 'Tally Count';
  
  // Calculate progress
  if (state.target > 0) {
    const percentage = Math.min((state.count / state.target) * 100, 100);
    const offset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE;
    progressRingFill.style.strokeDashoffset = offset;
    
    targetIndicatorEl.textContent = `Target: ${state.count}/${state.target}`;
    
    if (state.count >= state.target) {
      targetIndicatorEl.classList.add('milestone-reached');
      targetIndicatorEl.textContent = `Goal Met! (${state.count}/${state.target})`;
    } else {
      targetIndicatorEl.classList.remove('milestone-reached');
    }
  } else {
    // No target
    progressRingFill.style.strokeDashoffset = CIRCUMFERENCE;
    targetIndicatorEl.textContent = 'Target: None';
    targetIndicatorEl.classList.remove('milestone-reached');
  }

  // Update step buttons
  document.querySelectorAll('.step-btn').forEach(btn => {
    if (parseInt(btn.dataset.step) === state.stepSize) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update Settings Toggles
  soundToggleBtn.classList.toggle('active', state.soundEnabled);
  hapticToggleBtn.classList.toggle('active', state.hapticEnabled);

  // Update Theme
  if (state.theme === 'dark') {
    document.body.classList.add('dark-theme');
    sunIcon.style.display = 'none';
    moonIcon.style.display = 'block';
  } else {
    document.body.classList.remove('dark-theme');
    sunIcon.style.display = 'block';
    moonIcon.style.display = 'none';
  }

  // Update History Drawer Content
  renderHistory();
}

// --- History Handling ---
function addHistoryEntry(type, change) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  
  // Keep history array capped at 30 entries
  state.history.unshift({
    type,
    change,
    value: state.count,
    time: timeStr
  });
  
  if (state.history.length > 30) {
    state.history.pop();
  }
  
  saveToLocalStorage();
  renderHistory();
}

function renderHistory() {
  if (state.history.length === 0) {
    historyList.innerHTML = '<div class="empty-history-text">No tally events recorded yet.</div>';
    return;
  }

  historyList.innerHTML = state.history.map(entry => {
    let sign = '';
    let classVal = '';
    
    if (entry.type === 'plus') {
      sign = `+${entry.change}`;
      classVal = 'plus';
    } else if (entry.type === 'minus') {
      sign = `-${entry.change}`;
      classVal = 'minus';
    } else {
      sign = 'Reset';
      classVal = 'reset';
    }

    return `
      <div class="history-item">
        <span class="item-action ${classVal}">${sign}</span>
        <span class="item-value">Result: <strong>${entry.value}</strong></span>
        <span class="item-time">${entry.time}</span>
      </div>
    `;
  }).join('');
}

// --- Actions & Counter Logic ---
function animateCounterChange(animationClass) {
  counterValEl.classList.remove('pop-animation', 'shake-animation');
  void counterValEl.offsetWidth; // trigger reflow
  counterValEl.classList.add(animationClass);
}

function incrementCounter() {
  const previous = state.count;
  state.count += state.stepSize;
  
  animateCounterChange('pop-animation');
  addHistoryEntry('plus', state.stepSize);
  
  // Check if target goal is just hit
  if (state.target > 0 && previous < state.target && state.count >= state.target) {
    playSound('milestone');
    triggerHaptic('success');
  } else {
    playSound('increment');
    triggerHaptic('light');
  }
  
  saveToLocalStorage();
  updateUI();
}

function decrementCounter() {
  if (state.count === 0) {
    // Shake display and play error buzz
    animateCounterChange('shake-animation');
    playSound('error');
    triggerHaptic('error');
    return;
  }
  
  const step = Math.min(state.stepSize, state.count); // Clamp to avoid going below 0
  state.count -= step;
  
  animateCounterChange('pop-animation');
  addHistoryEntry('minus', step);
  playSound('decrement');
  triggerHaptic('light');
  
  saveToLocalStorage();
  updateUI();
}

function resetCounter() {
  if (state.count === 0) return;
  
  state.count = 0;
  animateCounterChange('pop-animation');
  addHistoryEntry('reset', 0);
  playSound('reset');
  triggerHaptic('medium');
  
  saveToLocalStorage();
  updateUI();
}

// --- Real-Time Phone Clock Helper ---
function startClock() {
  const timeEl = document.getElementById('status-time');
  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    
    // Format to HH:MM
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    timeEl.textContent = `${hours}:${minutes}`;
  }
  updateClock();
  setInterval(updateClock, 60000); // Update every minute
}

// --- Simulated Battery Display ---
function setupBattery() {
  const batteryFill = document.getElementById('battery-fill');
  // Random battery level just for realism
  const randomLevel = Math.floor(Math.random() * 41) + 60; // 60% to 100%
  batteryFill.setAttribute('width', (randomLevel / 100) * 14);
}

// --- Event Listeners Setup ---
function setupEventListeners() {
  // Counter Actions
  btnIncrement.addEventListener('click', incrementCounter);
  btnDecrement.addEventListener('click', decrementCounter);
  btnReset.addEventListener('click', resetCounter);

  // Keyboard Shortcuts (Space/ArrowUp/ArrowDown)
  document.addEventListener('keydown', (e) => {
    // Prevent typing shortcuts when input modals are open
    if (settingsModal.classList.contains('open')) return;
    
    if (e.code === 'Space' || e.key === 'ArrowUp') {
      e.preventDefault();
      incrementCounter();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      decrementCounter();
    } else if (e.key === 'KeyR' || e.key === 'r') {
      resetCounter();
    }
  });

  // Step Size change buttons
  document.querySelectorAll('.step-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      state.stepSize = parseInt(e.target.dataset.step);
      playSound('increment');
      triggerHaptic('light');
      saveToLocalStorage();
      updateUI();
    });
  });

  // Theme Toggle
  themeToggleBtn.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    playSound('increment');
    triggerHaptic('light');
    saveToLocalStorage();
    updateUI();
  });

  // Setting Toggles (Sound & Haptics)
  soundToggleBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    triggerHaptic('light');
    if (state.soundEnabled) {
      playSound('increment'); // Test sound
    }
    saveToLocalStorage();
    updateUI();
  });

  hapticToggleBtn.addEventListener('click', () => {
    state.hapticEnabled = !state.hapticEnabled;
    if (state.hapticEnabled) {
      triggerHaptic('medium'); // Test haptic
    }
    saveToLocalStorage();
    updateUI();
  });

  // History Collapsible Drawer
  drawerHeader.addEventListener('click', () => {
    historyDrawer.classList.toggle('collapsed');
  });

  clearHistoryBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Avoid folding the drawer
    state.history = [];
    playSound('reset');
    triggerHaptic('medium');
    saveToLocalStorage();
    updateUI();
  });

  // Settings Modal Controls
  settingsToggleBtn.addEventListener('click', () => {
    targetInput.value = state.target;
    titleInput.value = state.title;
    settingsModal.classList.add('open');
  });

  closeModalBtn.addEventListener('click', () => {
    settingsModal.classList.remove('open');
  });

  // Close modal when clicking backdrop
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.remove('open');
    }
  });

  saveSettingsBtn.addEventListener('click', () => {
    const val = parseInt(targetInput.value) || 0;
    state.target = val < 0 ? 0 : val;
    state.title = titleInput.value.trim() || 'Tally Count';
    
    settingsModal.classList.remove('open');
    playSound('reset');
    triggerHaptic('medium');
    saveToLocalStorage();
    updateUI();
  });

  // Cleanup pop/shake class on animation end
  counterValEl.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'transform') {
      counterValEl.classList.remove('pop-animation');
    }
  });
  
  counterValEl.addEventListener('animationend', () => {
    counterValEl.classList.remove('shake-animation');
  });
}

// --- Init Application ---
function init() {
  loadFromLocalStorage();
  startClock();
  setupBattery();
  setupEventListeners();
  updateUI();
}

// Start
document.addEventListener('DOMContentLoaded', init);
