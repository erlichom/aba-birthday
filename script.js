// Level 1: Checkbox
function checkLevel1() {
  const check = document.getElementById('captchaCheck').checked;
  if(check) {
    document.getElementById('msg1').textContent = "✅ Verified!";
    setTimeout(() => {
      document.getElementById('level1').classList.add('hidden');
      document.getElementById('level2').classList.remove('hidden');
      generate(); // Generate CAPTCHA when Level 2 appears
    }, 500);
  } else {
    document.getElementById('msg1').textContent = "❌ Please check the box!";
  }
}

// CAPTCHA variables
let captcha;

// Generate CAPTCHA
function generate() {
  // Clear old input
  const submitInput = document.getElementById('submit');
  if (submitInput) {
    submitInput.value = "";
  }

  // Access the element to store the generated captcha
  const captchaElement = document.getElementById("image");
  if (!captchaElement) return;
  
  let uniquechar = "";
  const randomchar = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  // Generate captcha for length of 5 with random character
  for (let i = 1; i < 5; i++) {
    uniquechar += randomchar.charAt(Math.random() * randomchar.length);
  }

  // Store generated input
  captcha = uniquechar;
  captchaElement.innerHTML = uniquechar;
}

// Level 2: CAPTCHA check
function checkLevel2() {
  const usr_input = document.getElementById("submit").value;
  const msgElement = document.getElementById("msg2");

  // Check whether the input is equal to generated captcha or not
  if (usr_input == captcha) {
    msgElement.textContent = "✅ Matched!";
    generate();
    setTimeout(() => {
      document.getElementById('level2').classList.add('hidden');
      document.getElementById('level3').classList.remove('hidden');
    }, 500);
  } else {
    msgElement.textContent = "❌ Not Matched!";
    generate();
  }
}

// Level 3: Click the Cookie
function checkLevel3(emoji) {
  const msgElement = document.getElementById('msg3');
  if (emoji === '🍪') {
    msgElement.textContent = "✅ Correct!";
    setTimeout(() => {
      document.getElementById('level3').classList.add('hidden');
      document.getElementById('level4').classList.remove('hidden');
      initLevel4();
    }, 500);
  } else {
    msgElement.textContent = "❌ Wrong! Try again.";
  }
}

// Level 4: Pick the Cats
let catsClicked = 0;
let totalCats = 0;

function initLevel4() {
  const emojis = ['🐱', '🐶', '🐱', '🐸', '🐱', '🐶'];
  totalCats = emojis.filter(e => e === '🐱').length;
  catsClicked = 0;
  
  // Shuffle array
  const shuffled = [...emojis].sort(() => Math.random() - 0.5);
  
  const container = document.getElementById('catsContainer');
  container.innerHTML = '';
  
  shuffled.forEach(emoji => {
    const btn = document.createElement('button');
    btn.className = 'emoji-btn';
    btn.textContent = emoji;
    btn.dataset.emoji = emoji;
    btn.style.cssText = 'font-size: 40px; padding: 15px 20px; border: 2px solid #ddd; border-radius: 8px; background: white; cursor: pointer; transition: all 0.2s;';
    btn.onclick = function() {
      if (this.dataset.emoji === '🐱' && !this.classList.contains('clicked')) {
        this.classList.add('clicked');
        this.style.opacity = '0.5';
        this.style.pointerEvents = 'none';
        catsClicked++;
        if (catsClicked === totalCats) {
          document.getElementById('msg4').textContent = "✅ All cats found!";
          setTimeout(() => {
            document.getElementById('level4').classList.add('hidden');
            document.getElementById('level5').classList.remove('hidden');
            initLevel5();
          }, 1000);
        }
      } else if (this.dataset.emoji !== '🐱') {
        document.getElementById('msg4').textContent = "❌ That's not a cat! Start over.";
        setTimeout(() => {
          initLevel4();
        }, 1000);
      }
    };
    container.appendChild(btn);
  });
}

// Level 5: Type Backwards
function initLevel5() {
  const words = ['banana', 'hello', 'world', 'computer', 'javascript'];
  const word = words[Math.floor(Math.random() * words.length)];
  window.currentReversedWord = word.split('').reverse().join('');
  window.currentWord = word;
  
  const wordPrompt = document.getElementById('wordPrompt');
  const backwardsInput = document.getElementById('backwardsInput');
  
  // Show the word initially
  wordPrompt.textContent = `Remember this word: "${word}"`;
  wordPrompt.style.fontSize = '24px';
  wordPrompt.style.fontWeight = 'bold';
  wordPrompt.style.color = '#4285F4';
  backwardsInput.style.display = 'none';
  backwardsInput.value = '';
  
  // After 3 seconds, hide the word and show input
  setTimeout(() => {
    wordPrompt.textContent = `Now type the word backwards:`;
    wordPrompt.style.fontSize = '16px';
    wordPrompt.style.fontWeight = 'normal';
    wordPrompt.style.color = '';
    backwardsInput.style.display = 'block';
    document.getElementById('verifyBtn5').style.display = 'block';
    backwardsInput.focus();
  }, 3000);
}

function checkLevel5() {
  const input = document.getElementById('backwardsInput').value.toLowerCase().trim();
  const msgElement = document.getElementById('msg5');
  
  if (input === window.currentReversedWord) {
    msgElement.textContent = "✅ Correct!";
    setTimeout(() => {
      document.getElementById('level5').classList.add('hidden');
      document.getElementById('level6').classList.remove('hidden');
      initChess();
    }, 500);
  } else {
    msgElement.textContent = "❌ Wrong! Try again.";
    document.getElementById('backwardsInput').value = '';
    document.getElementById('backwardsInput').focus();
  }
}

// Level 6: Chess
let chessGame;
let chessBoard;

function initChess() {
  // Wait for libraries to load
  function tryInit() {
    if (typeof Chess === 'undefined' || typeof Chessboard === 'undefined') {
      setTimeout(tryInit, 100);
      return;
    }
    
    startChessLevel();
  }
  
  tryInit();
}

function startChessLevel() {
  chessGame = new Chess();
  
  chessBoard = Chessboard('board', {
    draggable: true,
    position: 'start',
    onDrop: onDrop,
    pieceTheme: 'https://cdn.jsdelivr.net/npm/chessboardjs@1.0.0/img/chesspieces/wikipedia/{piece}.png'
  });
  
  function onDrop(source, target) {
    const move = chessGame.move({
      from: source,
      to: target,
      promotion: 'q'
    });
    
    if (move === null) return 'snapback';
    
    updateStatus();
    window.setTimeout(makeRandomMove, 500);
  }
  
  function makeRandomMove() {
    if (chessGame.game_over()) return;
    
    const moves = chessGame.moves();
    if (moves.length === 0) {
      updateStatus();
      return;
    }
    
    const move = moves[Math.floor(Math.random() * moves.length)];
    chessGame.move(move);
    chessBoard.position(chessGame.fen());
    updateStatus();
  }
  
  function updateStatus() {
    let status = '';
    
    if (chessGame.in_checkmate()) {
      status = chessGame.turn() === 'w' ? "You lost 😅" : "You win! 🎉";
      document.getElementById('chessStatus').textContent = status;
    } else if (chessGame.in_draw()) {
      status = "Draw! Try again.";
      document.getElementById('chessStatus').textContent = status;
      setTimeout(() => {
        chessGame = new Chess();
        chessBoard.position('start');
        document.getElementById('chessStatus').textContent = '';
      }, 2000);
    } else {
      status = chessGame.turn() === 'w' ? "Your move" : "AI's move...";
      document.getElementById('chessStatus').textContent = status;
    }
  }
  
  updateStatus();
}

// Final code check
function checkFinalCode() {
  const codeInput = document.getElementById('finalCode');
  const resultDiv = document.getElementById('finalCodeResult');
  const code = codeInput.value.toLowerCase().trim();
  
  if (code === 'happy birthday') {
    resultDiv.innerHTML = '<span style="color: #28a745; font-size: 16px;">🎉 Correct! Game Complete! 🎉</span>';
    createConfetti();
    setTimeout(() => {
      document.getElementById('level6').classList.add('hidden');
      document.getElementById('completion').classList.remove('hidden');
      createConfetti();
      // Preload image to ensure download works
      preloadCertificate();
    }, 1500);
  } else {
    resultDiv.innerHTML = '<span style="color: #dc3545;">❌ Incorrect code. Try again!</span>';
    codeInput.value = '';
    codeInput.focus();
  }
}

// Preload certificate image
function preloadCertificate() {
  const img = new Image();
  img.src = 'birthday-certificate.png';
}

// Download certificate function
function downloadCertificate() {
  const img = document.getElementById('birthdayCertificate');
  const imgUrl = img.src;
  
  // Create a temporary anchor element
  const link = document.createElement('a');
  link.href = imgUrl;
  link.download = 'birthday-certificate.png';
  link.target = '_blank';
  
  // Append to body, click, and remove
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Allow Enter key for inputs
document.addEventListener('DOMContentLoaded', () => {
  // Generate CAPTCHA when Level 2 becomes visible
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
        const level2 = document.getElementById('level2');
        if (level2 && !level2.classList.contains('hidden')) {
          generate();
        }
      }
    });
  });
  
  const level2 = document.getElementById('level2');
  if (level2) {
    observer.observe(level2, { attributes: true });
  }
  
  const submitInput = document.getElementById('submit');
  if (submitInput) {
    submitInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        checkLevel2();
      }
    });
  }
  
  const backwardsInput = document.getElementById('backwardsInput');
  if (backwardsInput) {
    backwardsInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        checkLevel5();
      }
    });
  }
  
  const finalCode = document.getElementById('finalCode');
  if (finalCode) {
    finalCode.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        checkFinalCode();
      }
    });
  }
});

function createConfetti() {
  const confettiContainer = document.createElement('div');
  confettiContainer.className = 'confetti';
  document.body.appendChild(confettiContainer);
  
  const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];
  const confettiCount = 100;
  
  for (let i = 0; i < confettiCount; i++) {
    setTimeout(() => {
      const confetti = document.createElement('div');
      confetti.style.position = 'absolute';
      confetti.style.width = Math.random() * 10 + 5 + 'px';
      confetti.style.height = confetti.style.width;
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.left = Math.random() * 100 + '%';
      confetti.style.top = '-10px';
      confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      confetti.style.opacity = Math.random();
      
      const duration = Math.random() * 3 + 2;
      const delay = Math.random() * 0.5;
      const horizontalMovement = (Math.random() - 0.5) * 200;
      
      confetti.style.transition = `transform ${duration}s ease-out ${delay}s, opacity ${duration}s ease-out ${delay}s`;
      
      confettiContainer.appendChild(confetti);
      
      requestAnimationFrame(() => {
        confetti.style.transform = `translate(${horizontalMovement}px, ${window.innerHeight + 100}px) rotate(${Math.random() * 720}deg)`;
        confetti.style.opacity = '0';
      });
      
      setTimeout(() => confetti.remove(), (duration + delay) * 1000);
    }, i * 20);
  }
  
  setTimeout(() => confettiContainer.remove(), 5000);
}
