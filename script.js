// Inisialisasi variabel
let currentQueue = 1;
let selectedOperator = 1;
let queueHistory = [];
let operatorStatus = [];
let voiceEnabled = true;
let speechVolume = 0.7;
let recentCalls = [];

// Data operator
const operators = [
    { id: 1, name: "Operator 1", status: "active", currentQueue: 0 },
    { id: 2, name: "Operator 2", status: "active", currentQueue: 0 },
    { id: 3, name: "Operator 3", status: "active", currentQueue: 0 },
    { id: 4, name: "Operator 4", status: "inactive", currentQueue: 0 },
    { id: 5, name: "Operator 5", status: "active", currentQueue: 0 },
    { id: 6, name: "Operator 6", status: "active", currentQueue: 0 },
    { id: 7, name: "Operator 7", status: "inactive", currentQueue: 0 },
    { id: 8, name: "Operator 8", status: "active", currentQueue: 0 }
];

// Inisialisasi Web Speech API
const speechSynthesis = window.speechSynthesis;
let currentUtterance = null;

// Fungsi untuk menginisialisasi aplikasi
function initApp() {
    // Inisialisasi operator status
    operatorStatus = [...operators];
    
    // Setup operator grid
    setupOperatorGrid();
    
    // Setup status operator
    setupOperatorStatus();
    
    // Update tampilan antrian saat ini
    updateQueueDisplay();
    
    // Setup event listeners
    setupEventListeners();
    
    // Update info panggilan
    updateCallInfo();
    
    // Update statistik
    updateStats();
    
    // Update tanggal dan waktu
    updateDateTime();
    
    // Update riwayat pemanggilan
    updateRecentCalls();
    
    // Update waktu setiap detik
    setInterval(updateDateTime, 1000);
}

// Setup grid operator
function setupOperatorGrid() {
    const operatorGrid = document.getElementById('operatorGrid');
    operatorGrid.innerHTML = '';
    
    operators.forEach(operator => {
        const operatorBtn = document.createElement('div');
        operatorBtn.className = `operator-btn ${operator.id === selectedOperator ? 'selected' : ''}`;
        operatorBtn.dataset.id = operator.id;
        operatorBtn.innerHTML = `
            <div class="operator-name">${operator.name}</div>
            <div class="operator-status-indicator ${operator.status}">${operator.status === 'active' ? '✓' : '✗'}</div>
        `;
        
        operatorBtn.addEventListener('click', () => {
            selectOperator(operator.id);
        });
        
        operatorGrid.appendChild(operatorBtn);
    });
}

// Setup status operator
function setupOperatorStatus() {
    const statusGrid = document.getElementById('statusGrid');
    statusGrid.innerHTML = '';
    
    operatorStatus.forEach(operator => {
        const statusItem = document.createElement('div');
        statusItem.className = `status-item ${operator.status}`;
        statusItem.innerHTML = `
            <div class="status-name">${operator.name}</div>
            <div class="status-queue">${operator.currentQueue > 0 ? operator.currentQueue : '-'}</div>
            <div class="status-text">${operator.status === 'active' ? 'Aktif' : 'Nonaktif'}</div>
        `;
        
        statusGrid.appendChild(statusItem);
    });
}

// Pilih operator
function selectOperator(operatorId) {
    selectedOperator = operatorId;
    
    // Update tampilan operator grid
    const operatorButtons = document.querySelectorAll('.operator-btn');
    operatorButtons.forEach(btn => {
        btn.classList.remove('selected');
        if (parseInt(btn.dataset.id) === operatorId) {
            btn.classList.add('selected');
        }
    });
    
    // Update info panggilan
    updateCallInfo();
}

// Update tampilan antrian saat ini
function updateQueueDisplay() {
    document.getElementById('currentQueue').textContent = currentQueue;
    document.getElementById('queueNumber').value = currentQueue;
}

// Update info panggilan
function updateCallInfo() {
    const operator = operators.find(op => op.id === selectedOperator);
    document.getElementById('toCallQueue').textContent = currentQueue;
    document.getElementById('toCallOperator').textContent = operator.name;
}

// Update tanggal dan waktu
function updateDateTime() {
    const now = new Date();
    
    // Format tanggal: Senin, 15 Januari 2024
    const optionsDate = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = now.toLocaleDateString('id-ID', optionsDate);
    
    // Format waktu: 10:30:45
    const formattedTime = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    
    document.getElementById('currentDate').textContent = formattedDate;
    document.getElementById('currentTime').textContent = formattedTime;
}

// Setup event listeners
function setupEventListeners() {
    // Tombol sebelumnya
    document.getElementById('prevQueue').addEventListener('click', () => {
        if (currentQueue > 1) {
            currentQueue--;
            updateQueueDisplay();
            updateCallInfo();
        }
    });
    
    // Tombol selanjutnya
    document.getElementById('nextQueue').addEventListener('click', () => {
        currentQueue++;
        updateQueueDisplay();
        updateCallInfo();
    });
    
    // Input nomor antrian
    document.getElementById('queueNumber').addEventListener('change', (e) => {
        let value = parseInt(e.target.value);
        if (isNaN(value) || value < 1) value = 1;
        currentQueue = value;
        updateQueueDisplay();
        updateCallInfo();
    });
    
    // Tombol panggil antrian
    document.getElementById('callQueue').addEventListener('click', callQueue);
    
    // Tombol uji suara
    document.getElementById('testVoice').addEventListener('click', testVoice);
    
    // Tombol hentikan suara
    document.getElementById('stopVoice').addEventListener('click', stopVoice);
    
    // Slider volume
    document.getElementById('volumeSlider').addEventListener('input', (e) => {
        speechVolume = parseFloat(e.target.value);
        document.getElementById('volumeValue').textContent = `${Math.round(speechVolume * 100)}%`;
    });
}

// Fungsi panggil antrian
async function callQueue() {
    // Dapatkan operator yang dipilih
    const operator = operators.find(op => op.id === selectedOperator);
    
    // Perbarui operator status
    const operatorIndex = operatorStatus.findIndex(op => op.id === selectedOperator);
    if (operatorIndex !== -1) {
        operatorStatus[operatorIndex].currentQueue = currentQueue;
    }
    
    // Tambahkan ke riwayat
    const historyItem = {
        queueNumber: currentQueue,
        operatorName: operator.name,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        fullTime: new Date()
    };
    
    queueHistory.unshift(historyItem);
    recentCalls.unshift({...historyItem});
    
    // Batasi riwayat pemanggilan terakhir menjadi 5 item
    if (recentCalls.length > 5) {
        recentCalls = recentCalls.slice(0, 5);
    }
    
    // Update tampilan antrian saat ini
    document.getElementById('currentQueue').textContent = currentQueue;
    document.getElementById('currentOperator').textContent = `${operator.name}`;
    
    // Update riwayat antrian
    updateQueueHistory();
    
    // Update status operator
    setupOperatorStatus();
    
    // Update riwayat pemanggilan
    updateRecentCalls();
    
    // Mainkan suara panggilan bandara terlebih dahulu
    await playAirportSound();
    
    // Tunggu sebentar sebelum mengucapkan nomor antrian
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Ucapkan nomor antrian dalam bahasa Indonesia
    speakQueueCall(currentQueue, operator.name);
    
    // Update statistik
    updateStats();
    
    // Reset untuk antrian berikutnya
    currentQueue++;
    updateQueueDisplay();
    updateCallInfo();
}

// Mainkan suara panggilan bandara
function playAirportSound() {
    return new Promise((resolve) => {
        const audio = document.getElementById('airportSound');
        audio.currentTime = 0;
        audio.volume = speechVolume;
        
        audio.onended = resolve;
        audio.play().catch(() => {
            // Jika audio gagal diputar, lanjutkan saja
            resolve();
        });
    });
}

// Update riwayat antrian
function updateQueueHistory() {
    const historyList = document.getElementById('historyList');
    
    if (queueHistory.length === 0) {
        historyList.innerHTML = '<p class="empty-history">Belum ada riwayat antrian</p>';
        return;
    }
    
    historyList.innerHTML = '';
    
    // Tampilkan maksimal 10 riwayat terbaru
    const recentHistory = queueHistory.slice(0, 10);
    
    recentHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-number">Antrian ${item.queueNumber}</div>
            <div class="history-operator">${item.operatorName}</div>
            <div class="history-time">${item.time}</div>
        `;
        
        historyList.appendChild(historyItem);
    });
}

// Update riwayat pemanggilan di panel kontrol
function updateRecentCalls() {
    const recentCallsContainer = document.getElementById('recentCalls');
    
    if (recentCalls.length === 0) {
        recentCallsContainer.innerHTML = `
            <div class="call-item">
                <div class="call-number">-</div>
                <div class="call-operator">Belum ada panggilan</div>
                <div class="call-time">-</div>
            </div>
        `;
        return;
    }
    
    recentCallsContainer.innerHTML = '';
    
    recentCalls.forEach(item => {
        const callItem = document.createElement('div');
        callItem.className = 'call-item';
        callItem.innerHTML = `
            <div class="call-number">${item.queueNumber}</div>
            <div class="call-operator">${item.operatorName}</div>
            <div class="call-time">${item.time}</div>
        `;
        
        recentCallsContainer.appendChild(callItem);
    });
}

// Update statistik
function updateStats() {
    document.getElementById('totalCalled').textContent = queueHistory.length;
    document.getElementById('activeQueue').textContent = currentQueue - 1;
    
    // Update info panggilan terakhir
    if (queueHistory.length > 0) {
        const lastCall = queueHistory[0];
        const now = new Date();
        const lastCallTime = new Date(lastCall.fullTime);
        const diffMs = now - lastCallTime;
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        
        let timeText = "";
        if (diffMin > 0) {
            timeText = `${diffMin} menit yang lalu`;
        } else {
            timeText = `${diffSec} detik yang lalu`;
        }
        
        document.getElementById('lastCallInfo').textContent = `Panggilan terakhir: Antrian ${lastCall.queueNumber} ke ${lastCall.operatorName} (${timeText})`;
    }
}

// Fungsi untuk mengucapkan panggilan antrian DALAM BAHASA INDONESIA
function speakQueueCall(queueNumber, operatorName) {
    if (!voiceEnabled) return;
    
    // Hentikan ucapan sebelumnya jika ada
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
    }
    
    // Buat teks untuk diucapkan dalam bahasa Indonesia
    const text = `Perhatian, nomor antrian ${queueNumber}, silahkan menuju ke ${operatorName}. Terima kasih.`;
    
    // Buat utterance
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.9; // Lebih lambat untuk kejelasan
    utterance.pitch = 1.1; // Sedikit lebih tinggi untuk suara wanita
    utterance.volume = speechVolume;
    
    // Pilih suara wanita jika tersedia
    const voices = speechSynthesis.getVoices();
    let selectedVoice = null;
    
    // Cari suara wanita berbahasa Indonesia
    for (let voice of voices) {
        if (voice.lang.includes('id') || voice.lang.includes('ID')) {
            // Prioritaskan suara wanita
            if (voice.name.toLowerCase().includes('female') || 
                voice.name.toLowerCase().includes('perempuan') ||
                voice.name.toLowerCase().includes('wanita')) {
                selectedVoice = voice;
                break;
            }
        }
    }
    
    // Jika tidak menemukan suara wanita Indonesia, cari suara Indonesia apa saja
    if (!selectedVoice) {
        for (let voice of voices) {
            if (voice.lang.includes('id') || voice.lang.includes('ID')) {
                selectedVoice = voice;
                break;
            }
        }
    }
    
    // Jika masih tidak ada, gunakan suara default
    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }
    
    // Simpan utterance saat ini
    currentUtterance = utterance;
    
    // Event ketika selesai berbicara
    utterance.onend = () => {
        currentUtterance = null;
    };
    
    // Mulai berbicara
    speechSynthesis.speak(utterance);
}

// Uji suara dengan bahasa Indonesia
function testVoice() {
    const testText = "Ini adalah uji suara sistem antrian ruang pameran. Nomor antrian 1, silahkan menuju ke Operator 1.";
    
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(testText);
    utterance.lang = 'id-ID';
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    utterance.volume = speechVolume;
    
    // Pilih suara wanita jika tersedia
    const voices = speechSynthesis.getVoices();
    let selectedVoice = null;
    
    for (let voice of voices) {
        if (voice.lang.includes('id') || voice.lang.includes('ID')) {
            if (voice.name.toLowerCase().includes('female') || 
                voice.name.toLowerCase().includes('perempuan') ||
                voice.name.toLowerCase().includes('wanita')) {
                selectedVoice = voice;
                break;
            }
        }
    }
    
    if (!selectedVoice) {
        for (let voice of voices) {
            if (voice.lang.includes('id') || voice.lang.includes('ID')) {
                selectedVoice = voice;
                break;
            }
        }
    }
    
    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }
    
    speechSynthesis.speak(utterance);
}

// Hentikan suara
function stopVoice() {
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
    }
    
    // Juga hentikan audio jika sedang diputar
    const airportAudio = document.getElementById('airportSound');
    if (!airportAudio.paused) {
        airportAudio.pause();
        airportAudio.currentTime = 0;
    }
}

// Inisialisasi aplikasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', initApp);

// Dapatkan daftar suara saat tersedia
if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = () => {
        // Suara sudah tersedia, tidak perlu melakukan apa-apa
    };
}