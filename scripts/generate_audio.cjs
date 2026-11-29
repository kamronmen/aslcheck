const fs = require('fs');
const path = require('path');

// Read GEMINI_API_KEY from .env
const dotenv = fs.readFileSync('.env', 'utf8');
let apiKey = '';
dotenv.split('\n').forEach((line) => {
  const parts = line.split('=');
  if (parts[0].trim() === 'GEMINI_API_KEY') {
    apiKey = parts.slice(1).join('=').trim();
  }
});

if (!apiKey) {
  console.error('GEMINI_API_KEY not found in .env');
  process.exit(1);
}

const pcmToWavBuffer = (pcmBuffer, sampleRate = 24000, numChannels = 1, bitDepth = 16) => {
  const byteRate = sampleRate * numChannels * (bitDepth / 8);
  const blockAlign = numChannels * (bitDepth / 8);
  const dataSize = pcmBuffer.length;
  const wavHeader = Buffer.alloc(44);

  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + dataSize, 4);
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16);
  wavHeader.writeUInt16LE(1, 20);
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitDepth, 34);
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(dataSize, 40);

  return Buffer.concat([wavHeader, pcmBuffer]);
};

const scenes = [
  {
    id: 1,
    title: 'Nega aynan AslCheck PRO?',
    text: "Ko'pchilik so'raydi: bu sayt o'zi nima qiladi va nega kerak? Tasavvur qiling: do'kondan dori, tog' asali yoki kitob oldingiz. U asliymi yoki podvalda qilingan soxta molmi — ko'z bilan ajratib bo'lmaydi. Oddiy QR-kod esa bir soniyada printerdan chiqarib ko'chiriladi. AslCheck PRO har bir tovarga soxtalashtirib bo'lmaydigan raqamli pasport beradi."
  },
  {
    id: 2,
    title: '2FA PIN & 5% Bonus',
    text: "Xo'sh, qallob sotilmagan asl qadoqdan QR-kodni rasmga olib, yigirmata soxta qutiga yopishtirsa-chi? Qarang! Tashqi kod faqat ochiq ma'lumotni ko'rsatadi. Xaridor «Sotib oldim» ni bossa, darhol besh foiz bonus — «ASL-BONUS-5» faollashadi va kod unga band bo'ladi. To'liq tasdiqlash uchun esa qadoq ichidagi maxfiy PIN-kod, masalan yetti-to'rt-to'qqiz-ikki kiritilishi shart. Qallob ichki kodni bila olmaydi!"
  },
  {
    id: 3,
    title: 'Jonli Geo-Radar & Phishing',
    text: "Agar nusxalangan kod bir vaqtda turli shaharlarda sotilsa-chi? Mana, jonli O'zbekiston Geo-Radar xaritasi! Bitta kod bir soat ichida Toshkent, Samarqand, Andijon va Buxoroda skanerlansa — tizim klon ehtimolini to'qson sakkiz foiz deb darhol ogohlantiradi. QR skaner esa soxta va begona havolalarni shu zahoti bloklaydi."
  },
  {
    id: 4,
    title: 'Xaridorga Nima Beradi? (AI)',
    text: "Oddiy xaridorga bu sayt nima beradi? Eng avvalo sog'liq va ishonch! Qadoqdagi mayda E-raqamlarni tushunish shart emas: AslCheck Yordamchi tarkibni va rasm bosma sifatini tahlil qilib, o'zbek tilida jonli ovoz bilan tushuntirib beradi. Xaridor uchun hammasi yuz foiz bepul!"
  },
  {
    id: 5,
    title: 'Tadbirkorga Foyda & Mini Printer',
    text: "Ishlab chiqaruvchiga-chi? Millionlik zavod uskunasi kerak emas! Kabinetga kiring: sun'iy intellekt bir gap bilan ma'lumot to'ldiradi, Excel orqali yuzlab kod yaratiladi va cho'ntakdagi ellik sakkiz millimetrli mini-printerdan chiqib, kitob yoki qutiga yopishtiriladi. Shikoyatlar radarida esa kontrafakt o'choqlari jonli xaritada ko'rinib turadi."
  },
  {
    id: 6,
    title: 'Xulosa — AslCheck PRO',
    text: "Xulosa aniq: xaridor haqiqiy sifat va besh foiz bonus oladi, tadbirkor esa atigi yigirma besh so'm evaziga brendini klonlardan himoya qiladi. AslCheck PRO — tekshirdingizmi, demak bu yuz foiz asl!"
  }
];

async function generateSpeech(text, outPath) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`;
  const payload = {
    contents: [
      {
        parts: [
          {
            text: `Quyidagi o'zbekcha matnni ishonchli, jonli, samimiy va professional taqdimotchi (pitch) ohangida, urg'ularni chiroyli qo'yib o'qib bering:\n\n${text}`
          }
        ]
      }
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: 'Kore'
          }
        }
      }
    }
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`TTS API failed: ${res.status} - ${errText}`);
  }

  const data = await res.json();
  const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inline?.data) {
    throw new Error('No audio returned in response');
  }

  const rawBuffer = Buffer.from(inline.data, 'base64');
  let wavBuffer;
  if (rawBuffer.length >= 44 && rawBuffer.subarray(0, 4).toString('ascii') === 'RIFF') {
    wavBuffer = rawBuffer;
  } else {
    wavBuffer = pcmToWavBuffer(rawBuffer, 24000, 1, 16);
  }

  fs.writeFileSync(outPath, wavBuffer);
  const durationSec = (wavBuffer.length - 44) / 48000;
  return durationSec;
}

async function run() {
  const outDir = path.resolve('video_assets');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const timings = [];
  let cumulativeStart = 0;
  console.log('Generating updated pitch-style Uzbek voiceover with Gemini TTS...');

  for (const scene of scenes) {
    const filePath = path.join(outDir, `scene_${scene.id}.wav`);
    console.log(`[Scene ${scene.id}] ${scene.title}...`);
    const dur = await generateSpeech(scene.text, filePath);
    console.log(`  -> Saved ${filePath} (${dur.toFixed(2)}s, starts at ${cumulativeStart.toFixed(2)}s)`);
    timings.push({
      id: scene.id,
      title: scene.title,
      file: filePath,
      start: Number(cumulativeStart.toFixed(2)),
      duration: Number(dur.toFixed(2))
    });
    cumulativeStart += dur;
  }

  fs.writeFileSync(path.join(outDir, 'timings.json'), JSON.stringify(timings, null, 2));
  console.log(`Finished audio generation. Total duration: ${cumulativeStart.toFixed(2)}s`);
}

run().catch((err) => {
  console.error('Audio generation failed:', err);
  process.exit(1);
});
