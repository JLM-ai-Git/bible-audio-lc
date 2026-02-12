// Chargement des données depuis le JSON
let bibleData = [];
let selectedBook = null;
let selectedChapter = null;
let selectedVerses = [];
let history = [];

// Chargement du JSON
fetch('segond_1910.json')
//fetch('file:///S:/OneDrive/Documents/Eglise/Bible%20Audio%20Accessible/Le%20Chat/segond_1910.json')
    .then(response => response.json())
    .then(data => {
        bibleData = data.verses;
        populateBooks();
    });

// Remplit la liste des livres
function populateBooks() {
    const booksSelect = document.getElementById('books');
    const uniqueBooks = [...new Set(bibleData.map(verse => verse.book_name))];
    uniqueBooks.forEach(book => {
        const option = document.createElement('option');
        option.value = book;
        option.textContent = book;
        booksSelect.appendChild(option);
    });

    booksSelect.addEventListener('change', (e) => {
        selectedBook = e.target.value;
        selectedChapter = null;
        selectedVerses = [];
        document.getElementById('chapter-grid').classList.remove('hidden');
        updateChapterGrid();
    });
}

// Met à jour la grille des chapitres
function updateChapterGrid() {
    const grid = document.getElementById('chapter-grid');
    grid.innerHTML = '';
    const chapters = [...new Set(bibleData.filter(verse => verse.book_name === selectedBook).map(verse => verse.chapter))];
    chapters.forEach(chapter => {
        const button = document.createElement('button');
        button.textContent = chapter;
        button.className = 'verse-button';
        button.onclick = () => selectChapter(chapter);
        grid.appendChild(button);
    });
}

// Sélectionne un chapitre
function selectChapter(chapter) {
    selectedChapter = chapter;
    selectedVerses = [];
    document.getElementById('verse-grid').classList.remove('hidden');
    document.getElementById('read-full-chapter').classList.remove('hidden');
    updateVerseGrid();
}

// Met à jour la grille des versets
function updateVerseGrid() {
    const grid = document.getElementById('verse-grid');
    grid.innerHTML = '';
    const verses = bibleData.filter(verse => verse.book_name === selectedBook && verse.chapter === selectedChapter);
    verses.forEach(verse => {
        const button = document.createElement('button');
        button.textContent = verse.verse;
        button.className = 'verse-button';
        button.onclick = () => toggleVerse(verse);
        grid.appendChild(button);
    });
}

// Sélectionne/désélectionne un verset
function toggleVerse(verse) {
    const index = selectedVerses.findIndex(v => v.verse === verse.verse);
    if (index >= 0) {
        selectedVerses.splice(index, 1);
    } else {
        selectedVerses.push(verse);
    }
    updateSelectedVersesDisplay();
    document.querySelectorAll('.verse-button').forEach(button => {
        button.classList.remove('selected');
        if (selectedVerses.some(v => v.verse == button.textContent)) {
            button.classList.add('selected');
        }
    });
}

// Affiche les versets sélectionnés
function updateSelectedVersesDisplay() {
    const display = document.getElementById('verse-display');
    display.innerHTML = selectedVerses.map(v => `<p>${v.book_name} ${v.chapter}:${v.verse} - ${v.text}</p>`).join('');
}

// Gestion des sections dépliables
document.querySelectorAll('.collapsible-header').forEach(header => {
    header.addEventListener('click', () => {
        const content = header.nextElementSibling;
        content.classList.toggle('active');
        header.textContent = content.classList.contains('active')
            ? header.textContent.replace('▼', '▲')
            : header.textContent.replace('▲', '▼');
    });
});

// Mode sombre
document.getElementById('dark-mode-toggle').addEventListener('change', (e) => {
    document.body.classList.toggle('dark-mode', e.target.checked);
});

// Taille de police
document.getElementById('decrease-font').addEventListener('click', () => {
    document.body.style.fontSize = (parseInt(getComputedStyle(document.body).fontSize) - 2) + 'px';
});

document.getElementById('increase-font').addEventListener('click', () => {
    document.body.style.fontSize = (parseInt(getComputedStyle(document.body).fontSize) + 2) + 'px';
});

// Lecture audio (exemple basique)
document.getElementById('read-button').addEventListener('click', () => {
    if (selectedVerses.length > 0 || selectedChapter) {
        const text = selectedVerses.length > 0
            ? selectedVerses.map(v => v.text).join(' ')
            : bibleData.filter(v => v.book_name === selectedBook && v.chapter === selectedChapter).map(v => v.text).join(' ');
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = document.querySelector('input[name="voice"]:checked').value;
        utterance.rate = document.getElementById('speed-control').value;
        utterance.voice = speechSynthesis.getVoices().find(v => v.name.includes(voice));
        speechSynthesis.speak(utterance);
    }
});

document.getElementById('stop-button').addEventListener('click', () => {
    speechSynthesis.cancel();
});

// Test de la voix
document.getElementById('test-voice').addEventListener('click', () => {
    const utterance = new SpeechSynthesisUtterance("Test de la voix. Bonjour, voici un exemple de lecture.");
    const voice = document.querySelector('input[name="voice"]:checked').value;
    utterance.rate = document.getElementById('speed-control').value;
    utterance.voice = speechSynthesis.getVoices().find(v => v.name.includes(voice));
    speechSynthesis.speak(utterance);
});
