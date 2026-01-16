const WORK_TIME = 25 * 60;
const BREAK_TIME = 5 * 60;
const CIRCUMFERENCE = 2 * Math.PI * 90;

let timeLeft = WORK_TIME;
let totalTime = WORK_TIME;
let isRunning = false;
let interval = null;
let currentMode = 'work';
let sessionCount = 0;

const timeDisplay = document.getElementById('time');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const skipBtn = document.getElementById('skipBtn');
const sessionCountEl = document.getElementById('sessionCount');
const progressCircle = document.querySelector('.progress-ring-circle');
const playIcon = document.querySelector('.play-icon');
const pauseIcon = document.querySelector('.pause-icon');
const modeBtns = document.querySelectorAll('.mode-btn');

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(timeLeft);
  const progress = timeLeft / totalTime;
  const offset = CIRCUMFERENCE * (1 - progress);
  progressCircle.style.strokeDashoffset = offset;
}

function toggleTimer() {
  if (isRunning) {
    clearInterval(interval);
    isRunning = false;
  } else {
    isRunning = true;
    interval = setInterval(() => {
      timeLeft--;
      updateDisplay();
      if (timeLeft <= 0) {
        clearInterval(interval);
        isRunning = false;
        if (currentMode === 'work') {
          sessionCount++;
          sessionCountEl.textContent = sessionCount;
        }
        playSound();
        switchMode(currentMode === 'work' ? 'break' : 'work');
      }
    }, 1000);
  }
  updateButtonState();
}

function updateButtonState() {
  playIcon.classList.toggle('hidden', isRunning);
  pauseIcon.classList.toggle('hidden', !isRunning);
}

function resetTimer() {
  clearInterval(interval);
  isRunning = false;
  timeLeft = totalTime;
  updateDisplay();
  updateButtonState();
}

function switchMode(mode) {
  currentMode = mode;
  totalTime = mode === 'work' ? WORK_TIME : BREAK_TIME;
  timeLeft = totalTime;

  modeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  updateDisplay();
  updateButtonState();
}

function playSound() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = 800;
  oscillator.type = 'sine';
  gainNode.gain.value = 0.3;

  oscillator.start();
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
  oscillator.stop(audioContext.currentTime + 0.5);
}

startBtn.addEventListener('click', toggleTimer);
resetBtn.addEventListener('click', resetTimer);
skipBtn.addEventListener('click', () => {
  clearInterval(interval);
  isRunning = false;
  switchMode(currentMode === 'work' ? 'break' : 'work');
});

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    if (!isRunning) {
      switchMode(btn.dataset.mode);
    }
  });
});

updateDisplay();
