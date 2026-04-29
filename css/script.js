// Бургер-меню
(function() {
    const burger = document.querySelector('.burger');
    const panel = document.querySelector('.mobile-menu-panel');
    if (burger && panel) {
        burger.addEventListener('click', (e) => {
            e.stopPropagation();
            panel.classList.toggle('open');
        });
        document.addEventListener('click', (e) => {
            if (!burger.contains(e.target) && !panel.contains(e.target)) {
                panel.classList.remove('open');
            }
        });
    }
})();

// ---------- ВХОД ----------
const loginForm = document.getElementById('login-form');
const phoneInput = document.getElementById('login-phone');
const loginCodeGroup = document.getElementById('login-code-group');
const sendCodeBtn = document.getElementById('send-code-btn');
const verifyBtn = document.getElementById('verify-code-btn');
const resendLinkDiv = document.getElementById('resend-code-link');
const resendLink = document.getElementById('resend-code');
let generatedCode = null;

function isValidPhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10;
}

function sendLoginCode() {
    const phone = phoneInput.value.trim();
    if (!isValidPhone(phone)) {
        alert('Введите корректный номер телефона (не менее 10 цифр)');
        phoneInput.focus();
        return;
    }
    generatedCode = Math.floor(1000 + Math.random() * 9000).toString();
    alert(`Ваш код для входа: ${generatedCode}`);
    phoneInput.readOnly = true;
    sendCodeBtn.style.display = 'none';
    loginCodeGroup.style.display = 'block';
    verifyBtn.style.display = 'block';
    resendLinkDiv.style.display = 'block';
    document.getElementById('login-sms').value = '';
}
sendCodeBtn.addEventListener('click', sendLoginCode);

resendLink.addEventListener('click', (e) => {
    e.preventDefault();
    const phone = phoneInput.value.trim();
    if (!isValidPhone(phone)) {
        alert('Номер телефона некорректен');
        return;
    }
    generatedCode = Math.floor(1000 + Math.random() * 9000).toString();
    alert(`Новый код для входа: ${generatedCode}`);
    document.getElementById('login-sms').value = '';
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const enteredCode = document.getElementById('login-sms').value.trim();
    if (!enteredCode) {
        alert('Введите код из SMS');
        return;
    }
    if (enteredCode !== generatedCode) {
        alert('Неверный код. Попробуйте ещё раз.');
        return;
    }
    window.location.href = 'ride.html';
});

// ---------- РЕГИСТРАЦИЯ ----------
const registerForm = document.getElementById('register-form');
const regPhone = document.getElementById('reg-phone');
const regCodeGroup = document.getElementById('reg-code-group');
const sendRegCodeBtn = document.getElementById('send-reg-code-btn');
const verifyRegBtn = document.getElementById('verify-reg-btn');
const regResendDiv = document.getElementById('reg-resend-link');
const regResendLink = document.getElementById('reg-resend-code');
let regGeneratedCode = null;

function isValidPhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10;
}

function sendRegCode() {
    const firstName = document.getElementById('reg-firstname');
    const lastName = document.getElementById('reg-lastname');
    const agree = document.getElementById('reg-agree');
    const phone = regPhone.value.trim();

    if (!firstName.checkValidity()) { firstName.reportValidity(); return; }
    if (!lastName.checkValidity()) { lastName.reportValidity(); return; }
    if (!agree.checkValidity()) { agree.reportValidity(); return; }
    if (!isValidPhone(phone)) {
        alert('Введите корректный номер телефона (не менее 10 цифр)');
        regPhone.focus();
        return;
    }

    regGeneratedCode = Math.floor(1000 + Math.random() * 9000).toString();
    alert(`Ваш код для регистрации: ${regGeneratedCode}`);
    regPhone.readOnly = true;
    sendRegCodeBtn.style.display = 'none';
    regCodeGroup.style.display = 'block';
    verifyRegBtn.style.display = 'block';
    regResendDiv.style.display = 'block';
    document.getElementById('reg-sms').value = '';
}
sendRegCodeBtn.addEventListener('click', sendRegCode);

regResendLink.addEventListener('click', (e) => {
    e.preventDefault();
    const phone = regPhone.value.trim();
    if (!isValidPhone(phone)) {
        alert('Введите корректный номер телефона');
        return;
    }
    regGeneratedCode = Math.floor(1000 + Math.random() * 9000).toString();
    alert(`Новый код для регистрации: ${regGeneratedCode}`);
    document.getElementById('reg-sms').value = '';
});

registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const enteredCode = document.getElementById('reg-sms').value.trim();
    if (!enteredCode) {
        alert('Введите код из SMS');
        return;
    }
    if (enteredCode !== regGeneratedCode) {
        alert('Неверный код. Попробуйте ещё раз.');
        return;
    }
    window.location.href = 'ride.html';
});

// ---------- СБРОС ПРИ ПЕРЕКЛЮЧЕНИИ ТАБОВ ----------
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');

function resetLoginForm() {
    phoneInput.readOnly = false;
    sendCodeBtn.style.display = 'block';
    loginCodeGroup.style.display = 'none';
    verifyBtn.style.display = 'none';
    resendLinkDiv.style.display = 'none';
    generatedCode = null;
    document.getElementById('login-sms').value = '';
    phoneInput.value = '';
}

function resetRegisterForm() {
    regPhone.readOnly = false;
    sendRegCodeBtn.style.display = 'block';
    regCodeGroup.style.display = 'none';
    verifyRegBtn.style.display = 'none';
    regResendDiv.style.display = 'none';
    regGeneratedCode = null;
    document.getElementById('reg-sms').value = '';
}

if (tabLogin) tabLogin.addEventListener('change', () => { if (tabLogin.checked) resetLoginForm(); });
if (tabRegister) tabRegister.addEventListener('change', () => { if (tabRegister.checked) resetRegisterForm(); });