// index.js
import Player from "./Player.js";
import Ground from "./Ground.js";
import CactiController from "./CactiController.js";
import Score from "./Score.js";
import ChestController from "./ChestController.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const GAME_SPEED_START = 1;
const GAME_SPEED_INCREMENT = 0.00001;

const GAME_WIDTH = 800;
const GAME_HEIGHT = 200;
const PLAYER_WIDTH = 88 / 1.5;
const PLAYER_HEIGHT = 94 / 1.5;
const MAX_JUMP_HEIGHT = GAME_HEIGHT;
const MIN_JUMP_HEIGHT = 150;
const GROUND_WIDTH = 2400;
const GROUND_HEIGHT = 24;
const GROUND_AND_CACTUS_SPEED = 0.5;

// chest sprite config
const CHEST_WIDTH = 128 / 2.5;
const CHEST_HEIGHT = 96 / 2.5;
const CHEST_IMAGE_SRC = "images/chest.png"; // place your chest sprite here (or use chest_sdv.png renamed to chest.png)

//Game Objects
let player = null;
let ground = null;
let cactiController = null;
let chestController = null;
let score = null;

let scaleRatio = null;
let previousTime = null;
let gameSpeed = GAME_SPEED_START;
let gameOver = false;
let gameWin = false;
let hasAddedEventListenersForRestart = false;
let waitingToStart = true;
let questionActive = false;

// Question UI elements
const qModal = document.getElementById("qModal");
const qText = document.getElementById("qText");
const qOpts = document.getElementById("qOpts");
const qRes = document.getElementById("qResult");
const qNext = document.getElementById("qNext");

// ===== Questions (Bank of Scotland features) =====
const QUESTIONS = [
  {q:"Which feature helps customers compare providers and switch to better broadband or energy deals?",
    o:["Subscription management","Bill switcher","Spending insights","Digital cheque deposit"],a:1},
  {q:"Through which partner do customers complete out-of-app questions to compare deals for switching?",
    o:["inbest","aptap","Faster Payments","Visa"],a:1},
  {q:"On average, how much could customers save annually on broadband by switching?",
    o:["£120","£180","£220","£300"],a:2},
  {q:"On average, how much could customers save annually on mobile bills by switching?",
    o:["£150","£200","£250","£400"],a:2},
  {q:"How many questions does it take to get potential benefit matches?",
    o:["3","6","10","12"],a:1},
  {q:"Which engine powers the in-depth benefits calculation and next steps?",
    o:["aptap","inbest","Experian","Equifax"],a:1},
  {q:"Since September 2024, approximately how many customers have used the benefits calculator?",
    o:["57k+","250k+","570k+","1.2m+"],a:2},
  {q:"Since launch, how much potential benefit value has been identified by customers using the calculator?",
    o:["Over £145m","Over £245m","Over £345m","Over £545m"],a:2},
  {q:"Roughly how much unclaimed benefits exist in Britain?",
    o:["£230m","£2.3bn","£23bn","£0.23bn"],a:1},
  {q:"What is our target amount to put back into customers’ pockets via benefits support?",
    o:["£250m","£400m","£500m","£1bn"],a:2},
  {q:"Which feature rounds debit card purchases to the nearest pound and moves the difference to savings?",
    o:["Request a payment","Save the change","Freeze card","Everyday offers"],a:1},
  {q:"When does the rounded ‘change’ move into the nominated account?",
    o:["Immediately","End of the day","Next working day","End of the month"],a:2},
  {q:"In the last 12 months, how much have customers collectively saved using rounding?",
    o:["Over £25m","Over £100m","Over £250m","Over £1bn"],a:2},
  {q:"Which tool lets customers search bank and savings transactions, filter by time, and view card spend?",
    o:["Search (LLM)","Transaction search","Spending insights","View card"],a:1},
  {q:"About how many customers use transaction search each month on average?",
    o:["700k","2.3m","7.7m","11m"],a:2},
  {q:"Which experience offers a personalized view of borrowing likelihood and eligible amounts?",
    o:["Your credit score","Upcoming payments","Spending insights","Everyday offers"],a:0},
  {q:"Since 2021, roughly how many customers have registered to use the credit score feature?",
    o:["1.1m+","5.2m+","7.7m+","11m+"],a:3},
  {q:"How many customers have shared explicit credit score goals for personalization?",
    o:["520k","1.5m","5.2m","15m"],a:2},
  {q:"In Q1 2025, how many customers improved their score with tailored tips and next best actions?",
    o:["70k+","300k+","500k+","700k+"],a:3},
  {q:"Which feature gives cashback when you activate offers and pay with your card?",
    o:["Save the change","Everyday offers","View card","Subscription management"],a:1},
  {q:"In 2024, approximately how much cashback was paid to customers through merchant offers?",
    o:["£2m","£10m","£20m","£50m"],a:2},
  {q:"The new in-app search uses which technology to improve result relevance?",
    o:["OCR","LLM","RFID","NLP-free indexing"],a:1},
  {q:"After going live on Lloyds iOS in January, improved search helped reduce calls by saving how many FTE in telephony?",
    o:["1.0 FTE","2.5 FTE","4.5 FTE","10 FTE"],a:2},
  {q:"Which feature shows payments due to leave your account in the next 31 days?",
    o:["Upcoming payments","Transaction search","Spending insights","View card"],a:0},
  {q:"What rating has the upcoming payments journey achieved?",
    o:["3.9 / 5","4.2 / 5","4.6 / 5","4.9 / 5"],a:2},
  {q:"Which logon method is used by about 75% of customers for fast, secure access?",
    o:["PIN only","SMS OTP","Biometric logons","Email codes"],a:2},
  {q:"Approximately how many total app logons occur each year?",
    o:["540 million","1.2 billion","3.1 billion","5.4 billion"],a:3},
  {q:"What is the first-time success rate for biometric authentication?",
    o:["~88%","~92%","~96%"," >98%"],a:3},
  {q:"On a standard day, biometric logins can peak at up to how many per second?",
    o:["1,500","5,000","10,000","15,000"],a:3},
  {q:"Which feature lets customers instantly block all spend or specific categories, then unfreeze later if the card is found?",
    o:["View card","Freeze card","Request a payment","Subscription management"],a:1},
  {q:"Roughly how many customers use card freezing each month?",
    o:["200k+","500k+","1m+","2m+"],a:3},
  {q:"What kind of alert is provided when a blocked transaction occurs due to a freeze?",
    o:["No alert","Paper letter","Instant alert","Monthly statement note"],a:2},
  {q:"Which feature helps customers compare month-to-month spending and spot patterns by category?",
    o:["Spending insights","Transaction search","Your credit score","Everyday offers"],a:0},
  {q:"Among users of category-based spending views, what’s the most popular selected date?",
    o:["1st","15th","29th","31st"],a:2},
  {q:"Which feature allows secure, in-app access to the 16-digit card number and, with an extra tap, the CVV?",
    o:["View card","Freeze card","Request a payment","Transaction search"],a:0},
  {q:"Where in the app is the 16-digit card number viewed with one click?",
    o:["Account overview","Card management menu","Spending insights","Settings"],a:1},
  {q:"In 2024, this journey was the 5th most visited in the apps, reaching around 100 million visits. Which is it?",
    o:["Upcoming payments","View card","Everyday offers","Digital cheque deposit"],a:1},
  {q:"Nearly what proportion of ‘view card’ uses lead directly to spending?",
    o:["~25%","~33%","~50%","~75%"],a:2},
  {q:"Which feature lets customers pay in cheques using a smartphone without visiting a branch?",
    o:["Request a payment","Digital cheque deposit","Save the change","Subscription management"],a:1},
  {q:"What’s the typical availability of funds after a mobile cheque deposit?",
    o:["Immediately","Same day","Next working day","3–5 working days"],a:2},
  {q:"What is the per-cheque and daily limit for mobile cheque deposits?",
    o:["£5,000/£50,000","£10,000/£100,000","£20,000/£200,000","£50,000/£250,000"],a:1},
  {q:"Which customer groups can use mobile cheque deposits?",
    o:["Personal only","Business only","Personal and business","Premier only"],a:2},
  {q:"Approximately how many cheques were deposited via mobile in 2024?",
    o:["500k","1.5m","3m","5m+"],a:3},
  {q:"Which feature lets a customer ask for money quickly without sharing sort code and account number?",
    o:["Request a payment","View card","Freeze card","Everyday offers"],a:0},
  {q:"What is the single-transaction and daily total limit for requesting money?",
    o:["£50/£150","£100/£300","£150/£500","£250/£1,000"],a:2},
  {q:"Approximately how many customers have registered to use the money request feature since release?",
    o:["100k+","500k+","1m+","5m+"],a:2},
  {q:"About how much total value has been received through the money request feature since release?",
    o:["~£600k","~£2m","~£6m","~£16m"],a:2},
  {q:"Which tool helps customers view, cancel, or block/unblock recurring payments like streaming services?",
    o:["Spending insights","Subscription management","Upcoming payments","Transaction search"],a:1},
  {q:"Which subscription is most commonly blocked, ~14% of all blocks?",
    o:["Netflix","Amazon Prime","Spotify","Disney+"],a:1},
  {q:"Which app capability now updates results within hours to keep guidance current and reduce calls?",
    o:["Transaction search","Search (LLM)","View card","Request a payment"],a:1},
];
// shuffle once
for (let i = QUESTIONS.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [QUESTIONS[i], QUESTIONS[j]] = [QUESTIONS[j], QUESTIONS[i]];
}

function createSprites() {
  const playerWidthInGame = PLAYER_WIDTH * scaleRatio;
  const playerHeightInGame = PLAYER_HEIGHT * scaleRatio;
  const minJumpHeightInGame = MIN_JUMP_HEIGHT * scaleRatio;
  const maxJumpHeightInGame = MAX_JUMP_HEIGHT * scaleRatio;

  const groundWidthInGame = GROUND_WIDTH * scaleRatio;
  const groundHeightInGame = GROUND_HEIGHT * scaleRatio;

  player = new Player(
    ctx,
    playerWidthInGame,
    playerHeightInGame,
    minJumpHeightInGame,
    maxJumpHeightInGame,
    scaleRatio
  );

  ground = new Ground(
    ctx,
    groundWidthInGame,
    groundHeightInGame,
    GROUND_AND_CACTUS_SPEED,
    scaleRatio
  );

  // CACTI
  const cactiImages = [
    { width: 48 / 1.5, height: 100 / 1.5, image: loadImg("images/cactus_1.png") },
    { width: 98 / 1.5, height: 100 / 1.5, image: loadImg("images/cactus_2.png") },
    { width: 68 / 1.5, height: 70 / 1.5, image: loadImg("images/cactus_3.png") },
  ].map((c) => ({ image: c.image, width: c.width * scaleRatio, height: c.height * scaleRatio }));
  cactiController = new CactiController(ctx, cactiImages, scaleRatio, GROUND_AND_CACTUS_SPEED);

  // CHESTS
  const chestImage = new Image();
  chestImage.src = CHEST_IMAGE_SRC;
  const chestConfig = {
    image: chestImage,
    width: CHEST_WIDTH * scaleRatio,
    height: CHEST_HEIGHT * scaleRatio,
  };
  chestController = new ChestController(ctx, chestConfig, scaleRatio, GROUND_AND_CACTUS_SPEED);

  score = new Score(ctx, scaleRatio);
}

function loadImg(src) { const img = new Image(); img.src = src; return img; }

function setScreen() {
  scaleRatio = getScaleRatio();
  canvas.width = GAME_WIDTH * scaleRatio;
  canvas.height = GAME_HEIGHT * scaleRatio;
  createSprites();
}

setScreen();
window.addEventListener("resize", () => setTimeout(setScreen, 500));
if (screen.orientation) {
  screen.orientation.addEventListener("change", setScreen);
}

function getScaleRatio() {
  const screenHeight = Math.min(window.innerHeight, document.documentElement.clientHeight);
  const screenWidth = Math.min(window.innerWidth, document.documentElement.clientWidth);
  if (screenWidth / screenHeight < GAME_WIDTH / GAME_HEIGHT) {
    return screenWidth / GAME_WIDTH;
  } else {
    return screenHeight / GAME_HEIGHT;
  }
}

function showGameOver() {
  const fontSize = 70 * scaleRatio;
  ctx.font = `${fontSize}px Verdana`;
  ctx.fillStyle = "grey";
  const x = canvas.width / 4.5;
  const y = canvas.height / 2;
  ctx.fillText(gameWin ? "YOU WIN!" : "GAME OVER", x, y);
}

function setupGameReset() {
  if (!hasAddedEventListenersForRestart) {
    hasAddedEventListenersForRestart = true;
    setTimeout(() => {
      window.addEventListener("keyup", reset, { once: true });
      window.addEventListener("touchstart", reset, { once: true });
    }, 1000);
  }
}

function reset() {
  hasAddedEventListenersForRestart = false;
  gameOver = false;
  gameWin = false;
  waitingToStart = false;
  questionActive = false;
  ground.reset();
  cactiController.reset();
  chestController.reset();
  score.reset();
  gameSpeed = GAME_SPEED_START;
  hideQuestion();
}

function showStartGameText() {
  const fontSize = 40 * scaleRatio;
  ctx.font = `${fontSize}px Verdana`;
  ctx.fillStyle = "grey";
  const x = canvas.width / 14;
  const y = canvas.height / 2;
  ctx.fillText("Tap Screen or Press Space To Start", x, y);
}

function updateGameSpeed(frameTimeDelta) {
  gameSpeed += frameTimeDelta * GAME_SPEED_INCREMENT;
}

function clearScreen() {
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function gameLoop(currentTime) {
  if (previousTime === null) {
    previousTime = currentTime;
    requestAnimationFrame(gameLoop);
    return;
  }
  const frameTimeDelta = currentTime - previousTime;
  previousTime = currentTime;

  clearScreen();

  if (!gameOver && !waitingToStart && !questionActive) {
    // Update only when not answering a question
    ground.update(gameSpeed, frameTimeDelta);
    cactiController.update(gameSpeed, frameTimeDelta);
    chestController.update(gameSpeed, frameTimeDelta);
    player.update(gameSpeed, frameTimeDelta);
    score.update(frameTimeDelta);
    updateGameSpeed(frameTimeDelta);
  }

  // Collisions
  if (!gameOver && !waitingToStart && !questionActive) {
    // Hit a cactus -> game over (original behaviour)  :contentReference[oaicite:5]{index=5}
    if (cactiController.collideWith(player)) {
      gameOver = true;
      setupGameReset();
      score.setHighScore();
    }

    // Collect chest -> show question
    const chestIndex = chestController.collideWith(player);
    if (chestIndex >= 0) {
      chestController.removeAt(chestIndex);
      askQuestion();
    }
  }

  // Draw order
  ground.draw();
  cactiController.draw();
  chestController.draw();
  player.draw();
  score.draw();

  // End states
  if (gameOver) showGameOver();
  if (waitingToStart) showStartGameText();

  // Win check
  if (!gameOver && score.getScore() >= 500) {
    gameOver = true;
    gameWin = true;
    setupGameReset();
    score.setHighScore();
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

// Start on first key/touch (same as your original)
window.addEventListener("keyup", reset, { once: true });
window.addEventListener("touchstart", reset, { once: true });

/************** Question modal logic **************/
function askQuestion() {
  if (QUESTIONS.length === 0) return; // no questions left
  questionActive = true;
  const item = QUESTIONS.shift();
  qText.textContent = item.q;
  qRes.textContent = "";
  qNext.style.display = "none";
  qOpts.innerHTML = "";
  item.o.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "opt";
    b.textContent = String.fromCharCode(65 + i) + ") " + opt;
    b.onclick = () => {
      [...qOpts.children].forEach((ch) => (ch.disabled = true));
      if (i === item.a) {
        qRes.textContent = "Correct! +10 points";
        qRes.className = "result ok";
        score.add(10);
      } else {
        qRes.textContent = "Wrong — no points this time";
        qRes.className = "result bad";
      }
      qNext.style.display = "inline-block";
    };
    qOpts.appendChild(b);
  });
  qModal.classList.add("show");
}

function hideQuestion() {
  qModal.classList.remove("show");
}

qNext.addEventListener("click", () => {
  hideQuestion();
  questionActive = false;
});
