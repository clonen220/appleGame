// game.js
// 게임 변수 
let score = 0;
let selectedCards = [];
const GRID_SIZE = 8;
const TOTAL_CARDS = GRID_SIZE * GRID_SIZE; // 64개

// 종료 상태
let isGameEnded = false;

// DOM 요소
const gameArea = document.getElementById('gameArea');
const scoreElement = document.getElementById('score');
const resetBtn = document.getElementById('resetBtn');
const selectedCountElement = document.getElementById('selectedCount');
const selectedNumbersElement = document.getElementById('selectedNumbers');

// 종료 모달 DOM
const exitBtn = document.getElementById('exitBtn');
const exitModal = document.getElementById('exitModal');
const finalScoreEl = document.getElementById('finalScore');
const cancelExitBtn = document.getElementById('cancelExitBtn');
const confirmExitBtn = document.getElementById('confirmExitBtn');

// 게임 초기화
function initGame() {
    score = 0;
    selectedCards = [];
    isGameEnded = false;
    document.body.classList.remove('game-ended'); // CSS에서 game-ended 쓰면 비활성화 표현 가능

    updateScore();
    updateSelectedInfo();
    
    // 게임 영역 초기화
    gameArea.innerHTML = '';
    
    // 8x8 그리드 생성 (64개 카드)
    const numbers = [];
    for (let i = 0; i < TOTAL_CARDS; i++) {
        // 1~9 사이의 랜덤 숫자 생성
        numbers.push(Math.floor(Math.random() * 9) + 1);
    }
    
    // 숫자 배열을 섞기
    shuffleArray(numbers);
    
    // 카드 생성
    numbers.forEach((number, index) => {
        createCard(number, index);
    });
}

// 배열 섞기 (Fisher-Yates 알고리즘)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// 카드 생성
function createCard(number, index) {
    const card = document.createElement('div');
    card.className = 'apple-card';
    card.dataset.number = number;
    card.dataset.index = index;
    
    const numberElement = document.createElement('div');
    numberElement.className = 'number';
    numberElement.textContent = number;
    
    card.appendChild(numberElement);
    
    // 클릭 이벤트
    card.addEventListener('click', () => handleCardClick(card));
    
    gameArea.appendChild(card);
}

// 카드 클릭 처리
function handleCardClick(card) {
    // ✅ 종료되면 클릭 불가
    if (isGameEnded) return;

    // 이미 매칭된 카드는 클릭 불가
    if (card.classList.contains('matched')) {
        return;
    }
    
    // 이미 선택된 카드를 다시 클릭하면 선택 해제
    if (card.classList.contains('selected')) {
        card.classList.remove('selected');
        selectedCards = selectedCards.filter(c => c !== card);
        updateSelectedInfo();
        return;
    }
    
    // 이미 2개가 선택되어 있으면 첫 번째 선택 해제
    if (selectedCards.length >= 2) {
        const firstCard = selectedCards[0];
        firstCard.classList.remove('selected');
        selectedCards.shift();
    }
    
    // 카드 선택
    card.classList.add('selected');
    selectedCards.push(card);
    updateSelectedInfo();
    
    // 2개가 선택되었을 때 매칭 확인
    if (selectedCards.length === 2) {
        setTimeout(() => {
            checkMatch();
        }, 300);
    }
}

// 매칭 확인
function checkMatch() {
    if (selectedCards.length !== 2) return;
    if (isGameEnded) return; // ✅ 종료되면 매칭 로직 중단
    
    const card1 = selectedCards[0];
    const card2 = selectedCards[1];
    const num1 = parseInt(card1.dataset.number);
    const num2 = parseInt(card2.dataset.number);
    const sum = num1 + num2;
    
    if (sum === 9) {
        // 매칭 성공!
        score += 2;
        updateScore();
        
        // 성공 애니메이션
        card1.classList.remove('selected');
        card2.classList.remove('selected');
        card1.classList.add('matched');
        card2.classList.add('matched');
        
        // 카드 제거 애니메이션 후 DOM에서 제거
        setTimeout(() => {
            // 종료 상태면 제거 작업도 멈춤(안전)
            if (isGameEnded) return;

            card1.remove();
            card2.remove();
            
            // 게임 종료 확인
            checkGameEnd();
        }, 600);
        
        selectedCards = [];
        updateSelectedInfo();
    } else {
        // 매칭 실패
        card1.classList.add('mismatch');
        card2.classList.add('mismatch');
        
        setTimeout(() => {
            card1.classList.remove('selected', 'mismatch');
            card2.classList.remove('selected', 'mismatch');
            selectedCards = [];
            updateSelectedInfo();
        }, 500);
    }
}

// 게임 종료 확인
function checkGameEnd() {
    if (isGameEnded) return;

    const remainingCards = document.querySelectorAll('.apple-card:not(.matched)');
    if (remainingCards.length === 0) {
        setTimeout(() => {
            alert(`게임 완료! 최종 점수: ${score}점`);
            initGame();
        }, 500);
    }
}

// 점수 업데이트
function updateScore() {
    scoreElement.textContent = score;
}

// 선택된 카드 정보 업데이트
function updateSelectedInfo() {
    selectedCountElement.textContent = selectedCards.length;
    
    if (selectedCards.length > 0) {
        const numbers = selectedCards.map(card => card.dataset.number);
        selectedNumbersElement.textContent = numbers.join(' + ');
        
        if (selectedCards.length === 2) {
            const sum = parseInt(selectedCards[0].dataset.number) + 
                       parseInt(selectedCards[1].dataset.number);
            selectedNumbersElement.textContent += ` = ${sum}`;
            
            if (sum === 9) {
                selectedNumbersElement.textContent += ' ✓ (매칭!)';
                selectedNumbersElement.style.color = '#51cf66';
            } else {
                selectedNumbersElement.style.color = '#ff6b6b';
            }
        } else {
            selectedNumbersElement.style.color = '#667eea';
        }
    } else {
        selectedNumbersElement.textContent = '-';
        selectedNumbersElement.style.color = '#667eea';
    }
}

// 리셋 버튼 이벤트
resetBtn.addEventListener('click', () => {
    if (confirm('게임을 리셋하시겠습니까?')) {
        initGame();
    }
});

// ----------------------
// ✅ 게임 종료(모달)
// ----------------------
function openExitModal() {
    finalScoreEl.textContent = score;
    exitModal.classList.remove('hidden');
}

function closeExitModal() {
    exitModal.classList.add('hidden');
}

function endGame() {
    isGameEnded = true;
    document.body.classList.add('game-ended'); // CSS로 비활성화 표현 가능
    closeExitModal();

    // 브라우저 정책상 탭 자동 닫기는 대부분 막혀서 안내로 처리
    setTimeout(() => {
        alert(`게임을 종료했습니다.\n최종 점수: ${score}점\n\n이 창(탭)을 닫아주세요.`);
    }, 50);
}

// 종료 버튼
exitBtn.addEventListener('click', () => {
    openExitModal();
});

// 모달 버튼들
cancelExitBtn.addEventListener('click', closeExitModal);
confirmExitBtn.addEventListener('click', endGame);

// 모달 바깥 클릭 시 닫기
exitModal.addEventListener('click', (e) => {
    if (e.target === exitModal) closeExitModal();
});

// ESC로 닫기
document.addEventListener('keydown', (e) => {
    if (!exitModal.classList.contains('hidden') && e.key === 'Escape') {
        closeExitModal();
    }
});

// 게임 시작
initGame();
