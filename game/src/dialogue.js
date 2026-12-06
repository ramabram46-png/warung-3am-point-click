// Every line of dialogue, written fresh from the story beats: Pak Darno
// remembers a little more at each stage, and Sari answers him in kind.
// A line is { speaker: 'Sari' | 'Darno', text }.
import { say } from './state.js';

// --- Stage openers: what Darno says when a stage begins. ---

export function darnoOrderLines() {
  return [
    { speaker: 'Darno', text: 'Malam, Nak Sari. Saya pesan yang biasa… yang biasa itu apa, ya?' },
    { speaker: 'Sari', text: 'Yang biasa, Pak. Kopi pahit, seperti dulu. Duduk dulu, saya buatkan.' },
    { speaker: 'Darno', text: 'Seperti dulu… iya, seperti dulu. Tapi dulu itu kapan, ya?' },
  ];
}

export function darnoHotCoffeeLines() {
  return [
    { speaker: 'Darno', text: 'Ah… baunya benar. Baunya persis seperti dulu.' },
    { speaker: 'Darno', text: 'Tapi ada yang kurang. Istri saya dulu selalu membuatnya manis.' },
    { speaker: 'Sari', text: 'Manis seperti buatan istri Bapak. Saya carikan gulanya, Pak.' },
  ];
}

export function darnoSweetCoffeeLines() {
  return [
    { speaker: 'Darno', text: 'Ini dia… manisnya pelan-pelan, seperti buatan Ratna.' },
    { speaker: 'Darno', text: 'Ratna… istri saya. Saya ingat sekarang. Saya sembunyikan kunci untuknya.' },
    { speaker: 'Darno', text: 'Nih, Nak. Kunci kuningan. Ada di saku saya dari tadi, rupanya.' },
  ];
}

export function darnoLetterLines() {
  return [
    { speaker: 'Darno', text: 'Surat ini… tulisan tangan saya. Untuk Ratna, yang tidak sempat saya antar.' },
    { speaker: 'Darno', text: 'Saya ingat semuanya sekarang. Warung ini, hujan ini, kopi ini.' },
    { speaker: 'Sari', text: 'Bapak sudah sampai, Pak. Suratnya sudah sampai.' },
  ];
}

export function darnoFarewellLines() {
  return [
    { speaker: 'Darno', text: 'Terima kasih, Sari. Kopinya enak. Fajarnya juga enak.' },
    { speaker: 'Darno', text: 'Kalau ada yang pesan kopi pahit seperti dulu… bilang saja, saya sudah pulang.' },
  ];
}

// --- Hotspot barks: what happens when Sari uses a hotspot. ---

export function stoveLines(game) {
  if (game.stage === 0) {
    return [
      { speaker: 'Sari', text: 'Teko sudah di atas kompor. Cangkir retak ini yang biasa dipakai Pak Darno.' },
    ];
  }
  return [
    { speaker: 'Sari', text: 'Api kompor masih menyala. Kopi di teko masih hangat.' },
  ];
}

export function radioLines(game) {
  if (game.flags.radioOn) {
    return [{ speaker: 'Sari', text: 'Radionya saya matikan dulu, Pak. Biar Bapak bisa dengar hujan.' }];
  }
  return [
    { speaker: 'Sari', text: 'Radio tua ini masih bisa nyanyi, kalau diputar pelan-pelan.' },
    { speaker: 'Darno', text: 'Lagu ini… Ratna suka lagu ini. Dulu kami dengarkan sambil menunggu hujan reda.' },
  ];
}

export function drawerLockedLines() {
  return [
    { speaker: 'Sari', text: 'Laci ini terkunci. Kuncinya entah ke mana — sudah lama tidak dibuka.' },
  ];
}

export function drawerOpenLines() {
  return [
    { speaker: 'Sari', text: 'Di dalam laci cuma ada satu amplop. Kertasnya sudah menguning.' },
    { speaker: 'Darno', text: 'Itu dia… surat saya. Saya tulis malam sebelum saya pergi.' },
  ];
}

// --- Wrong combinations: a story answer, never a dead end. ---

export function wrongUseLine(itemId, target) {
  const key = `${itemId}|${target}`;
  const lines = {
    'sugar|radio': 'Gula di radio? Radionya bukan kopi, Sari.',
    'cup|radio': 'Cangkir di radio tidak akan bernyanyi, Nak.',
    'key|stove': 'Kunci kuningan jangan dipanaskan. Nanti meleleh.',
    'key|radio': 'Radio ini tidak pakai kunci, Pak. Diputar saja.',
    'letter|stove': 'Surat jangan dekat kompor. Kertas gampang terbakar.',
    'letter|radio': 'Suratnya untuk dibaca, bukan didengarkan.',
    'coffee|radio': 'Kopi panas jangan dituang ke radio. Nanti konslet.',
    'sweetcoffee|radio': 'Kopi manis ini untuk diminum, bukan untuk radio.',
    'sugar|drawer': 'Gula tidak bisa membuka laci, Nak. Kunci yang bisa.',
    'cup|drawer': 'Cangkir retak bukan kunci, Sari.',
    'coffee|drawer': 'Kopi panas jangan disimpan di laci.',
    'sweetcoffee|drawer': 'Kopi manis jangan disimpan di laci, nanti semut.',
    'sugar|darno': 'Gula batunya keras, Pak. Nanti saya larutkan di kopi dulu.',
    'cup|darno': 'Cangkirnya masih kosong, Pak. Sabar, kopinya sedang dibuat.',
    'key|darno': 'Kunci ini milik Bapak. Bapak yang pegang, saya yang membukakan.',
  };
  return lines[key] || 'Itu tidak berhasil, tapi tidak apa-apa. Coba yang lain.';
}

// What Darno says when handed the wrong drink.
export function darnoWrongDrinkLines(itemId) {
  if (itemId === 'coffee') {
    return [
      { speaker: 'Darno', text: 'Pahitnya benar, Nak. Tapi kok rasanya ada yang hilang?' },
      { speaker: 'Sari', text: 'Yang hilang itu manisnya, Pak. Seperti buatan istri Bapak, ya?' },
    ];
  }
  return [{ speaker: 'Darno', text: 'Hmm, bukan ini. Coba pikirkan lagi, Nak.' }];
}

// What Sari says when she tries a hotspot with empty hands.
export function emptyHandsLine(target) {
  if (target === 'stove') return 'Tangan saya kosong. Cangkirnya dulu, baru kopinya.';
  if (target === 'drawer') return 'Laci ini terkunci. Perlu kunci, bukan tangan kosong.';
  return 'Tidak ada yang bisa saya lakukan dengan tangan kosong.';
}

// Say a whole exchange: first line on screen, the rest queued.
export function sayLines(game, lines) {
  const [first, ...rest] = lines;
  if (!first) return;
  say(game, first.speaker, first.text, rest);
}
