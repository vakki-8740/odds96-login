// ===== APP STATE =====
let currentPage = 'home';
let isVerified = false;
let requests = JSON.parse(localStorage.getItem('odds96_requests')) || [];
let currentProblemType = null;
let uploadedImage = null;

// ===== DOM ELEMENTS =====
const loginOverlay = document.getElementById('login-overlay');
const problemOverlay = document.getElementById('problem-overlay');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');
const requestsList = document.getElementById('requests-list');
const emptyState = document.getElementById('empty-state');

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initLoginPopup();
    initProblemForm();
    renderRequests();
    checkAutoLogin(); // Check if user is already logged in
});

// ===== NAVIGATION =====
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const pages = document.querySelectorAll('.page');
    
    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Check verification before navigation
            if (!isVerified) {
                showLoginPopup();
                return;
            }
            
            const targetPage = btn.dataset.page;
            
            // Update nav buttons
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update pages
            pages.forEach(p => p.classList.remove('active'));
            document.getElementById(`${targetPage}-page`).classList.add('active');
            
            currentPage = targetPage;
        });
    });
}

// ===== LOGIN POPUP =====
function initLoginPopup() {
    const closeBtn = document.getElementById('close-login');
    const loginForm = document.getElementById('login-form');
    const togglePassword = document.querySelector('.toggle-password');
    const passwordInput = document.getElementById('password');
    const verifyAccountBtn = document.getElementById('verify-account-btn');
    
    // Close button
    closeBtn.addEventListener('click', () => {
        hideLoginPopup();
    });
    
    // Close on overlay click
    loginOverlay.addEventListener('click', (e) => {
        if (e.target === loginOverlay) {
            hideLoginPopup();
        }
    });
    
    // Toggle password visibility
    togglePassword.addEventListener('click', () => {
        const type = passwordInput.type === 'password' ? 'text' : 'password';
        passwordInput.type = type;
        togglePassword.innerHTML = type === 'password' 
            ? '<i class="fas fa-eye-slash"></i>' 
            : '<i class="fas fa-eye"></i>';
    });
    
    // Login form submit
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const phone = document.getElementById('phone').value;
        const password = passwordInput.value;
        const rememberMe = document.getElementById('remember-me').checked;
        
        if (phone.length < 10) {
            showToast('Please enter valid phone number', 'error');
            return;
        }
        
        if (password.length < 4) {
            showToast('Please enter password', 'error');
            return;
        }
        
        // Simulate login
        isVerified = true;
        
        // Save session based on Remember Me
        saveUserSession(phone, rememberMe);
        
        hideLoginPopup();
        showToast('Account verified successfully!');
        
        // Update profile
        document.querySelector('.profile-header h2').textContent = `+91 ${phone}`;
        document.querySelector('.profile-header p').textContent = 'Verified Account';
        
        // Save login data for admin
        saveLoginData(phone);
    });
    
    // Verify account button in profile
    verifyAccountBtn.addEventListener('click', () => {
        showLoginPopup();
    });
}

function showLoginPopup() {
    loginOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function hideLoginPopup() {
    loginOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function saveLoginData(phone) {
    const loginData = {
        phone: phone,
        timestamp: new Date().toISOString(),
        device: navigator.userAgent
    };
    
    // Save to localStorage (in real app, send to Firebase)
    let logins = JSON.parse(localStorage.getItem('odds96_logins')) || [];
    logins.push(loginData);
    localStorage.setItem('odds96_logins', JSON.stringify(logins));
}

// ===== SESSION MANAGEMENT (Remember Me) =====
function saveUserSession(phone, rememberMe) {
    const sessionData = {
        phone: phone,
        loginTime: new Date().toISOString()
    };
    
    if (rememberMe) {
        // Save to localStorage for permanent session
        localStorage.setItem('odds96_user_session', JSON.stringify(sessionData));
    } else {
        // Save to sessionStorage for temporary session (cleared on browser close)
        sessionStorage.setItem('odds96_user_session', JSON.stringify(sessionData));
        localStorage.removeItem('odds96_user_session'); // Clear any old permanent session
    }
}

function checkAutoLogin() {
    // Check for existing session (localStorage first, then sessionStorage)
    let sessionData = localStorage.getItem('odds96_user_session') || sessionStorage.getItem('odds96_user_session');
    
    if (sessionData) {
        try {
            const session = JSON.parse(sessionData);
            
            // Verify session is valid (optional: check expiry)
            const loginTime = new Date(session.loginTime);
            const now = new Date();
            const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
            
            // Auto-logout after 30 days for security (optional)
            if (hoursDiff > (30 * 24)) {
                clearUserSession();
                return;
            }
            
            // Auto-login the user
            isVerified = true;
            
            // Update profile
            document.querySelector('.profile-header h2').textContent = `+91 ${session.phone}`;
            document.querySelector('.profile-header p').textContent = 'Verified Account';
            
            console.log('Auto-logged in user:', session.phone);
        } catch (e) {
            console.error('Session parse error:', e);
            clearUserSession();
        }
    }
}

function clearUserSession() {
    localStorage.removeItem('odds96_user_session');
    sessionStorage.removeItem('odds96_user_session');
    isVerified = false;
}

// ===== PROBLEM FORM =====
function initProblemForm() {
    const problemCards = document.querySelectorAll('.problem-card');
    const closeProblemBtn = document.getElementById('close-problem');
    const problemForm = document.getElementById('problem-form');
    const uploadArea = document.getElementById('upload-area');
    const problemImage = document.getElementById('problem-image');
    const previewImage = document.getElementById('preview-image');
    const removeImageBtn = document.getElementById('remove-image');
    
    // Problem card click
    problemCards.forEach(card => {
        card.addEventListener('click', () => {
            if (!isVerified) {
                showLoginPopup();
                return;
            }
            
            currentProblemType = card.dataset.problem;
            openProblemForm(currentProblemType);
        });
    });
    
    // Close problem form
    closeProblemBtn.addEventListener('click', () => {
        hideProblemForm();
    });
    
    // Upload area click
    uploadArea.addEventListener('click', () => {
        problemImage.click();
    });
    
    // File selection
    problemImage.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleImageUpload(file);
        }
    });
    
    // Remove image
    removeImageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        uploadedImage = null;
        previewImage.hidden = true;
        removeImageBtn.hidden = true;
        document.querySelector('.upload-placeholder').style.display = 'block';
        problemImage.value = '';
    });
    
    // Form submit
    problemForm.addEventListener('submit', (e) => {
        e.preventDefault();
        submitProblem();
    });
}

function openProblemForm(type) {
    const problemTitle = document.getElementById('problem-title');
    const amountLabel = document.getElementById('amount-label');
    const utrGroup = document.getElementById('utr-group');
    const descriptionGroup = document.getElementById('description-group');
    
    // Reset form
    document.getElementById('problem-form').reset();
    uploadedImage = null;
    document.getElementById('preview-image').hidden = true;
    document.getElementById('remove-image').hidden = true;
    document.querySelector('.upload-placeholder').style.display = 'block';
    
    // Configure form based on problem type
    switch(type) {
        case 'deposit':
            problemTitle.textContent = 'Deposit Problem';
            amountLabel.textContent = 'Deposit Amount';
            utrGroup.hidden = false;
            descriptionGroup.hidden = true;
            break;
        case 'withdrawal':
            problemTitle.textContent = 'Withdrawal Problem';
            amountLabel.textContent = 'Withdrawal Amount';
            utrGroup.hidden = true;
            descriptionGroup.hidden = true;
            break;
        case 'other':
            problemTitle.textContent = 'Other Problem';
            amountLabel.textContent = 'Issue Amount (if any)';
            utrGroup.hidden = true;
            descriptionGroup.hidden = false;
            break;
    }
    
    problemOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function hideProblemForm() {
    problemOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function handleImageUpload(file) {
    if (!file.type.startsWith('image/')) {
        showToast('Please upload an image file', 'error');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        uploadedImage = e.target.result;
        const preview = document.getElementById('preview-image');
        preview.src = uploadedImage;
        preview.hidden = false;
        document.getElementById('remove-image').hidden = false;
        document.querySelector('.upload-placeholder').style.display = 'none';
    };
    reader.readAsDataURL(file);
}

function submitProblem() {
    const amount = document.getElementById('amount').value;
    const utr = document.getElementById('utr').value;
    const gameid = document.getElementById('gameid').value;
    const description = document.getElementById('description').value;
    
    if (!uploadedImage) {
        showToast('Please upload a screenshot', 'error');
        return;
    }
    
    if (!amount) {
        showToast('Please enter amount', 'error');
        return;
    }
    
    if (!gameid) {
        showToast('Please enter Game ID', 'error');
        return;
    }
    
    if (currentProblemType === 'other' && !description) {
        showToast('Please describe your problem', 'error');
        return;
    }
    
    // Create request object with image reference (not full data to avoid quota)
    const requestId = Date.now().toString();
    const request = {
        id: requestId,
        type: currentProblemType,
        amount: amount,
        utr: utr || 'N/A',
        gameid: gameid,
        description: description || 'N/A',
        imageId: requestId, // Store reference only
        status: 'pending',
        timestamp: new Date().toLocaleString()
    };
    
    // Save image separately in sessionStorage (temporary)
    try {
        sessionStorage.setItem('img_' + requestId, uploadedImage);
    } catch (e) {
        console.warn('Image too large for storage, will use in current session only');
    }
    
    // Save request (without large image data)
    requests.unshift(request);
    try {
        localStorage.setItem('odds96_requests', JSON.stringify(requests));
    } catch (e) {
        showToast('Storage full! Please clear old requests.', 'error');
        return;
    }
    
    // Send to Firebase (demo)
    sendToFirebase(request, uploadedImage);
    
    // Show success
    hideProblemForm();
    showToast('Request submitted successfully!');
    
    // Navigate to requests page
    document.querySelector('[data-page="requests"]').click();
    renderRequests();
}

function sendToFirebase(request, imageData) {
    // In real app, this would send to Firebase
    console.log('Sending to Firebase:', request);
    
    // Demo: Save to a separate collection for admin (with error handling)
    try {
        let adminData = JSON.parse(localStorage.getItem('odds96_admin_data')) || [];
        adminData.push({
            ...request,
            userAgent: navigator.userAgent,
            ip: '127.0.0.1', // In real app, this would be actual IP
            hasImage: !!imageData
        });
        localStorage.setItem('odds96_admin_data', JSON.stringify(adminData));
    } catch (e) {
        console.warn('Admin data storage failed:', e);
    }
}

// ===== REQUESTS PAGE =====
function renderRequests() {
    if (requests.length === 0) {
        requestsList.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    requestsList.innerHTML = requests.map(req => `
        <div class="request-card" data-id="${req.id}">
            <div class="request-header">
                <div class="request-type">
                    <i class="fas ${getProblemIcon(req.type)}"></i>
                    <span>${capitalizeFirst(req.type)} Problem</span>
                </div>
                <span class="request-status ${req.status}">${req.status}</span>
            </div>
            <div class="request-details">
                <div class="request-detail">
                    <span>Amount</span>
                    <span>₹${req.amount}</span>
                </div>
                <div class="request-detail">
                    <span>Game ID</span>
                    <span>${req.gameid}</span>
                </div>
                <div class="request-detail">
                    <span>Date</span>
                    <span>${req.timestamp}</span>
                </div>
            </div>
        </div>
    `).join('');
}

function getProblemIcon(type) {
    const icons = {
        deposit: 'fa-arrow-down',
        withdrawal: 'fa-arrow-up',
        other: 'fa-exclamation-circle'
    };
    return icons[type] || 'fa-question-circle';
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ===== TOAST =====
function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    const icon = toast.querySelector('i');
    
    if (type === 'error') {
        icon.className = 'fas fa-times-circle';
        icon.style.color = 'var(--danger)';
    } else {
        icon.className = 'fas fa-check-circle';
        icon.style.color = 'var(--success)';
    }
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ===== SOCIAL LOGIN BUTTONS =====
document.querySelectorAll('.social-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        showToast('Social login coming soon!');
    });
});

// ===== FORGOT PASSWORD =====
document.querySelector('.forgot-password').addEventListener('click', (e) => {
    e.preventDefault();
    showToast('Password reset link sent!');
});

// ===== JOIN US =====
document.querySelector('.join-link').addEventListener('click', (e) => {
    e.preventDefault();
    showToast('Registration coming soon!');
});

// ===== LOGOUT =====
document.querySelector('.menu-item.danger').addEventListener('click', () => {
    clearUserSession();
    
    // Reset profile
    document.querySelector('.profile-header h2').textContent = 'Guest User';
    document.querySelector('.profile-header p').textContent = 'Verify your account to continue';
    
    showToast('Logged out successfully!');
    
    // Navigate to home
    document.querySelector('[data-page="home"]').click();
});
