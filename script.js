// Data awal antrian dispensasi
let dispensations = [
    { id: 1, queueNumber: 1, name: "Ahmad Fauzi", class: "XII IPA 1", type: "Izin Sakit", time: "3 jam pelajaran", operator: "1" },
    { id: 2, queueNumber: 2, name: "Siti Rahayu", class: "XI IPS 2", type: "Izin Keluar Sekolah", time: "2 jam pelajaran", operator: "2" },
    { id: 3, queueNumber: 3, name: "Budi Santoso", class: "X MIPA 3", type: "Izin Tidak Mengikuti Pelajaran", time: "1 jam pelajaran", operator: "3" },
    { id: 4, queueNumber: 4, name: "Dewi Lestari", class: "XII IPS 1", type: "Izin Pulang Lebih Awal", time: "2 jam pelajaran", operator: "4" },
    { id: 5, queueNumber: 5, name: "Rizki Maulana", class: "XI IPA 2", type: "Izin Telat Datang", time: "1 jam pelajaran", operator: "5" }
];

// Data operator
const operators = {
    "1": "Bu Sari",
    "2": "Pak Budi",
    "3": "Bu Rina",
    "4": "Pak Joko",
    "5": "Bu Dewi",
    "6": "Pak Agus",
    "7": "Bu Lina",
    "8": "Pak Hendra"
};

// Variabel global
let currentQueueIndex = 0;
let isCalling = false;
let speechSynthesis = window.speechSynthesis;

// Inisialisasi aplikasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    // Set waktu dan tanggal
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    // Load data antrian
    renderTable();
    renderWaitingQueue();
    
    // Set event listener untuk tombol
    document.getElementById('addBtn').addEventListener('click', addDispensation);
    document.getElementById('clearBtn').addEventListener('click', clearForm);
    document.getElementById('callBtn').addEventListener('click', callQueue);
    document.getElementById('nextBtn').addEventListener('click', nextQueue);
    
    // Event listener untuk volume
    document.getElementById('volume').addEventListener('input', updateVolume);
    
    // Event listener untuk tekan enter pada form
    document.getElementById('queueNumber').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addDispensation();
    });
    
    // Tampilkan data pertama sebagai antrian saat ini
    if (dispensations.length > 0) {
        updateCurrentQueueDisplay(dispensations[0]);
    }
});

// Fungsi untuk update tanggal dan waktu
function updateDateTime() {
    const now = new Date();
    const dateElement = document.getElementById('date');
    const timeElement = document.getElementById('time');
    
    // Format tanggal: Senin, 25 Desember 2023
    const optionsDate = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = now.toLocaleDateString('id-ID', optionsDate);
    
    // Format waktu: 14:30:45
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const formattedTime = `${hours}:${minutes}:${seconds}`;
    
    dateElement.textContent = formattedDate;
    timeElement.textContent = formattedTime;
}

// Fungsi untuk merender tabel data
function renderTable() {
    const tableBody = document.getElementById('tableBody');
    tableBody.innerHTML = '';
    
    if (dispensations.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px;">Tidak ada data dispensasi</td></tr>';
        return;
    }
    
    // Sort berdasarkan nomor antrian
    dispensations.sort((a, b) => a.queueNumber - b.queueNumber);
    
    dispensations.forEach(dispensation => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${dispensation.queueNumber}</td>
            <td>${dispensation.name}</td>
            <td>${dispensation.class}</td>
            <td>${dispensation.type}</td>
            <td>${dispensation.time}</td>
            <td>${operators[dispensation.operator]}</td>
            <td class="action-btns">
                <button class="action-btn call" onclick="callSpecificQueue(${dispensation.id})">
                    <i class="fas fa-bullhorn"></i> Panggil
                </button>
                <button class="action-btn delete" onclick="deleteDispensation(${dispensation.id})">
                    <i class="fas fa-trash-alt"></i> Hapus
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Fungsi untuk merender daftar antrian menunggu
function renderWaitingQueue() {
    const waitingQueue = document.getElementById('waitingQueue');
    waitingQueue.innerHTML = '';
    
    // Filter antrian yang belum dipanggil
    const waitingList = dispensations.filter(d => d.queueNumber > currentQueueIndex);
    
    if (waitingList.length === 0) {
        waitingQueue.innerHTML = '<div class="queue-item" style="justify-content: center;">Tidak ada antrian menunggu</div>';
        return;
    }
    
    // Sort berdasarkan nomor antrian
    waitingList.sort((a, b) => a.queueNumber - b.queueNumber);
    
    waitingList.forEach(dispensation => {
        const queueItem = document.createElement('div');
        queueItem.className = 'queue-item';
        queueItem.innerHTML = `
            <div class="queue-item-number">${dispensation.queueNumber}</div>
            <div class="queue-item-info">
                <div class="queue-item-name">${dispensation.name}</div>
                <div class="queue-item-class">${dispensation.class}</div>
            </div>
            <div class="queue-item-type">${dispensation.type}</div>
        `;
        waitingQueue.appendChild(queueItem);
    });
}

// Fungsi untuk menambahkan data dispensasi
function addDispensation() {
    const name = document.getElementById('studentName').value.trim();
    const studentClass = document.getElementById('studentClass').value.trim();
    const type = document.getElementById('dispensationType').value;
    const time = document.getElementById('dispensationTime').value.trim();
    const queueNumber = parseInt(document.getElementById('queueNumber').value);
    const operator = document.getElementById('operator').value;
    
    // Validasi input
    if (!name || !studentClass || !time || !queueNumber) {
        alert('Harap isi semua field yang diperlukan!');
        return;
    }
    
    // Cek apakah nomor antrian sudah digunakan
    if (dispensations.some(d => d.queueNumber === queueNumber)) {
        alert(`Nomor antrian ${queueNumber} sudah digunakan!`);
        return;
    }
    
    // Tambahkan data baru
    const newDispensation = {
        id: Date.now(), // ID unik berdasarkan timestamp
        queueNumber,
        name,
        class: studentClass,
        type,
        time,
        operator
    };
    
    dispensations.push(newDispensation);
    
    // Update tampilan
    renderTable();
    renderWaitingQueue();
    
    // Reset form
    clearForm();
    
    // Jika ini adalah antrian pertama, update tampilan antrian saat ini
    if (dispensations.length === 1) {
        updateCurrentQueueDisplay(newDispensation);
    }
    
    // Tampilkan pesan sukses
    document.getElementById('announcementText').textContent = `Data ${name} berhasil ditambahkan ke antrian ${queueNumber}`;
}

// Fungsi untuk menghapus data dispensasi
function deleteDispensation(id) {
    if (confirm('Apakah Anda yakin ingin menghapus data ini?')) {
        const index = dispensations.findIndex(d => d.id === id);
        if (index !== -1) {
            // Jika data yang dihapus adalah antrian saat ini, pindah ke antrian berikutnya
            const deletedQueueNumber = dispensations[index].queueNumber;
            dispensations.splice(index, 1);
            
            // Update tampilan
            renderTable();
            renderWaitingQueue();
            
            // Update antrian saat ini jika perlu
            if (dispensations.length > 0) {
                // Cari antrian dengan nomor terkecil
                const nextQueue = dispensations.reduce((prev, curr) => 
                    prev.queueNumber < curr.queueNumber ? prev : curr
                );
                
                if (nextQueue.queueNumber <= currentQueueIndex || deletedQueueNumber === currentQueueIndex) {
                    updateCurrentQueueDisplay(nextQueue);
                    currentQueueIndex = nextQueue.queueNumber;
                }
            } else {
                // Reset tampilan jika tidak ada data
                resetCurrentQueueDisplay();
            }
            
            document.getElementById('announcementText').textContent = 'Data berhasil dihapus';
        }
    }
}

// Fungsi untuk memanggil antrian tertentu
function callSpecificQueue(id) {
    const dispensation = dispensations.find(d => d.id === id);
    if (dispensation) {
        updateCurrentQueueDisplay(dispensation);
        currentQueueIndex = dispensation.queueNumber;
        callQueue();
    }
}

// Fungsi untuk memanggil antrian saat ini dengan suara
function callQueue() {
    if (isCalling || dispensations.length === 0) return;
    
    const currentDispensation = dispensations.find(d => d.queueNumber === currentQueueIndex);
    if (!currentDispensation) return;
    
    isCalling = true;
    document.getElementById('announcementText').textContent = 'Memanggil siswa...';
    document.getElementById('callBtn').disabled = true;
    
    // Mainkan suara pengumuman bandara terlebih dahulu
    const announcementSound = document.getElementById('announcementSound');
    announcementSound.volume = document.getElementById('volume').value;
    
    announcementSound.play();
    
    // Setelah suara pengumuman selesai, ucapkan panggilan
    announcementSound.onended = function() {
        speakAnnouncement(currentDispensation);
    };
}

// Fungsi untuk mengucapkan panggilan dengan Web Speech API
function speakAnnouncement(dispensation) {
    // Cek dukungan browser
    if (!speechSynthesis) {
        alert('Browser Anda tidak mendukung Text-to-Speech. Silakan gunakan browser modern seperti Chrome atau Edge.');
        resetCallButton();
        return;
    }
    
    // Hentikan ucapan sebelumnya jika ada
    speechSynthesis.cancel();
    
    const operatorName = operators[dispensation.operator];
    
    // Buat teks yang akan diucapkan dalam bahasa Indonesia
    const announcementText = `
        Panggilan untuk dispensasi. 
        Nomor antrian ${dispensation.queueNumber}. 
        Atas nama ${dispensation.name}. 
        Dari kelas ${dispensation.class}. 
        Dengan jenis dispensasi ${dispensation.type}. 
        Silakan menuju ke operator ${operatorName}. 
        Terima kasih.
    `;
    
    // Buat objek SpeechSynthesisUtterance
    const utterance = new SpeechSynthesisUtterance(announcementText);
    
    // Set bahasa Indonesia
    utterance.lang = 'id-ID';
    
    // Set suara wanita jika tersedia
    const voices = speechSynthesis.getVoices();
    const femaleVoice = voices.find(voice => 
        voice.lang.startsWith('id') && voice.name.toLowerCase().includes('female')
    ) || voices.find(voice => voice.lang.startsWith('id'));
    
    if (femaleVoice) {
        utterance.voice = femaleVoice;
    }
    
    // Set volume
    utterance.volume = document.getElementById('volume').value;
    
    // Atur kecepatan dan nada suara
    utterance.rate = 0.9; // Sedikit lebih lambat untuk kejelasan
    utterance.pitch = 1.1; // Sedikit lebih tinggi untuk suara wanita
    
    // Event ketika selesai berbicara
    utterance.onend = function() {
        resetCallButton();
        document.getElementById('announcementText').textContent = `Siswa ${dispensation.name} telah dipanggil`;
    };
    
    // Event jika terjadi error
    utterance.onerror = function(event) {
        console.error('Error dalam speech synthesis:', event);
        resetCallButton();
        document.getElementById('announcementText').textContent = 'Terjadi kesalahan saat memanggil';
    };
    
    // Mulai berbicara
    speechSynthesis.speak(utterance);
}

// Fungsi untuk reset tombol panggil
function resetCallButton() {
    isCalling = false;
    document.getElementById('callBtn').disabled = false;
}

// Fungsi untuk pindah ke antrian berikutnya
function nextQueue() {
    if (dispensations.length === 0) return;
    
    // Cari antrian dengan nomor lebih besar dari currentQueueIndex
    const nextQueue = dispensations
        .filter(d => d.queueNumber > currentQueueIndex)
        .sort((a, b) => a.queueNumber - b.queueNumber)[0];
    
    if (nextQueue) {
        updateCurrentQueueDisplay(nextQueue);
        currentQueueIndex = nextQueue.queueNumber;
        document.getElementById('announcementText').textContent = `Beralih ke antrian ${nextQueue.queueNumber}`;
    } else {
        // Jika tidak ada antrian berikutnya, kembali ke antrian pertama
        const firstQueue = dispensations.reduce((prev, curr) => 
            prev.queueNumber < curr.queueNumber ? prev : curr
        );
        
        updateCurrentQueueDisplay(firstQueue);
        currentQueueIndex = firstQueue.queueNumber;
        document.getElementById('announcementText').textContent = `Kembali ke antrian ${firstQueue.queueNumber}`;
    }
    
    renderWaitingQueue();
}

// Fungsi untuk update tampilan antrian saat ini
function updateCurrentQueueDisplay(dispensation) {
    document.getElementById('currentQueueNumber').textContent = dispensation.queueNumber;
    document.getElementById('currentStudentName').textContent = `Nama: ${dispensation.name}`;
    document.getElementById('currentStudentClass').textContent = `Kelas: ${dispensation.class}`;
    document.getElementById('currentDispensationType').textContent = `Jenis: ${dispensation.type}`;
    document.getElementById('currentOperator').textContent = `Operator: ${operators[dispensation.operator]}`;
    
    currentQueueIndex = dispensation.queueNumber;
}

// Fungsi untuk reset tampilan antrian saat ini
function resetCurrentQueueDisplay() {
    document.getElementById('currentQueueNumber').textContent = '--';
    document.getElementById('currentStudentName').textContent = 'Nama: -';
    document.getElementById('currentStudentClass').textContent = 'Kelas: -';
    document.getElementById('currentDispensationType').textContent = 'Jenis: -';
    document.getElementById('currentOperator').textContent = 'Operator: -';
    
    currentQueueIndex = 0;
}

// Fungsi untuk update volume
function updateVolume() {
    const volumeValue = document.getElementById('volume').value;
    const percentage = Math.round(volumeValue * 100);
    document.getElementById('volumeValue').textContent = `${percentage}%`;
}

// Fungsi untuk membersihkan form
function clearForm() {
    document.getElementById('studentName').value = '';
    document.getElementById('studentClass').value = '';
    document.getElementById('dispensationTime').value = '';
    document.getElementById('queueNumber').value = '';
    document.getElementById('studentName').focus();
}