   // Game state
        let currentLevel = 1;
        let score = 0;
        let streak = 0;
        let bestStreak = 0;
        let timeLeft = 10;
        let timer;
        let puzzle = {};
        let enabledOperations = ['+', '-', '*'];
        
        // DOM elements
        const gameElem = document.getElementById('game');
        const levelElem = document.getElementById('level');
        const puzzleElem = document.getElementById('puzzle');
        const answerElem = document.getElementById('answer');
        const feedbackElem = document.getElementById('feedback');
        const scoreElem = document.getElementById('score');
        const streakElem = document.getElementById('streak');
        const bestStreakElem = document.getElementById('best-streak');
        const timerProgress = document.getElementById('timer-progress');
        const opButtons = document.querySelectorAll('.op-btn');
        
        // Initialize game
        initGame();
        
        function initGame() {
            // Set up event listeners
            document.getElementById('submit').addEventListener('click', checkAnswer);
            answerElem.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') checkAnswer();
            });
            
            // Operation buttons
            opButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    btn.classList.toggle('active');
                    updateEnabledOperations();
                });
            });
            
            // Start first puzzle
            generatePuzzle();
            startTimer();
        }
        
        function updateEnabledOperations() {
            enabledOperations = [];
            document.querySelectorAll('.op-btn.active').forEach(btn => {
                enabledOperations.push(btn.dataset.op);
            });
            
            // Ensure at least one operation is selected
            if (enabledOperations.length === 0) {
                enabledOperations = ['+'];
                document.querySelector('.op-btn').classList.add('active');
            }
        }
        
        function generatePuzzle() {
            // Clear any existing timer
            clearInterval(timer);
            
            // Set difficulty based on level
            const maxNumber = Math.min(5 + currentLevel * 3, 50);
            const exponentMax = Math.min(3 + Math.floor(currentLevel / 5), 5);
            
            let a = Math.floor(Math.random() * maxNumber + 1);
            let b = Math.floor(Math.random() * maxNumber + 1);
            let op = enabledOperations[Math.floor(Math.random() * enabledOperations.length)];
            let result;
            let question;
            
            // Ensure positive results for subtraction
            if (op === '-' && a < b) {
                [a, b] = [b, a]; // Swap values
            }
            
            // Handle division (ensure integer results)
            if (op === '/') {
                result = Math.floor(Math.random() * 5) + 1;
                b = Math.floor(Math.random() * 5) + 1;
                a = result * b;
            }
            
            // Handle exponents
            if (op === '^') {
                b = Math.floor(Math.random() * exponentMax) + 1;
                a = Math.floor(Math.random() * 5) + 1;
            }
            
            // Calculate result
            switch (op) {
                case '+': result = a + b; break;
                case '-': result = a - b; break;
                case '*': result = a * b; break;
                case '/': result = a / b; break;
                case '^': result = Math.pow(a, b); break;
            }
            
            // Format question display
            const opSymbols = {
                '+': '+',
                '-': '-',
                '*': '×',
                '/': '÷',
                '^': '^'
            };
            
            question = `${a} ${opSymbols[op]} ${b}`;
            
            puzzle = { question, answer: result };
            puzzleElem.textContent = `Solve: ${puzzle.question}`;
            answerElem.value = '';
            answerElem.focus();
            
            // Reset timer
            timeLeft = Math.max(15 - Math.floor(currentLevel / 3), 5);
            startTimer();
        }
        
        function startTimer() {
            timerProgress.style.width = '100%';
            timerProgress.style.transition = `width ${timeLeft}s linear`;
            
            // Force reflow to restart animation
            void timerProgress.offsetWidth;
            
            timerProgress.style.width = '0%';
            
            timer = setTimeout(() => {
                handleTimeout();
            }, timeLeft * 1000);
        }
        
        function handleTimeout() {
            feedbackElem.textContent = `⏰ Time's up! Answer was ${puzzle.answer}`;
            feedbackElem.className = 'wrong-feedback';
            gameElem.classList.add('wrong');
            streak = 0;
            streakElem.textContent = streak;
            
            setTimeout(() => {
                feedbackElem.textContent = "";
                gameElem.classList.remove('wrong');
                generatePuzzle();
            }, 2000);
        }
        
        function checkAnswer() {
            clearInterval(timer);
            
            const userAnswer = parseFloat(answerElem.value);
            if (userAnswer === puzzle.answer) {
                score += currentLevel * 5;
                streak++;
                if (streak > bestStreak) {
                    bestStreak = streak;
                    bestStreakElem.textContent = bestStreak;
                }
                
                feedbackElem.textContent = "✅ Correct!";
                feedbackElem.className = 'correct-feedback';
                gameElem.classList.add('correct');
                
                currentLevel++;
            } else {
                feedbackElem.textContent = `❌ Wrong. Answer was ${puzzle.answer}`;
                feedbackElem.className = 'wrong-feedback';
                gameElem.classList.add('wrong');
                streak = 0;
            }
            
            streakElem.textContent = streak;
            updateUI();
            
            setTimeout(() => {
                feedbackElem.textContent = "";
                gameElem.classList.remove('correct', 'wrong');
                generatePuzzle();
            }, 1500);
        }
        
        function updateUI() {
            levelElem.textContent = `Level ${currentLevel}`;
            scoreElem.textContent = score;
        }