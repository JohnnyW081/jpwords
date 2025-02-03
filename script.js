let currentWord = null;
let currentPos = '';

// 更新时间显示
async function updateTime() {
    const res = await fetch('http://localhost:5000/api/current-time');
    const data = await res.json();
    document.getElementById('current-time').textContent = data.time;
}

// 更新统计信息
async function updateStats() {
    const res = await fetch('http://localhost:5000/api/stats');
    const data = await res.json();
    document.getElementById('total').textContent = data.total;
    document.getElementById('mastered').textContent = data.mastered;
}

// 加载单词
async function loadWord(pos = '') {
    try {
        const url = `http://localhost:5000/api/words/random${pos ? `?pos=${pos}` : ''}`;
        const res = await fetch(url);
        currentWord = await res.json();
        
        document.getElementById('kanji').textContent = currentWord.kanji;
        document.getElementById('pos').textContent = currentWord.pos;
        document.getElementById('kana').textContent = currentWord.kana;
        document.getElementById('definition').textContent = currentWord.definition;
        document.getElementById('example').textContent = currentWord.example;
        document.getElementById('flashcard').classList.remove('flipped');
    } catch (error) {
        console.error('加载单词失败:', error);
        alert('无法加载单词，请检查后端服务是否运行！');
    }
}

// 事件绑定
document.getElementById('next').addEventListener('click', () => loadWord(currentPos));
document.getElementById('prev').addEventListener('click', () => loadWord(currentPos));

document.querySelectorAll('.pos-filter button').forEach(btn => {
    btn.addEventListener('click', () => {
        currentPos = btn.dataset.pos;
        loadWord(currentPos);
    });
});

document.getElementById('master').addEventListener('click', async () => {
    if (!currentWord) return;
    
    try {
        await fetch(`http://localhost:5000/api/words/${currentWord.id}/master`, {
            method: 'POST'
        });
        await updateStats();
        loadWord(currentPos);
    } catch (error) {
        console.error('标记掌握失败:', error);
    }
});

document.getElementById('flashcard').addEventListener('click', () => {
    const card = document.getElementById('flashcard');
    card.classList.toggle('flipped');
    
    if (card.classList.contains('flipped')) {
        const utterance = new SpeechSynthesisUtterance(currentWord.kana);
        utterance.lang = 'ja-JP';
        speechSynthesis.speak(utterance);
    }
});

// 已掌握列表功能
document.getElementById('show-mastered').addEventListener('click', async () => {
    try {
        const res = await fetch('http://localhost:5000/api/mastered-words');
        const words = await res.json();
        
        const listHtml = words.map(word => `
            <div class="master-item">
                <div class="word-header">
                    <span class="kanji">${word.kanji}</span>
                    <span class="kana">${word.kana}</span>
                    <span class="pos">${word.pos}</span>
                </div>
                <div class="meaning">${word.definition}</div>
                <div class="example">例句: ${word.example}</div>
            </div>
        `).join('');
        
        document.getElementById('master-list').innerHTML = listHtml;
        document.getElementById('master-modal').style.display = 'block';
    } catch (error) {
        console.error('加载已掌握单词失败:', error);
    }
});

document.querySelector('.close').addEventListener('click', () => {
    document.getElementById('master-modal').style.display = 'none';
});

// 初始化
updateTime();
updateStats();
loadWord();
setInterval(updateTime, 1000);  // 每秒更新时间