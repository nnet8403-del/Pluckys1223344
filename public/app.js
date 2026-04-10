let myPhone = "";

async function sendCode() {
    const phone = document.getElementById('phone').value;

    const res = await fetch('/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone })
    });

    const data = await res.json();

    if (data.success) {
        window.open(data.link);
    }
}

async function login() {
    const phone = document.getElementById('phone').value;
    const code = document.getElementById('code').value;

    const res = await fetch('/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code })
    });

    const data = await res.json();

    if (data.success) {
        myPhone = phone;
        loadUsers();
        loadMessages();
        alert("Вход ок");
    }
}

async function loadUsers() {
    const res = await fetch('/users');
    const users = await res.json();

    document.getElementById('users').innerHTML =
        users.map(u => `<div>${u}</div>`).join('');
}

async function send() {
    const to = document.getElementById('to').value;
    const text = document.getElementById('msg').value;

    await fetch('/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: myPhone,
            to,
            text
        })
    });

    loadMessages();
}

async function loadMessages() {
    const res = await fetch('/messages/' + myPhone);
    const msgs = await res.json();

    document.getElementById('chat').innerHTML =
        msgs.map(m => `<div><b>${m.from}:</b> ${m.text}</div>`).join('');
}