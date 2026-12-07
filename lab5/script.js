// ЛР4: класс с конструктором и методом вывода.
class ContactMessage {
    constructor(name, email, message, agree) {
        this.name = name;
        this.email = email;
        this.message = message;
        this.agree = agree;
    }

    printToConsole() {
        console.log(`Имя: ${this.name}\nEmail: ${this.email}\nСообщение: ${this.message}\nСогласие: ${this.agree}`);
    }
}

const form = document.getElementById('contact-form');
const sendStatus = document.getElementById('send-status');
const serverMessages = document.getElementById('server-messages');
const url = 'http://localhost:8000/messages';

// ЛР5: проверка данных прямо во время ввода.
const fields = [
    [form.elements.name, 'name-hint', 'Enter at least 2 characters'],
    [form.elements.email, 'email-hint', 'Enter a valid email'],
    [form.elements.message, 'message-hint', 'Enter at least 5 characters'],
    [form.elements.agree, 'agree-hint', 'Please agree']
];

function validate(input, hintId, errorText) {
    const valid = input.checkValidity();
    document.getElementById(hintId).textContent = valid ? 'ok' : errorText;
    return valid;
}

fields.forEach(([input, hintId, errorText]) => {
    input.addEventListener(input.type === 'checkbox' ? 'change' : 'input', () => {
        validate(input, hintId, errorText);
    });
});

// ЛР5: POST после успешной валидации.
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let valid = true;
    fields.forEach(([input, hintId, errorText]) => {
        if (!validate(input, hintId, errorText)) valid = false;
    });
    if (!valid) {
        sendStatus.textContent = 'Check the form fields';
        return;
    }

    const data = new ContactMessage(
        form.elements.name.value.trim(),
        form.elements.email.value.trim(),
        form.elements.message.value.trim(),
        form.elements.agree.checked
    );
    data.printToConsole();

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        sendStatus.textContent = 'Sent';
    } catch (error) {
        sendStatus.textContent = 'Send error: ' + error.message;
    }
});

// ЛР5: GET, обработка ошибок и повтор каждые 5 минут.
async function loadMessages() {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        serverMessages.textContent = data.messages.map(item => `${item.name}: ${item.message}`).join(' | ');
    } catch (error) {
        serverMessages.textContent = 'Load error: ' + error.message;
    }
}

loadMessages();
setInterval(loadMessages, 5 * 60 * 1000);
