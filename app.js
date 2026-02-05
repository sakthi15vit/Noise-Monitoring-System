document.addEventListener("DOMContentLoaded", function() {
    // DOM Elements
    const navButtons = {
        dashboard: document.getElementById('dashboardBtn'),
        analytics: document.getElementById('analyticsBtn'),
        alerts: document.getElementById('alertsBtn'),
        settings: document.getElementById('settingsBtn')
    };
    
    const views = {
        dashboard: document.getElementById('dashboardView'),
        analytics: document.getElementById('analyticsView')
    };
    
    const controlButtons = {
        mute: document.getElementById('muteBtn'),
        calibrate: document.getElementById('calibrateBtn'),
        fullscreen: document.getElementById('fullscreenBtn'),
        backToDashboard: document.getElementById('backToDashboardBtn'),
        dayView: document.getElementById('dayViewBtn'),
        weekView: document.getElementById('weekViewBtn'),
        monthView: document.getElementById('monthViewBtn')
    };
    
    // Firebase Configuration
    const firebaseConfig = {
        apiKey: "AIzaSyDFBgc72cbgx9h8ShGT3Io6u9nZRgFjqe0",
        authDomain: "noisemonitor-c886c.firebaseapp.com",
        databaseURL: "https://noisemonitor-c886c-default-rtdb.firebaseio.com",
        projectId: "noisemonitor-c886c",
        storageBucket: "noisemonitor-c886c.appspot.com",
        messagingSenderId: "324453456511",
        appId: "1:324453456511:web:21145babc07da981813d4a",
        measurementId: "G-XH248W1H85"
    };

    // Initialize Firebase
    firebase.initializeApp(firebaseConfig);
    const db = firebase.database();
    
    // App State
    const appState = {
        isMuted: false,
        currentView: 'dashboard',
        chartRange: 'day',
        lastNoiseLevel: null
    };
    
    // Initialize Chart
    const ctx = document.getElementById('noiseChart').getContext('2d');
    const noiseChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Noise Level (dB)',
                data: [],
                borderColor: '#3498DB',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 120,
                    grid: {
                        color: 'rgba(0,0,0,0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            }
        }
    });
    
    // Store last 20 readings for the chart
    const maxDataPoints = 20;
    let noiseHistory = [];
    let timeHistory = [];
    
    // Navigation Functions
    function switchView(view) {
        // Hide all views
        Object.values(views).forEach(v => v.style.display = 'none');
        
        // Show selected view
        views[view].style.display = 'block';
        appState.currentView = view;
        
        // Update active nav button
        Object.values(navButtons).forEach(btn => btn.classList.remove('active'));
        if (navButtons[`${view}Btn`]) {
            navButtons[`${view}Btn`].classList.add('active');
        }
    }
    
    // Button Event Listeners
    navButtons.dashboard.addEventListener('click', (e) => {
        e.preventDefault();
        switchView('dashboard');
    });
    
    navButtons.analytics.addEventListener('click', (e) => {
        e.preventDefault();
        switchView('analytics');
    });
    
    controlButtons.backToDashboard.addEventListener('click', () => {
        switchView('dashboard');
    });
    
    controlButtons.mute.addEventListener('click', () => {
        appState.isMuted = !appState.isMuted;
        controlButtons.mute.innerHTML = appState.isMuted ? 
            '<i class="fas fa-volume-up"></i> Unmute Alerts' : 
            '<i class="fas fa-volume-mute"></i> Mute Alerts';
        controlButtons.mute.classList.toggle('btn-muted', appState.isMuted);
        
        // Show notification
        showNotification(appState.isMuted ? 'Alerts muted' : 'Alerts unmuted');
    });
    
    controlButtons.calibrate.addEventListener('click', () => {
        showNotification('Calibration started...');
        // In a real app, this would trigger calibration logic
        setTimeout(() => {
            showNotification('Calibration complete!');
        }, 2000);
    });
    
    controlButtons.fullscreen.addEventListener('click', toggleFullscreen);
    
    // Chart range buttons
    controlButtons.dayView.addEventListener('click', () => setChartRange('day'));
    controlButtons.weekView.addEventListener('click', () => setChartRange('week'));
    controlButtons.monthView.addEventListener('click', () => setChartRange('month'));
    
    function setChartRange(range) {
        appState.chartRange = range;
        
        // Update active button
        controlButtons.dayView.classList.remove('active');
        controlButtons.weekView.classList.remove('active');
        controlButtons.monthView.classList.remove('active');
        
        const activeBtn = controlButtons[`${range}ViewBtn`];
        if (activeBtn) activeBtn.classList.add('active');
        
        // In a real app, this would fetch different time range data
        showNotification(`Showing ${range} view`);
    }
    
    // Notification system
    function showNotification(message) {
        if (appState.isMuted) return;
        
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.innerHTML = `<i class="fas fa-info-circle"></i> ${message}`;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }
    
    // Fullscreen functionality
    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                showNotification(`Fullscreen failed: ${err.message}`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }
    
    // Listen for noise level updates
    db.ref("/noise_data/last_noise_level").on("value", function(snapshot) {
        if (snapshot.exists()) {
            const noiseLevel = Math.round(snapshot.val());
            const now = new Date();
            const timeString = now.toLocaleTimeString();
            
            // Update display
            document.getElementById("noiseLevel").innerHTML = `${noiseLevel}<span class="unit">dB</span>`;
            
            // Calculate needle position (0-100% = -90deg to +90deg)
            const rotation = -90 + (Math.min(noiseLevel, 100) / 100) * 180;
            document.getElementById("needle").style.transform = `translateX(-50%) rotate(${rotation}deg)`;
            
            // Update gauge fill
            const gaugeFill = document.getElementById("gaugeFill");
            const fillHeight = (Math.min(noiseLevel, 100) / 100) * 100;
            gaugeFill.style.height = `${fillHeight}%`;
            
            // Set color based on noise level
            let statusClass, statusText, iconClass;
            if (noiseLevel < 50) {
                statusClass = "safe";
                statusText = "Safe Zone";
                iconClass = "fa-check-circle";
                gaugeFill.style.backgroundColor = "var(--safe-color)";
            } else if (noiseLevel < 80) {
                statusClass = "moderate";
                statusText = "Moderate Noise";
                iconClass = "fa-exclamation-triangle";
                gaugeFill.style.backgroundColor = "var(--moderate-color)";
            } else {
                statusClass = "danger";
                statusText = "High Noise Alert!";
                iconClass = "fa-exclamation-circle";
                gaugeFill.style.backgroundColor = "var(--danger-color)";
            }
            
            // Update status
            const alertMsg = document.getElementById("alertMessage");
            alertMsg.className = `status ${statusClass}`;
            alertMsg.innerHTML = `<i class="fas ${iconClass}"></i> ${statusText}`;
            
            // Update timestamp
            document.getElementById("lastUpdated").textContent = `Last updated: ${timeString}`;
            
            // Play alert sound if level changed significantly
            if (appState.lastNoiseLevel && !appState.isMuted) {
                const diff = Math.abs(noiseLevel - appState.lastNoiseLevel);
                if (diff > 10 && (noiseLevel >= 80 || appState.lastNoiseLevel >= 80)) {
                    playAlertSound(noiseLevel >= 80);
                }
            }
            
            appState.lastNoiseLevel = noiseLevel;
            
            // Update chart data
            noiseHistory.push(noiseLevel);
            timeHistory.push(timeString);
            
            if (noiseHistory.length > maxDataPoints) {
                noiseHistory.shift();
                timeHistory.shift();
            }
            
            noiseChart.data.labels = timeHistory;
            noiseChart.data.datasets[0].data = noiseHistory;
            noiseChart.update();
        }
    });
    
    // Alert sound function
    function playAlertSound(isDanger) {
        const audio = new Audio(isDanger ? 
            'https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3' : 
            'https://assets.mixkit.co/sfx/preview/mixkit-warning-alarm-buzzer-991.mp3');
        audio.volume = 0.3;
        audio.play().catch(e => console.log("Audio playback prevented:", e));
    }
    
    // Simulate system status changes
    setInterval(() => {
        const statuses = ["Operational", "Connected", "Monitoring"];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        document.getElementById("systemStatus").textContent = randomStatus;
    }, 5000);
    
    // Initialize the app
    switchView('dashboard');
});