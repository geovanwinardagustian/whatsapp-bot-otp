const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

console.log('🚀 Starting WhatsApp OTP Bot...');

// Inisialisasi client WhatsApp
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Fungsi untuk generate OTP random
function generateOTP(length = 6) {
    const digits = '0123456789';
    let otp = '';
    for (let i = 0; i < length; i++) {
        otp += digits[Math.floor(Math.random() * 10)];
    }
    return otp;
}

// Fungsi untuk generate random text
function generateRandomText(length = 20) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let text = '';
    for (let i = 0; i < length; i++) {
        text += characters[Math.floor(Math.random() * characters.length)];
    }
    return text;
}

// Fungsi untuk cek apakah pesan meminta OTP
function isRequestingOTP(text) {
    const otpKeywords = [
        'otp', 'kode', 'verifikasi', 'code', 'verification',
        'butuh kode', 'minta kode', 'kirim kode', 'kasih kode',
        'butuh otp', 'minta otp', 'kirim otp', 'kasih otp'
    ];
    
    const lowerText = text.toLowerCase();
    return otpKeywords.some(keyword => lowerText.includes(keyword));
}

// Fungsi untuk cek apakah pesan meminta random text
function isRequestingRandom(text) {
    const randomKeywords = [
        'random', 'acak', 'text', 'teks',
        'random text', 'teks acak', 'kode acak'
    ];
    
    const lowerText = text.toLowerCase();
    return randomKeywords.some(keyword => lowerText.includes(keyword));
}

// Event ketika QR code siap
client.on('qr', (qr) => {
    console.log('Scan QR code ini dengan WhatsApp:');
    qrcode.generate(qr, { small: true });
});

// Event ketika bot siap
client.on('ready', () => {
    console.log('✅ Bot WhatsApp siap digunakan!');
    console.log('Bot akan merespon permintaan OTP atau random text secara otomatis');
});

// Event ketika menerima pesan
client.on('message', async (msg) => {
    const text = msg.body.trim();
    const lowerText = text.toLowerCase();
    
    try {
        // Deteksi sapaan dan permintaan OTP
        if (isRequestingOTP(text)) {
            // Cek apakah ada angka spesifik untuk panjang OTP
            const numberMatch = text.match(/\d+/);
            let length = 6; // default
            
            if (numberMatch) {
                const requestedLength = parseInt(numberMatch[0]);
                if (requestedLength >= 4 && requestedLength <= 10) {
                    length = requestedLength;
                }
            }
            
            const otp = generateOTP(length);
            await msg.reply(
                `Halo! 👋\n\n` +
                `🔐 *Kode OTP Anda:*\n\n` +
                `*${otp}*\n\n` +
                `_Kode ini bersifat rahasia, jangan bagikan kepada siapapun._\n\n` +
                `Butuh OTP dengan panjang berbeda? Ketik: "Butuh OTP 8 digit"`
            );
            console.log(`OTP ${length} digit dikirim ke ${msg.from}: ${otp}`);
        }
        
        // Deteksi permintaan random text
        else if (isRequestingRandom(text) && !isRequestingOTP(text)) {
            // Cek apakah ada angka spesifik untuk panjang text
            const numberMatch = text.match(/\d+/);
            let length = 20; // default
            
            if (numberMatch) {
                const requestedLength = parseInt(numberMatch[0]);
                if (requestedLength >= 5 && requestedLength <= 100) {
                    length = requestedLength;
                }
            }
            
            const randomText = generateRandomText(length);
            await msg.reply(
                `Halo! 👋\n\n` +
                `🎲 *Random Text:*\n\n` +
                `\`${randomText}\`\n\n` +
                `Butuh text dengan panjang berbeda? Ketik: "Random text 50 karakter"`
            );
            console.log(`Random text ${length} karakter dikirim ke ${msg.from}: ${randomText}`);
        }
        
        // Response untuk sapaan umum
        else if (/^(hai|halo|hi|hello|hey|hei|p)$/i.test(lowerText)) {
            await msg.reply(
                `Halo! 👋 Selamat datang di Bot OTP Generator!\n\n` +
                `Saya bisa membantu Anda untuk:\n` +
                `• Generate Kode OTP\n` +
                `• Generate Random Text\n\n` +
                `Cukup ketik seperti:\n` +
                `- "Hai, butuh kode OTP"\n` +
                `- "Minta OTP 8 digit"\n` +
                `- "Kirim random text dong"\n` +
                `- "Butuh random 30 karakter"\n\n` +
                `Atau gunakan command:\n` +
                `- /otp atau /otp 8\n` +
                `- /random atau /random 30\n` +
                `- /help untuk bantuan`
            );
        }
        
        // Command untuk generate OTP (tetap support command)
        else if (lowerText.startsWith('/otp')) {
            const parts = lowerText.split(' ');
            const length = parts[1] ? parseInt(parts[1]) : 6;
            
            if (length < 4 || length > 10) {
                await msg.reply('❌ Panjang OTP harus antara 4-10 digit');
                return;
            }
            
            const otp = generateOTP(length);
            await msg.reply(
                `🔐 *Kode OTP Anda:*\n\n` +
                `*${otp}*\n\n` +
                `_Kode ini bersifat rahasia, jangan bagikan kepada siapapun._`
            );
            console.log(`OTP ${length} digit dikirim ke ${msg.from}: ${otp}`);
        }
        
        // Command untuk generate random text (tetap support command)
        else if (lowerText.startsWith('/random')) {
            const parts = lowerText.split(' ');
            const length = parts[1] ? parseInt(parts[1]) : 20;
            
            if (length < 5 || length > 100) {
                await msg.reply('❌ Panjang text harus antara 5-100 karakter');
                return;
            }
            
            const randomText = generateRandomText(length);
            await msg.reply(
                `🎲 *Random Text:*\n\n` +
                `\`${randomText}\``
            );
            console.log(`Random text ${length} karakter dikirim ke ${msg.from}: ${randomText}`);
        }
        
        // Command help
        else if (lowerText === '/help' || lowerText === '/start') {
            await msg.reply(
                `👋 *Selamat datang di Bot OTP Generator!*\n\n` +
                `🤖 *Cara Menggunakan Bot:*\n\n` +
                `*Cara Natural:*\n` +
                `Cukup chat seperti biasa:\n` +
                `• "Hai, butuh kode OTP"\n` +
                `• "Minta OTP 8 digit dong"\n` +
                `• "Kirim random text"\n` +
                `• "Butuh random 50 karakter"\n\n` +
                `*Cara Command:*\n` +
                `• \`/otp\` - Generate OTP 6 digit\n` +
                `• \`/otp 8\` - Generate OTP 8 digit\n` +
                `• \`/random\` - Generate random text 20 karakter\n` +
                `• \`/random 30\` - Generate random 30 karakter\n` +
                `• \`/help\` - Tampilkan pesan ini\n\n` +
                `_Bot akan otomatis mendeteksi permintaan Anda! 🎯_`
            );
        }
    } catch (error) {
        console.error('Error:', error);
        await msg.reply('❌ Terjadi kesalahan. Silakan coba lagi.');
    }
});

// Event ketika terjadi error autentikasi
client.on('auth_failure', () => {
    console.error('❌ Autentikasi gagal!');
});

// Event ketika terputus
client.on('disconnected', (reason) => {
    console.log('⚠️ Bot terputus:', reason);
});

// Jalankan client
client.initialize();