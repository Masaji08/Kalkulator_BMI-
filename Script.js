document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const calculateBtn = document.getElementById('calculate-btn');
    const resetBtn = document.getElementById('reset-btn');
    const clearHistoryBtn = document.getElementById('clear-history');
    const themeToggle = document.getElementById('theme-toggle');
    const ageInput = document.getElementById('age');
    const ageSlider = document.getElementById('age-slider');
    const weightInput = document.getElementById('weight');
    const weightSlider = document.getElementById('weight-slider');
    const heightInput = document.getElementById('height');
    const heightSlider = document.getElementById('height-slider');
    const genderBtns = document.querySelectorAll('.gender-btn');
    const bmiValue = document.querySelector('.bmi-value');
    const bmiCategory = document.querySelector('.bmi-category');
    const meterIndicator = document.getElementById('meter-indicator');
    const recommendation = document.getElementById('recommendation');
    const historyList = document.getElementById('history-list');

    // Variables
    let currentGender = 'male';
    let history = JSON.parse(localStorage.getItem('bmiHistory')) || [];

    // Initialize
    updateHistoryList();
    syncSlidersAndInputs();
    
    // Load theme preference
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }

    // Event Listeners
    calculateBtn.addEventListener('click', calculateBMI);
    resetBtn.addEventListener('click', resetForm);
    clearHistoryBtn.addEventListener('click', clearHistory);
    themeToggle.addEventListener('click', toggleTheme);

    // Gender selection
    genderBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            genderBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentGender = this.dataset.gender;
        });
    });

    // Sync sliders with inputs
    ageInput.addEventListener('input', () => {
        ageSlider.value = ageInput.value;
    });
    ageSlider.addEventListener('input', () => {
        ageInput.value = ageSlider.value;
    });

    weightInput.addEventListener('input', () => {
        weightSlider.value = weightInput.value;
    });
    weightSlider.addEventListener('input', () => {
        weightInput.value = weightSlider.value;
    });

    heightInput.addEventListener('input', () => {
        heightSlider.value = heightInput.value;
    });
    heightSlider.addEventListener('input', () => {
        heightInput.value = heightSlider.value;
    });

    // Functions
    function calculateBMI() {
        const weight = parseFloat(weightInput.value);
        const height = parseFloat(heightInput.value);
        const age = parseInt(ageInput.value);

        // Validasi input
        if (!weight || !height || weight <= 0 || height <= 0) {
            alert('Masukkan data yang valid!');
            return;
        }

        if (height > 300) {
            alert('Tinggi badan terlalu tinggi. Pastikan Anda memasukkan dalam satuan cm.');
            return;
        }

        // Konversi cm ke meter
        const heightInMeters = height / 100;
        
        // Rumus BMI Global: weight (kg) / (height (m) * height (m))
        const bmi = weight / (heightInMeters * heightInMeters);
        const roundedBMI = bmi.toFixed(1);

        // Update display
        bmiValue.textContent = roundedBMI;
        
        // Get category
        const category = getBMICategory(roundedBMI);
        bmiCategory.textContent = category.name;
        bmiCategory.className = 'bmi-category ' + category.class;
        
        // Update meter indicator
        updateMeterIndicator(roundedBMI);
        
        // Show recommendation
        showRecommendation(roundedBMI, category, age, currentGender);
        
        // Add to history
        addToHistory(roundedBMI, category.name, weight, height, age);
    }

    function getBMICategory(bmi) {
        bmi = parseFloat(bmi);
        if (bmi < 18.5) {
            return { name: 'Kurus (Underweight)', class: 'underweight' };
        } else if (bmi < 25) {
            return { name: 'Normal (Ideal)', class: 'normal' };
        } else if (bmi < 30) {
            return { name: 'Gemuk (Overweight)', class: 'overweight' };
        } else {
            return { name: 'Obesitas', class: 'obese' };
        }
    }

    function updateMeterIndicator(bmi) {
        // BMI range: 15-40
        const minBMI = 15;
        const maxBMI = 40;
        
        // Clamp BMI value
        let clampedBMI = Math.max(minBMI, Math.min(bmi, maxBMI));
        
        // Calculate position (0% to 100%)
        const position = ((clampedBMI - minBMI) / (maxBMI - minBMI)) * 100;
        
        // Update indicator position
        meterIndicator.style.left = `${position}%`;
    }

    function showRecommendation(bmi, category, age, gender) {
        let recommendations = '';
        
        if (category.class === 'underweight') {
            recommendations = `
                <p><strong>📈 Tips untuk menambah berat badan:</strong></p>
                <ul>
                    <li>Tingkatkan asupan kalori dengan makanan bergizi</li>
                    <li>Konsumsi protein lebih banyak (daging, telur, susu)</li>
                    <li>Olahraga angkat beban untuk membentuk otot</li>
                    <li>Makan lebih sering (5-6 kali sehari dalam porsi kecil)</li>
                </ul>
            `;
        } else if (category.class === 'normal') {
            recommendations = `
                <p><strong>✅ Berat badan Anda ideal!</strong></p>
                <ul>
                    <li>Pertahankan pola makan seimbang</li>
                    <li>Lakukan olahraga 3-4 kali per minggu</li>
                    <li>Monitor berat badan secara berkala</li>
                    <li>Tetap terhidrasi dengan minum 2L air per hari</li>
                </ul>
            `;
        } else if (category.class === 'overweight') {
            recommendations = `
                <p><strong>⚖️ Tips untuk mengurangi berat badan:</strong></p>
                <ul>
                    <li>Kurangi asupan gula dan lemak jenuh</li>
                    <li>Tingkatkan konsumsi sayur dan buah</li>
                    <li>Olahraga kardio 30 menit, 5x seminggu</li>
                    <li>Kontrol porsi makan dengan piring sehat</li>
                </ul>
            `;
        } else {
            recommendations = `
                <p><strong>⚠️ Disarankan konsultasi dengan dokter:</strong></p>
                <ul>
                    <li>Buat program diet dengan ahli gizi</li>
                    <li>Mulai dengan olahraga ringan secara konsisten</li>
                    <li>Monitor tekanan darah dan gula darah</li>
                    <li>Pertimbangkan konseling pola makan</li>
                </ul>
            `;
        }

        // Add gender and age specific tips
        recommendations += `
            <div class="personal-tips">
                <p><strong>💡 Tips personal (${gender === 'male' ? 'Pria' : 'Wanita'} ${age} tahun):</strong></p>
                <p>${getAgeGenderTips(age, gender)}</p>
            </div>
        `;

        recommendation.innerHTML = `<h3><i class="fas fa-lightbulb"></i> Rekomendasi</h3>${recommendations}`;
        recommendation.classList.add('fade-in');
    }

    function getAgeGenderTips(age, gender) {
        if (age < 20) {
            return gender === 'male' 
                ? "Fokus pada nutrisi tinggi protein untuk pertumbuhan otot optimal."
                : "Pastikan asupan kalsium cukup untuk perkembangan tulang yang sehat.";
        }
        if (age >= 20 && age < 40) {
            return gender === 'male'
                ? "Pertahankan massa otot dengan latihan kekuatan dan protein cukup."
                : "Perhatikan asupan zat besi dan vitamin D untuk energi optimal.";
        }
        if (age >= 40 && age < 60) {
            return gender === 'male'
                ? "Monitor tekanan darah dan kolesterol, kurangi makanan tinggi garam."
                : "Tingkatkan asupan kalsium untuk kesehatan tulang dan sendi.";
        }
        if (age >= 60) {
            return gender === 'male'
                ? "Prioritaskan kesehatan prostat dan jantung dengan check-up rutin."
                : "Perhatikan kepadatan tulang dan asupan vitamin D yang cukup.";
        }
        
        return "Konsultasi dengan dokter untuk rekomendasi yang lebih personal.";
    }

    function addToHistory(bmi, category, weight, height, age) {
        const now = new Date();
        const historyItem = {
            id: Date.now(),
            date: now.toLocaleDateString('id-ID'),
            time: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            bmi: parseFloat(bmi),
            category: category,
            weight: weight,
            height: height,
            age: age,
            gender: currentGender
        };

        history.unshift(historyItem);
        if (history.length > 10) history.pop(); // Keep only last 10 entries
        
        localStorage.setItem('bmiHistory', JSON.stringify(history));
        updateHistoryList();
    }

    function updateHistoryList() {
        if (history.length === 0) {
            historyList.innerHTML = '<p class="empty-history">Belum ada riwayat perhitungan</p>';
            return;
        }

        historyList.innerHTML = history.map(item => `
            <div class="history-item fade-in">
                <div>
                    <strong>${item.date} ${item.time}</strong><br>
                    <small>${item.gender === 'male' ? '♂' : '♀'} ${item.age} thn • ${item.weight} kg • ${item.height} cm</small>
                </div>
                <div style="text-align: right;">
                    <strong class="${getBMICategory(item.bmi).class}">${item.bmi}</strong><br>
                    <small>${item.category}</small>
                </div>
            </div>
        `).join('');
    }

    function clearHistory() {
        if (confirm('Hapus semua riwayat?')) {
            history = [];
            localStorage.removeItem('bmiHistory');
            updateHistoryList();
        }
    }

    function resetForm() {
        ageInput.value = 25;
        weightInput.value = 70;
        heightInput.value = 170;
        
        syncSlidersAndInputs();
        
        bmiValue.textContent = '--';
        bmiCategory.textContent = 'Masukkan data Anda';
        bmiCategory.className = 'bmi-category';
        
        meterIndicator.style.left = '0%';
        
        recommendation.innerHTML = `
            <h3><i class="fas fa-lightbulb"></i> Rekomendasi</h3>
            <p>Silakan masukkan data untuk melihat rekomendasi kesehatan personal.</p>
        `;
    }

    function syncSlidersAndInputs() {
        ageSlider.value = ageInput.value;
        weightSlider.value = weightInput.value;
        heightSlider.value = heightInput.value;
    }

    function toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    }

    // Initial calculation on load
    calculateBMI();
});