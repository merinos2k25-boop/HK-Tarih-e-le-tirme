// dataset of authors and works from the book
const dataset = [
    {
        id: 1,
        author: "Kaşgarlı Mahmut",
        work: "Divan-ı Lügatit Türk",
        category: "Sözlük / Dil Bilgisi",
        mnemonic: "<strong>Kaşgarlı Mahmut</strong>, Türk kültürünü ve <strong>Lügatini</strong> (sözlüğünü) <strong>Divan</strong> kurulunda tüm dünyaya tanıttı.",
        info: "Türkçenin ilk sözlüğü ve dil bilgisi kitabıdır. Araplara Türkçe öğretmek amacıyla yazılmıştır.",
        icon: "fa-book-atlas"
    },
    {
        id: 2,
        author: "Ahmet Yesevi",
        work: "Divan-ı Hikmet",
        category: "Tasavvuf / Şiir",
        mnemonic: "<strong>Ahmet Yesevi</strong>, yazdığı her <strong>Hikmetli</strong> sözü bir <strong>Divan</strong>'da topladı.",
        info: "İlk Türk mutasavvıfı Ahmet Yesevi'nin şiirlerini içeren ilk Türk tasavvuf edebiyatı örneğidir.",
        icon: "fa-scroll"
    },
    {
        id: 3,
        author: "Utbi",
        work: "Tarih-i Yemin",
        category: "Tarih",
        mnemonic: "<strong>Utbi</strong>, Gazneli hükümdarı Sebük Tigin'in unvanı olan <strong>Yemin</strong>'in üzerine ant içerek devrin <strong>Tarihini</strong> yazdı.",
        info: "Gazneli dönemini, Sebük Tigin ve Gazneli Mahmut dönemlerini anlatan önemli bir tarih kitabıdır.",
        icon: "fa-hourglass-start"
    },
    {
        id: 4,
        author: "Edip Ahmet Yükneki",
        work: "Atabetül Hakayık",
        category: "Ahlak / Öğüt",
        mnemonic: "<strong>Edip</strong> ve kibar olan <strong>Ahmet</strong>, ahlak ve <strong>Hakikatlerin eşiğinden (Atabetül)</strong> geçerek bilgeliğe ulaştı.",
        info: "Ahlak ilkeleri, cömertlik, doğruluk ve bilgi edinmenin yollarını anlatan didaktik bir eserdir.",
        icon: "fa-scale-balanced"
    },
    {
        id: 5,
        author: "Nizamümülk",
        work: "Siyasetname",
        category: "Siyaset / Öğüt",
        mnemonic: "Vezir <strong>Nizamümülk</strong>, mülk ve devlet <strong>Nizamını</strong> (düzenini) korumak için <strong>Siyasetname</strong> rehberini yazdı.",
        info: "Büyük Selçuklu Devleti'nin ünlü veziri Nizamümülk tarafından sultanlara devlet yönetimi konusunda öğütler vermek amacıyla yazılmıştır.",
        icon: "fa-crown"
    },
    {
        id: 6,
        author: "Firdevsi",
        work: "Şehname",
        category: "Destan / Şiir",
        mnemonic: "<strong>Firdevsi</strong>, en güzel cennet bahçelerinde (Firdevs) yaşayan <strong>Şahların (Şeh)</strong> efsanevi destanlarını yazdı.",
        info: "Gazneli Mahmut'a sunulmuş, İran mitolojisini ve Türk-İran savaşlarını anlatan ünlü destandır.",
        icon: "fa-shield-halved"
    },
    {
        id: 7,
        author: "Sebük Tigin",
        work: "Pendname",
        category: "Öğüt / Siyaset",
        mnemonic: "Gazneli devletinin kurucusu <strong>Sebük Tigin</strong>, oğlu Mahmut'a nasihat verirken elinde <strong>Pend</strong> (öğüt) tutuyordu.",
        info: "Gazneli Devleti'nin kurucusu Sebük Tigin'in, oğlu Gazneli Mahmut'a devlet yönetimi ve hayat tecrübeleri konusunda verdiği öğütleri içerir.",
        icon: "fa-hands-holding"
    },
    {
        id: 8,
        author: "Yusuf Has Hacip",
        work: "Kutadgu Bilig",
        category: "Siyaset / Felsefe",
        mnemonic: "Sarayda <strong>Hacip</strong> olan <strong>Yusuf</strong>, insanlara <strong>Kut</strong> (mutluluk) veren <strong>Bilig'i</strong> (bilgiyi) sundu.",
        info: "Türk-İslam edebiyatının ilk yazılı eseridir. Siyasetname özelliği taşır ve insanlara iki cihanda mutlu olmanın yollarını gösterir.",
        icon: "fa-key"
    }
];

// App States
let soundEnabled = true;
let score = 0;
let highScore = parseInt(localStorage.getItem('yazarEser_highScore') || '0');

// Audio Context Setup for Sound Effects (Web Audio API)
let audioCtx = null;

function playSound(type) {
    if (!soundEnabled) return;
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        // Resume if suspended (browser security)
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        const now = audioCtx.currentTime;

        if (type === 'correct') {
            // High double beep
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
            gainNode.gain.setValueAtTime(0.15, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
        } else if (type === 'wrong') {
            // Buzz sound
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.linearRampToValueAtTime(80, now + 0.25);
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
        } else if (type === 'win') {
            // Victory melody
            const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
            const durations = [0.1, 0.1, 0.1, 0.3];
            let startOffset = 0;

            notes.forEach((freq, idx) => {
                const noteOsc = audioCtx.createOscillator();
                const noteGain = audioCtx.createGain();
                noteOsc.connect(noteGain);
                noteGain.connect(audioCtx.destination);
                
                noteOsc.frequency.setValueAtTime(freq, now + startOffset);
                noteGain.gain.setValueAtTime(0.15, now + startOffset);
                noteGain.gain.exponentialRampToValueAtTime(0.01, now + startOffset + durations[idx]);
                
                noteOsc.start(now + startOffset);
                noteOsc.stop(now + startOffset + durations[idx]);
                
                startOffset += durations[idx] - 0.02;
            });
        }
    } catch (e) {
        console.warn("Audio context error:", e);
    }
}

// Navigation Logic
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    const targetTab = document.getElementById(tabId);
    if (targetTab) targetTab.classList.add('active');

    const activeBtn = document.querySelector(`.tab-btn[data-target="${tabId}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Section specific init
    if (tabId === 'matching') {
        startMatchingGame();
    } else if (tabId === 'dashboard') {
        updateStats();
    }
}

// Bind Navigation Click
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        switchTab(btn.getAttribute('data-target'));
    });
});

// Toggle Sound Option
function toggleSound() {
    soundEnabled = !soundEnabled;
    const btn = document.getElementById('sound-btn');
    if (soundEnabled) {
        btn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
        btn.style.color = '';
        btn.style.borderColor = '';
    } else {
        btn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
        btn.style.color = '#ef4444';
        btn.style.borderColor = '#ef4444';
    }
}

// Statistics Update
function updateStats() {
    document.getElementById('stats-highscore').textContent = highScore;
}


/* ==========================================================================
   MATCHING GAME LOGIC
   ========================================================================== */
let selectedAuthor = null;
let selectedWork = null;
let matchCorrectCount = 0;
let matchTimerInterval = null;
let matchSeconds = 0;
let currentCombo = 1;

function startMatchingGame() {
    // Clear intervals
    clearInterval(matchTimerInterval);
    
    selectedAuthor = null;
    selectedWork = null;
    matchCorrectCount = 0;
    matchSeconds = 0;
    currentCombo = 1;
    
    document.getElementById('match-score').textContent = `0/8`;
    document.getElementById('match-timer').textContent = `00:00`;
    document.getElementById('match-combo').textContent = `x1`;

    // Shuffle authors and works independently for random layouts
    const shuffledAuthors = [...dataset].sort(() => Math.random() - 0.5);
    const shuffledWorks = [...dataset].sort(() => Math.random() - 0.5);

    const authorsCol = document.getElementById('authors-column');
    const worksCol = document.getElementById('works-column');

    // Keep header, delete other kids
    authorsCol.innerHTML = '<h3>Yazarlar</h3>';
    worksCol.innerHTML = '<h3>Eserler</h3>';

    shuffledAuthors.forEach(item => {
        const div = document.createElement('div');
        div.className = 'match-item';
        div.setAttribute('data-id', item.id);
        div.setAttribute('data-type', 'author');
        div.innerHTML = `<span>${item.author}</span> <i class="fa-solid ${item.icon}"></i>`;
        div.addEventListener('click', handleMatchItemClick);
        authorsCol.appendChild(div);
    });

    shuffledWorks.forEach(item => {
        const div = document.createElement('div');
        div.className = 'match-item';
        div.setAttribute('data-id', item.id);
        div.setAttribute('data-type', 'work');
        div.innerHTML = `<span>${item.work}</span> <i class="fa-regular fa-file-lines"></i>`;
        div.addEventListener('click', handleMatchItemClick);
        worksCol.appendChild(div);
    });

    // Start timer
    matchTimerInterval = setInterval(() => {
        matchSeconds++;
        const mins = String(Math.floor(matchSeconds / 60)).padStart(2, '0');
        const secs = String(matchSeconds % 60).padStart(2, '0');
        document.getElementById('match-timer').textContent = `${mins}:${secs}`;
    }, 1000);
}

function handleMatchItemClick(e) {
    const clickedItem = e.currentTarget;
    
    if (clickedItem.classList.contains('matched') || clickedItem.classList.contains('wrong')) return;

    const type = clickedItem.getAttribute('data-type');
    const id = clickedItem.getAttribute('data-id');

    if (type === 'author') {
        // Deselect previous author if selected
        if (selectedAuthor) {
            selectedAuthor.classList.remove('selected');
        }
        selectedAuthor = clickedItem;
        selectedAuthor.classList.add('selected');
    } else {
        // Deselect previous work if selected
        if (selectedWork) {
            selectedWork.classList.remove('selected');
        }
        selectedWork = clickedItem;
        selectedWork.classList.add('selected');
    }

    // Check match if both selected
    if (selectedAuthor && selectedWork) {
        const authorId = selectedAuthor.getAttribute('data-id');
        const workId = selectedWork.getAttribute('data-id');

        if (authorId === workId) {
            // Correct Match!
            selectedAuthor.classList.remove('selected');
            selectedWork.classList.remove('selected');
            
            selectedAuthor.classList.add('matched');
            selectedWork.classList.add('matched');
            
            selectedAuthor.querySelector('i').className = 'fa-solid fa-circle-check';
            selectedWork.querySelector('i').className = 'fa-solid fa-circle-check';

            playSound('correct');
            matchCorrectCount++;
            document.getElementById('match-score').textContent = `${matchCorrectCount}/8`;

            // Combo system
            currentCombo++;
            document.getElementById('match-combo').textContent = `x${currentCombo}`;

            selectedAuthor = null;
            selectedWork = null;

            // Check game completion
            if (matchCorrectCount === 8) {
                clearInterval(matchTimerInterval);
                playSound('win');
                // Calculate high score in matching game based on speed and combo
                const finalScore = Math.max(1000 - matchSeconds * 5 + currentCombo * 50, 200);
                if (finalScore > highScore) {
                    highScore = finalScore;
                    localStorage.setItem('yazarEser_highScore', highScore);
                    updateStats();
                }
                setTimeout(() => {
                    alert(`Tebrikler! Oyunu ${matchSeconds} saniyede tamamladın. Skorun: ${finalScore}`);
                }, 500);
            }
        } else {
            // Wrong Match!
            const wrongAuthor = selectedAuthor;
            const wrongWork = selectedWork;

            wrongAuthor.classList.remove('selected');
            wrongWork.classList.remove('selected');
            
            wrongAuthor.classList.add('wrong');
            wrongWork.classList.add('wrong');

            playSound('wrong');
            currentCombo = 1;
            document.getElementById('match-combo').textContent = `x1`;

            selectedAuthor = null;
            selectedWork = null;

            setTimeout(() => {
                wrongAuthor.classList.remove('wrong');
                wrongWork.classList.remove('wrong');
            }, 500);
        }
    }
}


/* ==========================================================================
   QUIZ LOGIC
   ========================================================================== */
let quizQuestions = [];
let currentQuestionIndex = 0;
let quizScore = 0;
let quizPoints = 0;
let quizTimer = 15;
let quizInterval = null;

function startQuiz() {
    document.getElementById('quiz-start').classList.add('hidden');
    document.getElementById('quiz-result').classList.add('hidden');
    document.getElementById('quiz-active').classList.remove('hidden');

    quizScore = 0;
    quizPoints = 0;
    currentQuestionIndex = 0;
    generateQuizQuestions();
    showQuestion();
}

function generateQuizQuestions() {
    // Generate questions: half asking "author of work", half "work of author"
    const shuffled = [...dataset].sort(() => Math.random() - 0.5);
    quizQuestions = shuffled.map((item, index) => {
        const questionType = index % 2 === 0 ? 'author_to_work' : 'work_to_author';
        let questionText = '';
        let correctAnswer = '';
        let options = [];

        if (questionType === 'author_to_work') {
            questionText = `"${item.author}" adlı yazarın en önemli eseri hangisidir?`;
            correctAnswer = item.work;
            
            // Collect incorrect options
            const others = dataset.filter(d => d.id !== item.id).map(d => d.work);
            const shuffledOthers = others.sort(() => Math.random() - 0.5).slice(0, 3);
            options = [correctAnswer, ...shuffledOthers].sort(() => Math.random() - 0.5);
        } else {
            questionText = `"${item.work}" adlı eserin yazarı kimdir?`;
            correctAnswer = item.author;

            const others = dataset.filter(d => d.id !== item.id).map(d => d.author);
            const shuffledOthers = others.sort(() => Math.random() - 0.5).slice(0, 3);
            options = [correctAnswer, ...shuffledOthers].sort(() => Math.random() - 0.5);
        }

        return {
            questionText,
            correctAnswer,
            options,
            originalItem: item
        };
    });
}

function showQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        endQuiz();
        return;
    }

    clearInterval(quizInterval);
    quizTimer = 15;
    
    const q = quizQuestions[currentQuestionIndex];
    document.getElementById('quiz-question-counter').textContent = `Soru ${currentQuestionIndex + 1} / 8`;
    document.getElementById('quiz-question-text').textContent = q.questionText;
    document.getElementById('quiz-question-timer').innerHTML = `<i class="fa-solid fa-hourglass-half"></i> ${quizTimer}`;
    
    // Update progress bar
    const progressPercent = ((currentQuestionIndex) / quizQuestions.length) * 100;
    document.getElementById('quiz-progress').style.width = `${progressPercent}%`;

    const optionsContainer = document.getElementById('quiz-options-container');
    optionsContainer.innerHTML = '';

    q.options.forEach(opt => {
        const button = document.createElement('button');
        button.className = 'quiz-opt';
        button.textContent = opt;
        button.addEventListener('click', () => handleQuizAnswer(opt, button));
        optionsContainer.appendChild(button);
    });

    // Start timer countdown
    quizInterval = setInterval(() => {
        quizTimer--;
        document.getElementById('quiz-question-timer').innerHTML = `<i class="fa-solid fa-hourglass-half"></i> ${quizTimer}`;
        
        if (quizTimer <= 0) {
            clearInterval(quizInterval);
            handleQuizAnswer('', null); // Timeout
        }
    }, 1000);
}

function handleQuizAnswer(selectedOpt, clickedBtn) {
    clearInterval(quizInterval);
    const q = quizQuestions[currentQuestionIndex];
    
    const buttons = document.querySelectorAll('.quiz-opt');
    buttons.forEach(btn => btn.disabled = true);

    if (selectedOpt === q.correctAnswer) {
        if (clickedBtn) clickedBtn.classList.add('correct');
        playSound('correct');
        quizScore++;
        // Calculate points based on speed (up to 100 points per question + 50 points flat)
        quizPoints += 50 + (quizTimer * 10);
    } else {
        if (clickedBtn) clickedBtn.classList.add('incorrect');
        // Find correct button to highlight
        buttons.forEach(btn => {
            if (btn.textContent === q.correctAnswer) {
                btn.classList.add('correct');
            }
        });
        playSound('wrong');
    }

    currentQuestionIndex++;
    
    setTimeout(() => {
        showQuestion();
    }, 1500);
}

function endQuiz() {
    clearInterval(quizInterval);
    
    document.getElementById('quiz-active').classList.add('hidden');
    document.getElementById('quiz-result').classList.remove('hidden');
    document.getElementById('quiz-progress').style.width = `100%`;

    document.getElementById('result-score').textContent = `${quizScore}/8`;
    document.getElementById('result-points').textContent = quizPoints;

    const emoji = document.getElementById('result-emoji');
    const title = document.getElementById('result-title');
    const desc = document.getElementById('result-desc');

    if (quizScore === 8) {
        emoji.innerHTML = '<i class="fa-solid fa-trophy" style="color: #fbbf24;"></i>';
        title.textContent = 'Harika! Kusursuz Başarı!';
        desc.textContent = 'Tüm yazar-eser eşleştirmelerini doğru bildin! Gerçek bir tarih uzmanısın.';
    } else if (quizScore >= 5) {
        emoji.innerHTML = '<i class="fa-solid fa-medal" style="color: #cbd5e1;"></i>';
        title.textContent = 'Güzel İş!';
        desc.textContent = 'Çok iyi bir performans sergiledin. Eşleştirme oyunu ile pratik yapmaya devam edebilirsin.';
    } else {
        emoji.innerHTML = '<i class="fa-solid fa-circle-xmark" style="color: #fca5a5;"></i>';
        title.textContent = 'Biraz Daha Çalışmalısın';
        desc.textContent = 'Eşleştirme oyunu ile pratik yaparak yazar ve eserleri daha iyi öğrenebilirsin.';
    }

    if (quizPoints > highScore) {
        highScore = quizPoints;
        localStorage.setItem('yazarEser_highScore', highScore);
        updateStats();
    }
}

// Initial Loading
updateStats();
