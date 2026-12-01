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
    title: 'Nega AslCheck PRO?',
    text: "Ko'pchilik so'raydi: bu sayt o'zi nima qiladi va oddiy QR-koddan farqi nima? Oddiy QR-kodni firibgar bir soniyada printerdan chiqarib, yigirmata soxta qutiga ko'chirib yopishtiradi. AslCheck PRO esa har bir tovarga besh qatlamli himoyalangan raqamli pasport beradi."
  },
  {
    id: 2,
    title: '2FA PINsiz Keshbek Yo‘q',
    text: "Xo'sh, do'kondagi o'tkinchi odam tashqi QR-kodni skanerlab, keshbekni o'g'irlab ketsa-chi? Mumkin emas! Qarang: qadoq ichidagi maxfiy to'rt xonali PIN-kod — masalan yetti-to'rt-to'qqiz-ikki kiritilmaguncha, band qilish ham, keshbek ham qulfda turadi. Bitta partiyada mingta tovar bo'lsa ham, har bir qutining ichki PINi alohida bo'ladi va faqat bir marta ishlaydi!"
  },
  {
    id: 3,
    title: 'Geo-Radar & Avto-Blok',
    text: "Agar qallob nusxalangan kodni bir vaqtda turli shaharlarda sotsa-chi? Mana, jonli O'zbekiston Geo-Radar xaritasi! Bitta kod bir soatda Toshkent, Samarqand va Andijonda skanerlansa — tizim to'qson sakkiz foiz klon xavfini aniqlab, ikki bosqichli tasdiqlashni va bonuslarni darhol avtomatik bloklaydi. Bazada yo'q kodlar esa shu zahoti qizil signal bilan rad etiladi."
  },
  {
    id: 4,
    title: 'AslCheck Yordamchi (AI)',
    text: "Oddiy xaridorga-chi, bu sayt nima beradi? Eng avvalo salomatlik va ishonch! Qadoqdagi mayda E-raqamlar va tarkibni o'qib o'tirish shart emas: AslCheck Yordamchi suratni va tarkibni tahlil qilib, o'zbek tilida jonli ovoz bilan tushuntirib beradi. Xaridor uchun barchasi yuz foiz bepul!"
  },
  {
    id: 5,
    title: 'Kabinet, Xarita & 58mm Printer',
    text: "Tadbirkorga millionlik zavod uskunasi kerakmi? Aslo yo'q! Kabinetda mahsulotlar, tekshiruvlar va shikoyatlar jonli grafikda bir xil ko'rinadi. Istalgan tovar ustiga bossangiz, u qaysi shaharlarda nechida skanerlangani xaritada chiqadi. Yorliqni esa cho'ntakdagi ellik sakkiz millimetrli mini-printerdan chiqarib, kitob yoki qutiga yopishtirasiz."
  },
  {
    id: 6,
    title: 'Keshbek & Yakuniy Foyda',
    text: "Savol: keshbekni o'z cho'ntagingizdan to'laysizmi? Yo'q — u ishlab chiqaruvchining marketing byudjetidan qoplanadi. Xaridor sifat va bonus oladi, tadbirkor esa atigi yigirma besh so'm evaziga brendini himoya qiladi. AslCheck PRO — tekshirdingizmi, demak bu yuz foiz asl!"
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

  let res;
  for (let attempt = 1; attempt <= 4; attempt++) {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.status === 429 && attempt < 4) {
      console.log(`  Rate limited (429), waiting 25s before retry ${attempt + 1}...`);
      await new Promise((r) => setTimeout(r, 25000));
      continue;
    }
    break;
  }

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
  console.log('Generating final pitch-ready Uzbek voiceover with Gemini TTS...');

  for (const scene of scenes) {
    const filePath = path.join(outDir, `scene_${scene.id}.wav`);
    console.log(`[Scene ${scene.id}] ${scene.title}...`);
    let dur;
    const isRecent = fs.existsSync(filePath) && (Date.now() - fs.statSync(filePath).mtimeMs) < 10 * 60 * 1000;
    if (isRecent) {
      const buf = fs.readFileSync(filePath);
      dur = (buf.length - 44) / 48000;
      console.log(`  -> Reusing fresh ${filePath} (${dur.toFixed(2)}s, starts at ${cumulativeStart.toFixed(2)}s)`);
    } else {
      dur = await generateSpeech(scene.text, filePath);
      console.log(`  -> Saved ${filePath} (${dur.toFixed(2)}s, starts at ${cumulativeStart.toFixed(2)}s)`);
      if (scene.id < scenes.length) {
        await new Promise((r) => setTimeout(r, 22000));
      }
    }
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
