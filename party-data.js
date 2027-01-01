/**
 * 全家派對遊戲盒 — 7 款加碼派對遊戲完整題庫與素材庫
 * 1. 歌詞接力／前奏猜歌（24 首 YouTube oEmbed 實測可嵌入金曲：經典老歌 12 首 + 抖音/流行新歌 12 首）
 * 2. 默契大考驗（30 秒齊聲喊答案 + 數到三比動作）
 * 3. 終極密碼輸家任務
 * 4. 海龜湯（18 題精選湯面、湯底與 3 階段提示）
 * 5. 節奏拍手接龍（Ｎ的倍數口號 + 逛三園園區庫）
 * 6. 我從來沒有（75+ 題庫，分三種聚會情境）
 * 7. 表情包模仿大賽（20 款高清矢量卡通誇張表情包 SVG）
 */

/* ============================================================================
 * 1. 歌詞接力／前奏猜歌（華語經典老歌 50% + 抖音／流行新歌 50%）
 * ============================================================================ */
export const SONG_AGE_GROUPS = [
  { id: 'senior', emoji: '👴', label: '50歲＋ 經典懷舊', desc: '70–90年代不敗老歌' },
  { id: 'parent', emoji: '👨‍👩‍👧', label: '30–50歲 千禧青春', desc: '2000年代 KTV 必唱神曲' },
  { id: 'youth', emoji: '🧑', label: '18–30歲 流行潮流', desc: '人氣樂團與破億電影曲' },
  { id: 'kids', emoji: '🧒', label: '18歲以下 抖音洗腦', desc: '短影音爆紅與校園神曲' }
];

const CUSTOM_SONGS_KEY = 'partybox_custom_songs_v1';

export function loadCustomSongs() {
  try {
    const raw = localStorage.getItem(CUSTOM_SONGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomSongs(songs) {
  try {
    localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(songs));
  } catch {
    // ignore
  }
}

export const BUILTIN_SONGS = [
  // --- 華語經典老歌（爸媽與長輩主場 12 首） ---
  {
    id: 'c1',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b2/9d/0d/b29d0d31-c953-b35c-b58c-801910b4e0aa/mzaf_10866410845539945773.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/f1/a2/0f/f1a20fe8-b3e1-21fe-384c-00e88f011e8c/18UMGIM42059.rgb.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '月亮代表我的心',
    artist: '鄧麗君',
    year: '1977',
    ytId: 'IiFm7AWP9n4',
    introStart: 0,
    chorusStart: 36,
    hint: '華語歌壇永遠的甜姐兒，KTV 必唱抒情金曲（7字歌名）',
    previewStartSec: 1.5,
    previewCutSec: 15.5,
    lyricPrompt: '你問我愛你有多深，我愛你有幾分',
    lyricAnswer: '你去想一想，你去看一看，月亮代表我的心',
    fullChorus: '你問我愛你有多深，我愛你有幾分，你去想一想，你去看一看，月亮代表我的心'
  },
  {
    id: 'c2',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d0/17/d6/d017d671-4714-33f2-b677-1550a0c3abbd/mzaf_2365300924396614655.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/70/80/49/7080491b-2f95-704f-a196-58ad8f33b268/09UMGIM22413.rgb.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '甜蜜蜜',
    artist: '鄧麗君',
    year: '1979',
    ytId: 'Uc7MYu0BRdg',
    introStart: 0,
    chorusStart: 19,
    hint: '開頭前奏一響全家就會微笑的 3 字經典甜蜜老歌',
    previewStartSec: 0,
    previewCutSec: 15.1,
    lyricPrompt: '夢裡，夢裡見過你，甜蜜，笑得多甜蜜',
    lyricAnswer: '是你，是你，夢見的就是你',
    fullChorus: '夢裡夢裡見過你，甜蜜笑得多甜蜜，是你，是你，夢見的就是你；在哪裡在哪裡見過你'
  },
  {
    id: 'c3',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/20/ea/8e/20ea8e61-e3cb-4a32-1305-1bf314d8b53a/mzaf_15129192660820939860.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Features115/v4/f6/7f/e2/f67fe262-8303-d556-2284-541ee5e1e703/dj.fwydjubj.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '挪威的森林',
    artist: '伍佰 & China Blue',
    year: '1996',
    ytId: 'gPpZJlE0Ca8',
    introStart: 2,
    chorusStart: 78,
    hint: '台灣搖滾天王代表作，電吉他前奏超經典（5字歌名）',
    previewStartSec: 0,
    previewCutSec: 16.9,
    lyricPrompt: '依然愛我無法自拔，心中是否有我未曾到過的地方啊',
    lyricAnswer: '那裡湖面總是澄清，那裡空氣充滿寧靜，雪白明月照在大地',
    fullChorus: '心中是否有我未曾到過的地方啊，那裡湖面總是澄清，那裡空氣充滿寧靜，雪白明月照在大地，藏著你不願提起的'
  },
  {
    id: 'c4',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/15/86/89/158689df-c0eb-24fd-5041-2e933fc8de7c/mzaf_9552080877385567935.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/77/e8/12/77e812b2-f84f-74c5-3a89-1fc2c8c445e6/4715202200351.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '聽海',
    artist: '張惠妹',
    year: '1997',
    ytId: 'mLk61pfiHQ0',
    introStart: 0,
    chorusStart: 62,
    hint: '天后阿妹經典失戀情歌，問你今天海是什麼顏色（2字歌名）',
    previewStartSec: 0,
    previewCutSec: 12.2,
    lyricPrompt: '還是什麼顏色，夜夜陪著你的海，心情又如何',
    lyricAnswer: '灰色是不想說，藍色是憂鬱',
    fullChorus: '夜夜陪著你的海心情又如何，灰色是不想說，藍色是憂鬱，而漂泊的你狂浪的心停在哪裡'
  },
  {
    id: 'c5',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ac/fb/45/acfb45f6-86f6-a61d-9585-f6223e2f5293/mzaf_14957491645624046760.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Features125/v4/a3/b4/49/a3b44940-9cdf-618b-41b5-e1ec8265afe4/dj.tcffrslk.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '朋友',
    artist: '周華健',
    year: '1997',
    ytId: '6lbPgfKK7m4',
    introStart: 0,
    chorusStart: 65,
    hint: '畢業典禮、尾牙、聚會大合唱必點國民金曲（2字歌名）',
    previewStartSec: 8.5,
    previewCutSec: 17.1,
    lyricPrompt: '這些年，一個人，風也過，雨也走',
    lyricAnswer: '有過淚，有過錯，還記得堅持什麼',
    fullChorus: '這些年一個人，風也過雨也走，有過淚有過錯，還記得堅持什麼，真愛過才會懂，會寂寞會回首'
  },
  {
    id: 'c6',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/da/81/f1/da81f153-bd58-4fa6-0adf-5de9750bc12a/mzaf_16564787789955659195.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/dc/4c/63/dc4c637b-804c-7b37-e8a1-c2a1fd6e053d/06UMGIM62118.rgb.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '吻別',
    artist: '張學友',
    year: '1993',
    ytId: 'mIF-nn_y2_8',
    introStart: 0,
    chorusStart: 68,
    hint: '歌神張學友暢銷神曲，前奏二胡/提琴一響就起雞皮疙瘩（2字）',
    previewStartSec: 0,
    previewCutSec: 16.1,
    lyricPrompt: '就在一轉眼，發現你的臉，已經陌生不會再像從前',
    lyricAnswer: '我的世界開始下雪，冷得讓我無法多愛一天',
    fullChorus: '總在剎那間有一些了解，說過的話不可能會實現，就在一轉眼發現你的臉，已經陌生不會再像從前；我的世界開始下雪，冷得讓我無法多愛一天'
  },
  {
    id: 'c7',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/5d/70/14/5d7014dc-7733-a377-92bc-1200d3c25f23/mzaf_18130387136063461807.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music2/v4/b3/90/2a/b3902af2-11ba-b01d-a1f9-ae892f0754dc/RD-1919.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '後來',
    artist: '劉若英',
    year: '1999',
    ytId: 't0igPuDjYUE',
    introStart: 0,
    chorusStart: 58,
    hint: '奶茶劉若英青春回憶殺，講述「總算學會了如何去愛」（2字）',
    previewStartSec: 0,
    previewCutSec: 12.8,
    lyricPrompt: '落在我藍色百褶裙上，愛你，你輕聲說',
    lyricAnswer: '我低下頭，聞見一陣芬芳',
    fullChorus: '落在我藍色百褶裙上，愛你，你輕聲說，我低下頭聞見一陣芬芳；那個永恆的夜晚，十七歲仲夏，你吻我的那個夜晚'
  },
  {
    id: 'c8',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview126/v4/63/07/c4/6307c434-78c2-a320-fe13-8aa38062dfdd/mzaf_9886669892307492444.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/0a/83/2d/0a832da4-a5ee-3cd0-f47d-5029bf756cd1/638865213985.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'all',
    eraLabel: '📻 華語經典老歌',
    title: '童話',
    artist: '光良',
    year: '2005',
    ytId: 'jLSfs7dHPqA',
    introStart: 12,
    chorusStart: 68,
    hint: '鋼琴前奏超溫柔，唱著要變成你最愛的天使（2字歌名）',
    previewStartSec: 0,
    previewCutSec: 13.8,
    lyricPrompt: '忘了有多久，再沒聽到你，對我說你，最愛的故事',
    lyricAnswer: '我想了很久，我開始慌了，是不是我又做錯了什麼',
    fullChorus: '忘了有多久再沒聽到你，對我說你最愛的故事；我想了很久我開始慌了，是不是我又做錯了什麼'
  },
  {
    id: 'c9',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/58/c1/f9/58c1f9e5-bf0e-135b-2c98-971de9b0ab35/mzaf_215617786302938193.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/55/d7/93/55d793f9-1cbd-51d2-780a-b14b085111d0/4710149701770_cover.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '勇氣',
    artist: '梁靜茹',
    year: '2000',
    ytId: 'wUh9-E6KncA',
    introStart: 12,
    chorusStart: 68,
    hint: '「愛真的需要＿＿」，這首歌幾乎全台灣人都會接唱！（2字）',
    previewStartSec: 6.2,
    previewCutSec: 14.6,
    lyricPrompt: '愛真的需要勇氣，來面對流言蜚語',
    lyricAnswer: '只要你一個眼神肯定，我的愛就有意義',
    fullChorus: '愛真的需要勇氣，來面對流言蜚語，只要你一個眼神肯定，我的愛就有意義；我們都需要勇氣，去相信會在一起'
  },
  {
    id: 'c10',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/47/34/6d/47346d4f-4570-07d3-9503-bfd1ba8d0bb7/mzaf_8710990891504578487.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/d9/6e/5b/d96e5b27-9d31-4ac1-1bd0-cd057ed64ace/4710616566819.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '倔強',
    artist: '五月天',
    year: '2004',
    ytId: 'R2s-H_crYkc',
    introStart: 2,
    chorusStart: 68,
    hint: '天團五月天最熱血勵志代表作，逆風的方向更適合飛翔（2字）',
    previewStartSec: 0,
    previewCutSec: 8.4,
    lyricPrompt: '我和我最後的倔強，握緊雙手絕對不放',
    lyricAnswer: '下一站是不是天堂，就算失望不能絕望',
    fullChorus: '我和我最後的倔強，握緊雙手絕對不放，下一站是不是天堂，就算失望不能絕望；我和我驕傲的倔強，我在風中大聲的唱'
  },
  {
    id: 'c11',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/28/38/62/283862bd-bf93-1865-2aec-172c1ac0ac4b/mzaf_3144956199985617812.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/df/b9/9b/dfb99ba5-eca3-4355-d3a9-c306cf07df8d/825646143108.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '日不落',
    artist: '蔡依林',
    year: '2007',
    ytId: '1GA8z-Wliew',
    introStart: 0,
    chorusStart: 50,
    hint: '動感天后超洗腦舞曲，「我要送你＿＿的想念」（3字歌名）',
    previewStartSec: 9,
    previewCutSec: 17.4,
    lyricPrompt: '我要送你日不落的想念，寄出代表愛的明信片',
    lyricAnswer: '我要送你日不落的愛戀，心牽著心把世界走遍',
    fullChorus: '我要送你日不落的想念，寄出代表愛的明信片；我要送你日不落的愛戀，心牽著心把世界走遍'
  },
  {
    id: 'c12',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/0d/0a/1f/0d0a1f64-1faa-01a3-6b82-3f71c7f1ad53/mzaf_6171234305789252058.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music49/v4/9b/98/eb/9b98ebae-69b1-8009-678c-65e94124e0a8/dj.cqtiyqmo.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '江南',
    artist: '林俊傑',
    year: '2004',
    ytId: 'G97_rOdHcnY',
    introStart: 4,
    chorusStart: 62,
    hint: '行走的 CD 中國風成名曲，「圈圈圓圓圈圈」（2字歌名）',
    previewStartSec: 0,
    previewCutSec: 15.9,
    lyricPrompt: '你在身邊就是緣，緣份寫在三生石上面',
    lyricAnswer: '愛有萬分之一天，寧願我就葬在這一點',
    fullChorus: '你在身邊就是緣，緣份寫在三生石上面，愛有萬分之一天，寧願我就葬在這一點；圈圈圓圓圈圈，天天年年天天的我'
  },
  {
    id: 'c13',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/fb/1c/d8/fb1cd8ee-2f35-a5c2-e5c8-86c65f48d7bc/mzaf_4589846323652566006.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/13/6b/e3/136be377-6953-ceaa-506f-de24b695cdb6/cover.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '家後',
    artist: '江蕙',
    year: '1990',
    ytId: '',
    introStart: 0,
    chorusStart: 35,
    hint: '台語天后最催淚經典，唱盡牽手一輩子的深情（2字歌名）',
    previewStartSec: 15,
    previewCutSec: 19.6,
    lyricPrompt: '有一日咱若老',
    lyricAnswer: '無新婦甲咱友孝，你若無聊，提咱的相片',
    fullChorus: '有一日咱若老，無新婦甲咱友孝，你若無聊，提咱的相片'
  },
  {
    id: 'c14',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/2e/67/fb/2e67fbfd-18e1-f717-e36a-d541737e70a9/mzaf_5520585043805850858.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/72/e7/c7/72e7c712-7417-e73a-d802-6569af1489df/cover.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'all',
    eraLabel: '📻 華語經典老歌',
    title: '童年',
    artist: '張艾嘉',
    year: '1981',
    ytId: '',
    introStart: 0,
    chorusStart: 30,
    hint: '池塘邊的榕樹上知了在聲聲叫著夏天，張艾嘉經典暖心女聲版（2字）',
    previewStartSec: 12,
    previewCutSec: 19.8,
    lyricPrompt: '隔壁班的那個男孩，怎麼還沒經過我的窗前',
    lyricAnswer: '嘴裡的零食，手裡的漫畫，心裡初戀的童年',
    fullChorus: '諸葛四郎和魔鬼黨，到底誰搶到那支寶劍；隔壁班的那個男孩怎麼還沒經過我的窗前，嘴裡的零食手裡的漫畫，心裡初戀的童年'
  },
  {
    id: 'c15',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/88/d0/f6/88d0f65d-9a4f-4080-fe10-175e1fade3ce/mzaf_7155499580748254164.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music118/v4/ab/77/05/ab770545-5144-d549-1ba0-20f6046829d4/00602488964425.rgb.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '大約在冬季',
    artist: '齊秦',
    year: '1987',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '爸媽年代 KTV 必點抒情金曲，問你歸期未有期（5字）',
    previewStartSec: 0,
    previewCutSec: 10.9,
    lyricPrompt: '你問我何時歸故里，我也輕聲的問自己',
    lyricAnswer: '不是在此時，不知在何時，我想大約會是在冬季',
    fullChorus: '你問我何時歸故里，我也輕聲的問自己，不是在此時不知在何時，我想大約會是在冬季'
  },
  {
    id: 'c16',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/4c/ba/84/4cba8455-8e4c-8238-3ad2-7633c2d2deb8/mzaf_12851127854666565826.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music118/v4/e6/28/cb/e628cb92-bea9-bc12-f313-9a1c11dd8dd4/UFO8864_Cover.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '我的未來不是夢',
    artist: '張雨生',
    year: '1988',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '高音小王子最熱血的勵志神曲（7字歌名）',
    previewStartSec: 0,
    previewCutSec: 8.6,
    lyricPrompt: '也不放棄自己想要的生活',
    lyricAnswer: '你是不是像我整天忙著追求，追求一種意想不到的溫柔',
    fullChorus: '也不放棄自己想要的生活；你是不是像我整天忙著追求，追求一種意想不到的溫柔'
  },
  {
    id: 'c17',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/4d/cb/26/4dcb2622-1524-f937-05de-6baad0412d15/mzaf_8182413927380279026.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/58/0e/51/580e517e-69a0-decc-96a4-b39fee54945c/Untitled.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '紅豆',
    artist: '王菲',
    year: '1998',
    ytId: '',
    introStart: 0,
    chorusStart: 45,
    hint: '天后王菲必點浪漫情歌，「有時候，有時候」（2字歌名）',
    previewStartSec: 0,
    previewCutSec: 12.9,
    lyricPrompt: '學會珍惜天長和地久，有時候，有時候，我會相信一切有盡頭',
    lyricAnswer: '相聚離開，都有時候，沒有什麼會永垂不朽',
    fullChorus: '有時候有時候，我會相信一切有盡頭，相聚離開都有時候，沒有什麼會永垂不朽'
  },
  {
    id: 'c18',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/6a/df/60/6adf6023-05f1-ca40-c4cd-8157875b3ac8/mzaf_12904911035351989278.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/d1/64/d3/d164d302-4e4b-b0cc-c9fc-1757c579af46/4710149613332_cover.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '心太軟',
    artist: '任賢齊',
    year: '1996',
    ytId: '',
    introStart: 0,
    chorusStart: 35,
    hint: '90年代大街小巷都在播的百萬銷量金曲（3字歌名）',
    previewStartSec: 6.6,
    previewCutSec: 16.1,
    lyricPrompt: '你無怨無悔的愛著那個人，我知道你根本沒那麼堅強',
    lyricAnswer: '你總是心太軟，心太軟，把所有問題都自己扛',
    fullChorus: '你無怨無悔的愛著那個人，我知道你根本沒那麼堅強；你總是心太軟，心太軟，把所有問題都自己扛'
  },
  {
    id: 'c19',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b8/6f/53/b86f5366-4658-f269-8ec9-97ffe32f540d/mzaf_15444509683783275190.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/c3/5e/70/c35e707e-48c1-adca-55f6-9a376deef303/dj.goxdegmn.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'senior',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '浪人情歌',
    artist: '伍佰',
    year: '1994',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '伍佰老師現場必讓全場自己大合唱的搖滾情歌（4字）',
    previewStartSec: 6.2,
    previewCutSec: 18.2,
    lyricPrompt: '讓它隨風去，讓它無痕跡，所有快樂悲傷所有過去，統統都拋去',
    lyricAnswer: '心中想的念的盼的望的，不會再是你',
    fullChorus: '讓它隨風去，讓它無痕跡，所有快樂悲傷所有過去統統都拋去；心中想的念的盼的望的不會再是你'
  },
  {
    id: 'c20',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/be/b3/6e/beb36e6f-3d92-b849-a40b-2e8bfadc092e/mzaf_7550569973112276957.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/38/9d/ac/389dac5c-0f4a-4adb-5ad4-91b53de39373/4710149712486_cover.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '愛我別走',
    artist: '張震嶽',
    year: '1998',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '木吉他自彈自唱必練神曲，「我到了這個時候還是一樣」（4字）',
    previewStartSec: 0,
    previewCutSec: 7.8,
    lyricPrompt: '迎面而來的月光拉長身影',
    lyricAnswer: '漫無目的地走在冷冷的街',
    fullChorus: '迎面而來的月光拉長身影，漫無目的地走在冷冷的街，我沒有你的消息，因為我在想你，愛我別走'
  },
  {
    id: 'c21',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/67/8a/a9/678aa96e-4bb4-f5b9-598a-73ea9dd1e9ff/mzaf_7218150040626497863.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/8a/91/d7/8a91d731-cdb1-01b5-17a9-c88cf66d6e01/5050466855725.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '天黑黑',
    artist: '孫燕姿',
    year: '2000',
    ytId: '',
    introStart: 0,
    chorusStart: 45,
    hint: '融入台灣童謠的出道成名曲，阿嬤的聲音超溫暖（3字）',
    previewStartSec: 19.5,
    previewCutSec: 24.5,
    lyricPrompt: '我愛上讓我奮不顧身的一個人',
    lyricAnswer: '我以為這就是我所追求的世界',
    fullChorus: '我愛上讓我奮不顧身的一個人，我以為這就是我所追求的世界，然而橫衝直撞'
  },
  {
    id: 'c22',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/49/51/d7/4951d715-7889-8387-121a-e09ee0a0e914/mzaf_14682261986129563961.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music/v4/85/9e/a3/859ea302-92f2-2340-56bf-fa7dca9f163c/asset.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '戀人未滿',
    artist: 'S.H.E',
    year: '2001',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '台灣女子天團出道金曲，「友達以上」下一句（4字）',
    previewStartSec: 0,
    previewCutSec: 12.9,
    lyricPrompt: '友達以上，戀人未滿，甜蜜心煩，愉悅混亂',
    lyricAnswer: '我們以後會變怎樣，我迫不及待想知道答案',
    fullChorus: '友達以上戀人未滿，甜蜜心煩愉悅混亂，我們以後會變怎樣，我迫不及待想知道答案；再靠近一點點就讓你牽手'
  },
  {
    id: 'c23',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/41/71/fc/4171fc82-29c0-628c-1210-5aa772c24dd4/mzaf_15001781148470870809.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/dd/bb/bd/ddbbbda1-9408-72b2-4c0b-943e648be6c1/190295574086.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '愛很簡單',
    artist: '陶喆',
    year: '1997',
    ytId: '',
    introStart: 0,
    chorusStart: 45,
    hint: 'R&B 教父經典求婚神曲，「I love you 一直都在這裡」（4字）',
    previewStartSec: 0,
    previewCutSec: 12.7,
    lyricPrompt: '都已無所謂，是是非非無法抉擇',
    lyricAnswer: '沒有後悔，為愛日夜去跟隨',
    fullChorus: '都已無所謂，是是非非無法抉擇，沒有後悔為愛日夜去跟隨，那個瘋狂的是我，I love you'
  },
  {
    id: 'c24',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/16/fd/59/16fd59d5-80e6-de7c-160c-a2d67687cb21/mzaf_1226245090329691355.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Features6/v4/34/d5/e1/34d5e191-acd0-2ef0-c4d5-1b4d778eadff/dj.yfbgiepo.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '分手快樂',
    artist: '梁靜茹',
    year: '2003',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '情歌天后經典療傷 KTV 必唱，「揮別錯的才能和對的相逢」（4字）',
    previewStartSec: 0,
    previewCutSec: 15.5,
    lyricPrompt: '我無法幫你預言，委曲求全有沒有用',
    lyricAnswer: '可是我多麼不捨，朋友愛的那麼苦痛',
    fullChorus: '我無法幫你預言，委曲求全有沒有用，可是我多麼不捨，朋友愛的那麼苦痛；愛可以不問對錯，只要有喜悅感動'
  },
  {
    id: 'c25',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/86/07/a8/8607a828-41be-7d66-c94c-dfda97560174/mzaf_4741839011708981553.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/1c/a7/7a/1ca77a4c-ed54-6a23-d314-072abda2a5df/asset.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '📻 華語經典老歌',
    title: '最初的夢想',
    artist: '范瑋琪',
    year: '2004',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '畢業典禮超熱門勵志神曲，緊握在手上（5字歌名）',
    previewStartSec: 0,
    previewCutSec: 10.6,
    lyricPrompt: '把眼淚種在心上，會開出勇敢的花',
    lyricAnswer: '可以在疲憊的時光，閉上眼睛聞到一種芬芳',
    fullChorus: '把眼淚種在心上會開出勇敢的花，可以在疲憊的時光閉上眼睛聞到一種芬芳，就像好好睡了一夜直到天亮'
  },
  {
    id: 'c26',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/6a/c0/1a/6ac01aa2-f037-6d86-a75a-5ece1558fa05/mzaf_2614056282378437009.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/65/16/64/65166400-5881-f4ce-130c-f20342f6b7b8/asset.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '忠孝東路走九遍',
    artist: '動力火車',
    year: '1999',
    ytId: '',
    introStart: 0,
    chorusStart: 45,
    hint: '台北超有名馬路入歌，飆高音必點搖滾神曲（7字歌名）',
    previewStartSec: 0,
    previewCutSec: 14,
    lyricPrompt: '看著一份愛，有頭無尾，你有什麼感覺',
    lyricAnswer: '耳聽見的每首歌曲，都有我的悲，眼看見的每個昨天，都有你的美',
    fullChorus: '看著一份愛有頭無尾，你有什麼感覺；耳聽見的每首歌曲都有我的悲，眼看見的每個昨天都有你的美'
  },
  {
    id: 'c27',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/22/a4/ad/22a4ada5-28c2-b268-68e6-37749c342824/mzaf_9945423435927691624.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/48/fd/2f/48fd2fe5-31b2-d979-53a4-9aebf5175bdb/mzi.biqraozb.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '唯一',
    artist: '王力宏',
    year: '2001',
    ytId: '',
    introStart: 0,
    chorusStart: 45,
    hint: '「Baby 你就是我的＿＿」，副歌超高音考驗肺活量（2字）',
    previewStartSec: 0,
    previewCutSec: 15.5,
    lyricPrompt: 'Baby 你就是我的唯一，兩個世界都變形，回去談何容易',
    lyricAnswer: '確定你就是我的唯一，獨自對著電話說我愛你，我真的愛你',
    fullChorus: 'Baby 你就是我的唯一，兩個世界都變形回去談何容易；確定你就是我的唯一，獨自對著電話說我愛你我真的愛你'
  },
  {
    id: 'c28',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/80/7a/d2/807ad2a2-c042-ca3c-f5a6-13d16ad48c09/mzaf_457335673788148733.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music128/v4/be/98/e2/be98e2af-1755-91a0-2e1d-f39585198f81/4710810680908.jpg/300x300bb.jpg',
    era: 'classic',
    ageGroup: 'parent',
    vibe: 'male',
    eraLabel: '📻 華語經典老歌',
    title: '你是我的眼',
    artist: '蕭煌奇',
    year: '2002',
    ytId: '',
    introStart: 0,
    chorusStart: 45,
    hint: '金曲歌王最具代表性的動人金曲（5字歌名）',
    previewStartSec: 0,
    previewCutSec: 16.4,
    lyricPrompt: '如果我能看得見，就能駕車帶你到處遨遊，就能驚喜的從背後給你一個擁抱',
    lyricAnswer: '如果我能看得見，生命也許完全不同',
    fullChorus: '如果我能看得見，就能駕車帶你到處遨遊，就能驚喜的從背後給你一個擁抱；如果我能看得見，生命也許完全不同'
  },

  // --- 抖音／流行新歌（小孩與年輕主場 12 首） ---
  {
    id: 'm1',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/43/e7/ad/43e7adf3-eb02-5c43-b9f6-028a785e4249/mzaf_13698831968428000945.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f5/6e/4e/f56e4ef5-d32e-5045-0e3c-b809ecae2019/Here_I_Am_3000.png/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'kids',
    vibe: 'male',
    eraLabel: '🔥 抖音／流行新歌',
    title: '星期五晚上',
    artist: 'Energy',
    year: '2024',
    ytId: 'btPv0-d3NbE',
    introStart: 0,
    chorusStart: 54,
    hint: '引爆全民挑戰「16 蹲」的洗腦舞曲！（5字歌名）',
    previewStartSec: 0,
    previewCutSec: 5.5,
    lyricPrompt: '現在是星期五晚上',
    lyricAnswer: '現在是星期五晚上',
    fullChorus: '現在是星期五晚上，跟朋友裝什麼迷離，準備好16蹲！'
  },
  {
    id: 'm2',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/9d/82/4d/9d824db9-ec9d-536b-6a71-a4ccd84f17c2/mzaf_10697347728632727496.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/36/34/a1/3634a127-665f-3f32-3e4f-92d01d7f49f3/20UMGIM73513.rgb.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'parent',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '愛你',
    artist: '王心凌',
    year: '2004',
    ytId: '',
    introStart: 4,
    chorusStart: 62,
    hint: '甜心教主超洗腦經典舞曲，乘風破浪翻紅全民跟著跳（2字歌名）',
    previewStartSec: 0,
    previewCutSec: 9,
    lyricPrompt: 'Oh baby 情話多說一點，想我就多看一眼，表現多一點點，讓我能真的看見',
    lyricAnswer: 'Oh bye 少說一點，想陪你不只一天，多一點，讓我心甘情願愛你',
    fullChorus: 'Oh baby 情話多說一點，想我就多看一眼，表現多一點點讓我能真的看見；Oh bye 少說一點，想陪你不只一天，多一點讓我心甘情願愛你'
  },
  {
    id: 'm3',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/ed/07/65/ed07651a-f348-3b7c-4aba-d666b3606946/mzaf_5806429344424646657.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/5b/63/0c/5b630c9d-3b66-d1fa-9c2e-c7ceeac165fb/886449697779.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '如果可以',
    artist: '韋禮安',
    year: '2021',
    ytId: '8MG--WuNW1Y',
    introStart: 2,
    chorusStart: 55,
    hint: '電影《月老》超紅主題曲，KTV 排行霸榜神曲（4字歌名）',
    previewStartSec: 7.2,
    previewCutSec: 14.8,
    lyricPrompt: '如果可以，我想和妳回到那天相遇',
    lyricAnswer: '讓時間停止，那一場雨',
    fullChorus: '如果可以，我想和妳回到那天相遇，讓時間停止那一場雨，只想擁抱妳在身邊的證據，吻妳的呼吸'
  },
  {
    id: 'm4',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a5/9d/de/a59dde59-d295-b922-e78c-88b969f61c2d/mzaf_15129751321384603625.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/f4/3e/72/f43e726a-5f6c-5fa5-8b3e-5d5afd70b284/4711228312467.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '刻在我心底的名字',
    artist: '盧廣仲',
    year: '2020',
    ytId: 'm78lJuzftcc',
    introStart: 4,
    chorusStart: 66,
    hint: '金馬金曲雙料年度歌曲，電影同名抒情金曲（8字歌名）',
    previewStartSec: 0,
    previewCutSec: 14.8,
    lyricPrompt: '尋找你，茫茫人海卻又想起你',
    lyricAnswer: '好不容易離開思念的軌跡，回憶將我聯繫到過去',
    fullChorus: '尋找你茫茫人海卻又想起你，好不容易離開思念的軌跡，回憶將我聯繫到過去'
  },
  {
    id: 'm5',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b3/3f/b1/b33fb158-c5f9-4e44-cbcc-9f46b23642b0/mzaf_2277403908128486962.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/10/ba/77/10ba77f4-47ae-8cb6-2913-cf49b78452b5/1..jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'all',
    eraLabel: '🔥 抖音／流行新歌',
    title: '披星戴月的想你',
    artist: '告五人',
    year: '2018',
    ytId: 'VpwAq7hiij0',
    introStart: 2,
    chorusStart: 52,
    hint: '超人氣樂團破千萬點閱代表作，吉他一刷大家都會唱（7字）',
    previewStartSec: 0,
    previewCutSec: 10.6,
    lyricPrompt: '我會披星戴月的想你，我會奮不顧身的前進',
    lyricAnswer: '遠方煙火越來越唏噓，凝視前方身後的距離',
    fullChorus: '我會披星戴月的想你，我會奮不顧身的前進，遠方煙火越來越唏噓，凝視前方身後的距離'
  },
  {
    id: 'm6',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/21/95/fc/2195fc03-7b97-ecf2-d94c-565953fbeaf6/mzaf_13364580786128200519.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/2f/fd/80/2ffd80da-797f-2a9f-f7c1-9c7f34c802f0/21UM1IM38495.rgb.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'kids',
    vibe: 'male',
    eraLabel: '🔥 抖音／流行新歌',
    title: '孤勇者',
    artist: '陳奕迅',
    year: '2021',
    ytId: 'Hlp8XD0R5qo',
    introStart: 2,
    chorusStart: 52,
    hint: '國小生與年輕人幾乎人人會唱的「兒歌界國歌」（3字歌名）',
    previewStartSec: 0,
    previewCutSec: 14.8,
    lyricPrompt: '他們說，要帶著光，馴服每一頭怪獸',
    lyricAnswer: '他們說，要縫好你的傷，沒有人愛小丑',
    fullChorus: '他們說要帶著光馴服每一頭怪獸，他們說要縫好你的傷沒有人愛小丑，為何孤獨不可光榮'
  },
  {
    id: 'm7',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/e5/24/59/e5245986-c2d0-a701-5bde-bbc9373da1dc/mzaf_13819014783674734406.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/58/28/f4/5828f491-62ab-61b6-25b4-23838e4f1dcf/dj.sxbqzong.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '告白氣球',
    artist: '周杰倫',
    year: '2016',
    ytId: 'bu7nU9Mhpyo',
    introStart: 2,
    chorusStart: 58,
    hint: '周董破 2 億點閱超甜神曲，塞納河畔左岸的咖啡（4字歌名）',
    previewStartSec: 10.2,
    previewCutSec: 18.3,
    lyricPrompt: '塞納河畔，左岸的咖啡，我手一杯，品嚐你的美',
    lyricAnswer: '留下唇印的嘴，花店玫瑰，名字寫錯誰',
    fullChorus: '塞納河畔左岸的咖啡，我手一杯品嚐你的美，留下唇印的嘴；花店玫瑰名字寫錯誰，告白氣球風吹到對街'
  },
  {
    id: 'm8',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/af/d8/da/afd8daa7-b2aa-fb44-b4e0-258ad25187f5/mzaf_18323630198043973445.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/1b/63/9e/1b639e5b-f8ca-a6e1-8612-6396bc9ff0eb/4711448407424.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'parent',
    vibe: 'all',
    eraLabel: '🔥 抖音／流行新歌',
    title: '稻香',
    artist: '周杰倫',
    year: '2008',
    ytId: 'sHD_z90ZKV0',
    introStart: 2,
    chorusStart: 55,
    hint: '開頭有蟲鳴聲，叫大家「回家吧，回到最初的美好」（2字）',
    previewStartSec: 10.5,
    previewCutSec: 16.6,
    lyricPrompt: '還記得你說家是唯一的城堡，隨著稻香河流繼續奔跑',
    lyricAnswer: '微微笑，小時候的夢我知道',
    fullChorus: '還記得你說家是唯一的城堡，隨著稻香河流繼續奔跑，微微笑小時候的夢我知道；不要哭讓螢火蟲帶著你逃跑'
  },
  {
    id: 'm9',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/60/f9/5e/60f95e0a-1508-e0c6-f2a6-e61968d6dd7c/mzaf_785119938142350568.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/a4/58/75/a4587565-4551-7778-227b-d8d001dc7efd/5054197465970.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'all',
    eraLabel: '🔥 抖音／流行新歌',
    title: '烏梅子醬',
    artist: '李榮浩',
    year: '2022',
    ytId: 'IKMaaO9QtKw',
    introStart: 0,
    chorusStart: 42,
    hint: '短影音超級爆紅甜蜜情歌，用一種酸甜沾醬形容微笑（4字）',
    previewStartSec: 0,
    previewCutSec: 11.7,
    lyricPrompt: '你淺淺的微笑就像烏梅子醬，我嚐了你嘴角唇膏薄荷味道',
    lyricAnswer: '是甜甜的愛情，來的這麼確定',
    fullChorus: '你淺淺的微笑就像烏梅子醬，我嚐了你嘴角唇膏薄荷味道，是甜甜的愛情來的這麼確定，因為你每個害羞的反應'
  },
  {
    id: 'm10',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/d0/ef/28/d0ef2858-a29f-1ac2-dd8f-a29d771f3834/mzaf_14062461099591973242.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/5d/00/ec/5d00ecc7-60c7-1656-b4cd-9e06044e549e/25UMGIM42803.rgb.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'kids',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '熱愛105°C的你',
    artist: '阿肆',
    year: '2019',
    ytId: 'iJAxeafvn8Y',
    introStart: 0,
    chorusStart: 30,
    hint: '迷因界神曲！開頭「Super Idol 的笑容都沒你的甜」',
    previewStartSec: 5.5,
    previewCutSec: 11.7,
    lyricPrompt: 'Super Idol 的笑容，都沒你的甜',
    lyricAnswer: '八月正午的陽光，都沒你耀眼',
    fullChorus: 'Super Idol 的笑容都沒你的甜，八月正午的陽光都沒你耀眼，熱愛105度的你，滴滴清純的蒸餾水'
  },
  {
    id: 'm11',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/11/c9/35/11c93506-eb1d-691d-4a19-5f2c484d89e4/mzaf_17516179018777837077.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/f4/cc/0e/f4cc0ec0-19b8-b3a3-cb6e-6b94bbf532dd/697794440879.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'kids',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '學貓叫',
    artist: '小潘潘 & 小峰峰',
    year: '2018',
    ytId: 'Zr27VtxOQYQ',
    introStart: 2,
    chorusStart: 25,
    hint: '抖音超洗腦萌歌，大人小孩一聽都會「喵喵喵」（3字歌名）',
    previewStartSec: 0,
    previewCutSec: 11.9,
    lyricPrompt: '你對我多重要，我想你比我更知道，你就是我的女主角',
    lyricAnswer: '有時候我懶得像隻貓，脾氣不好時又張牙舞爪',
    fullChorus: '你對我多重要，我想你比我更知道，你就是我的女主角；有時候我懶得像隻貓，脾氣不好時又張牙舞爪'
  },
  {
    id: 'm12',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/1e/64/41/1e644195-37c2-22bd-da08-ca2133de02aa/mzaf_5147800977918659510.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/5c/86/27/5c8627d2-719a-07ca-1713-17ad694fc141/196872814286.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'kids',
    vibe: 'male',
    eraLabel: '🔥 抖音／流行新歌',
    title: '跳樓機',
    artist: 'LBI 利比',
    year: '2024',
    ytId: 'HegSBovl24I',
    introStart: 0,
    chorusStart: 42,
    hint: '近期短影音洗腦排行冠軍，用遊樂設施形容感情起伏（3字）',
    previewStartSec: 0,
    previewCutSec: 13,
    lyricPrompt: '它會看見嗎，自己只有我能看的模樣',
    lyricAnswer: '你反正不會再擔心，我隱隱作痛的心臟',
    fullChorus: '它會看見嗎自己只有我能看的模樣，你反正不會再擔心我隱隱作痛的心臟，好像遇到你才對自由嚮往'
  },
  {
    id: 'm13',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/37/48/c5/3748c557-538b-ee4d-648d-55efaedb00a8/mzaf_9801725987694101437.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/60/da/63/60da63df-f2f0-6788-500d-86b5cd4def54/886444748353.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'male',
    eraLabel: '🔥 抖音／流行新歌',
    title: '以後別做朋友',
    artist: '周興哲',
    year: '2014',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '破 2 億點閱情歌王子出道神曲（6字歌名）',
    previewStartSec: 0,
    previewCutSec: 10,
    lyricPrompt: '牽你往未來飛，遇見對的人錯過交叉點',
    lyricAnswer: '明明你就已經站在我面前，我卻不斷揮手說再見',
    fullChorus: '牽你往未來飛，遇見對的人錯過交叉點，明明你就已經站在我面前，我卻不斷揮手說再見；以後別做朋友'
  },
  {
    id: 'm14',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/0b/96/62/0b9662e0-438d-974e-d3ea-48b4f91ada3b/mzaf_4684616202414338495.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/57/e5/9b/57e59bd6-3564-e4c4-1add-e3dbbf4d8ab1/asset.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'male',
    eraLabel: '🔥 抖音／流行新歌',
    title: '說謊',
    artist: '林宥嘉',
    year: '2009',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '星光大道傳奇迷幻唱腔代表作，「我沒有＿＿，我何必＿＿」（2字）',
    previewStartSec: 0,
    previewCutSec: 11.7,
    lyricPrompt: '我沒有什麼陰影魔障，你千萬不要放在心上',
    lyricAnswer: '我又不脆弱，何況那算什麼傷',
    fullChorus: '我沒有什麼陰影魔障，你千萬不要放在心上，我又不脆弱何況那算什麼傷，反正愛情不就都這樣'
  },
  {
    id: 'm15',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/01/69/70/0169709b-b7c4-2b3b-c497-26ed0527e520/mzaf_12422750865636199283.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/0c/2a/82/0c2a8255-9a53-e700-dd23-878a1825a6e2/1._1500.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'all',
    eraLabel: '🔥 抖音／流行新歌',
    title: '在這座城市遺失了你',
    artist: '告五人',
    year: '2020',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '告五人 KTV 霸榜抒情金曲，「三番故里」（9字歌名）',
    previewStartSec: 0,
    previewCutSec: 12.4,
    lyricPrompt: '而我，在這座城市遺失了你，順便遺失了自己',
    lyricAnswer: '以為荒唐到底會有結局',
    fullChorus: '而我在這座城市遺失了你，順便遺失了自己，以為荒唐到底會有結局；而我在這座城市失去了你'
  },
  {
    id: 'm16',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/33/6d/6a/336d6aa9-e7f6-8b58-b4a6-9f17bedfac75/mzaf_9727761699704915210.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/c9/95/65/c9956583-a1f8-f743-e890-259f78eef2c6/4710149675538.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'kids',
    vibe: 'all',
    eraLabel: '🔥 抖音／流行新歌',
    title: '想見你想見你想見你',
    artist: '八三夭',
    year: '2019',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '超紅穿越台劇片尾曲，三個字重複講三次！（9字歌名）',
    previewStartSec: 0,
    previewCutSec: 18.1,
    lyricPrompt: '失去你的風景，像座廢墟，像失落文明，能否一場奇蹟，一線生機，能不能有再一次相遇',
    lyricAnswer: '想見你，只想見你，未來過去，我只想見你',
    fullChorus: '失去你的風景像座廢墟像失落文明，能否一場奇蹟一線生機，能不能有再一次相遇；想見你只想見你，未來過去我只想見你'
  },
  {
    id: 'm17',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/0e/7e/b8/0e7eb86f-e905-c69f-813f-c59cd0450ce8/mzaf_1256618973503998666.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/fd/8e/bf/fd8ebf74-e1f3-e4de-fdd4-0c7f6b6ef1e9/5054197967382.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'male',
    eraLabel: '🔥 抖音／流行新歌',
    title: '愛情你比我想的閣較偉大',
    artist: '茄子蛋',
    year: '2021',
    ytId: '',
    introStart: 0,
    chorusStart: 35,
    hint: '電影《當男人戀愛時》超洗腦台語舞曲，「啥款！」',
    previewStartSec: 0,
    previewCutSec: 10.8,
    lyricPrompt: '每一次你的關心和叮嚀，都讓我沒辦法分心',
    lyricAnswer: '我用我的真情來證明，我是永遠不後悔',
    fullChorus: '每一次你的關心和叮嚀都讓我沒辦法分心，我用我的真情來證明我是永遠不後悔'
  },
  {
    id: 'm18',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/3a/15/ff/3a15ff0b-ee24-a863-db04-8a489be66397/mzaf_1259240667288251806.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/b8/83/7f/b8837f2a-324a-f6ad-ff5a-0805e9210181/JAY.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'parent',
    vibe: 'all',
    eraLabel: '🔥 抖音／流行新歌',
    title: '青花瓷',
    artist: '周杰倫',
    year: '2007',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '周董最經典中國風，「天青色等煙雨，而我在等你」（3字）',
    previewStartSec: 12.6,
    previewCutSec: 18.5,
    lyricPrompt: '天青色等煙雨，而我在等你',
    lyricAnswer: '炊煙裊裊昇起，隔江千萬里',
    fullChorus: '天青色等煙雨而我在等你，炊煙裊裊昇起隔江千萬里，在瓶底書漢隸仿前朝的飄逸'
  },
  {
    id: 'm19',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/1c/21/f6/1c21f6dd-f1ea-dfdc-8101-7ca17b9bd296/mzaf_2441576679989042092.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/4d/5f/73/4d5f7322-e657-0eda-7107-cefec377a985/886447347416.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '有一種悲傷',
    artist: 'A-Lin',
    year: '2018',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '天生歌姬破億電影催淚神曲（5字歌名）',
    previewStartSec: 0,
    previewCutSec: 12.2,
    lyricPrompt: '有一種悲傷，是你義無反顧，讓愛成為我身上的光',
    lyricAnswer: '給我溫暖，卻不准我遺忘',
    fullChorus: '有一種悲傷是你義無反顧，讓愛成為我身上的光，給我溫暖卻不准我遺忘'
  },
  {
    id: 'm20',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/85/62/8b/85628b54-5205-2546-7c6a-04e057e91e0f/mzaf_1810756128646768767.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/86/35/8a/86358ae0-e89e-5c28-0ce6-056add52c884/dj.truoeidg.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'all',
    eraLabel: '🔥 抖音／流行新歌',
    title: '魚仔',
    artist: '盧廣仲',
    year: '2017',
    ytId: '',
    introStart: 0,
    chorusStart: 35,
    hint: '金曲年度歌曲，《花甲男孩轉大人》超暖主題曲（2字）',
    previewStartSec: 0,
    previewCutSec: 10.8,
    lyricPrompt: '想像著生活風平浪靜，打開了窗戶突然想起',
    lyricAnswer: '你在的世界，會不會很靠近水星',
    fullChorus: '想像著生活風平浪靜，打開了窗戶突然想起，你在的世界會不會很靠近水星；看魚仔在那游來游去'
  },
  {
    id: 'm21',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/2e/a2/6f/2ea26f2e-b3ab-dfda-d594-b288bcc66ea4/mzaf_13800734421504250775.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/08/81/e6/0881e6e7-a51c-1a5b-bdae-c379f67dce79/887158129650.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'youth',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '泡沫',
    artist: '鄧紫棋',
    year: '2012',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '鐵肺天后代表作，「陽光下的＿＿是彩色的」（2字歌名）',
    previewStartSec: 0,
    previewCutSec: 12.7,
    lyricPrompt: '雖然一剎花火，你所有承諾，雖然都太脆弱',
    lyricAnswer: '但愛像泡沫，如果能夠看破，有什麼難過',
    fullChorus: '雖然一剎花火，你所有承諾雖然都太脆弱，但愛像泡沫如果能夠看破有什麼難過'
  },
  {
    id: 'm22',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/97/4f/e7/974fe739-8319-f45d-a4fa-34d77b1bec25/mzaf_2902864200094899486.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/23/65/4a/23654a78-6769-a2ec-bfd7-e032ea71c65a/191018640989.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'kids',
    vibe: 'female',
    eraLabel: '🔥 抖音／流行新歌',
    title: '光年之外',
    artist: '鄧紫棋',
    year: '2016',
    ytId: '',
    introStart: 0,
    chorusStart: 40,
    hint: '華語 YouTube 最快破 2 億點閱宇宙級神曲（4字）',
    previewStartSec: 0,
    previewCutSec: 10.8,
    lyricPrompt: '我沒想到，為了你我能瘋狂到，山崩海嘯，沒有你根本不想逃',
    lyricAnswer: '我的大腦，為了你已經瘋狂到，脈搏心跳，沒有你根本不重要',
    fullChorus: '我沒想到為了你我能瘋狂到山崩海嘯沒有你根本不想逃；我的大腦為了你已經瘋狂到脈搏心跳沒有你根本不重要'
  },
  {
    id: 'm23',
    previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/65/67/3c/65673cd4-870e-47c3-4fde-876f5e2614b2/mzaf_2061870496733172225.plus.aac.p.m4a',
    artwork: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/99/d8/ce/99d8cead-38ae-d53b-1f43-aaa9726ed595/cover.jpg/300x300bb.jpg',
    era: 'modern',
    ageGroup: 'kids',
    vibe: 'all',
    eraLabel: '🔥 抖音／流行新歌',
    title: '不是因為天氣晴朗才愛你',
    artist: '理想混蛋',
    year: '2018',
    ytId: '',
    introStart: 0,
    chorusStart: 35,
    hint: '校園與婚禮超夯木吉他告白神曲（11字歌名）',
    previewStartSec: 0,
    previewCutSec: 11.3,
    lyricPrompt: '不是因為天氣晴朗才愛你，不是因為看見星星才想你',
    lyricAnswer: '不是因為剛好沒有別的事，才一直一直一直在腦海裡複習',
    fullChorus: '不是因為天氣晴朗才愛你，不是因為看見星星才想你，不是因為剛好沒有別的事，才一直一直一直在腦海裡複習'
  }
];

/* ============================================================================
 * 2. 默契大考驗（30 秒齊聲喊答案 + 數到三比動作）
 * ============================================================================ */
export const SYNC_VOICE_TOPICS = [
  // 過年與家庭
  { cat: '🏮 過年＆家庭', text: '過年必吃的年菜' },
  { cat: '🏮 過年＆家庭', text: '過年一定要做的事' },
  { cat: '🏮 過年＆家庭', text: '過年親戚最愛問的問題' },
  { cat: '🏮 過年＆家庭', text: '一句拜年吉祥話' },
  { cat: '🏮 過年＆家庭', text: '收到紅包最想拿去買什麼' },
  { cat: '🏮 過年＆家庭', text: '中秋節烤肉必烤食材' },
  { cat: '🏮 過年＆家庭', text: '家裡冰箱一定有的東西' },
  { cat: '🏮 過年＆家庭', text: '最不想做的家事' },
  { cat: '🏮 過年＆家庭', text: '客廳桌上一定會出現的東西' },
  { cat: '🏮 過年＆家庭', text: '全家人一起去旅遊最想去哪裡' },
  { cat: '🏮 過年＆家庭', text: '端午節會聯想到什麼' },
  { cat: '🏮 過年＆家庭', text: '媽媽最常講的一句口頭禪' },
  // 台灣日常美食
  { cat: '🧋 台灣日常美食', text: '便利商店飲料' },
  { cat: '🧋 台灣日常美食', text: '手搖飲料店必點飲品' },
  { cat: '🧋 台灣日常美食', text: '逛夜市必吃小吃' },
  { cat: '🧋 台灣日常美食', text: '早餐店必點餐點' },
  { cat: '🧋 台灣日常美食', text: '吃火鍋必加的料' },
  { cat: '🧋 台灣日常美食', text: '麥當勞必點品項' },
  { cat: '🧋 台灣日常美食', text: '台灣經典泡麵品牌／口味' },
  { cat: '🧋 台灣日常美食', text: '便當裡最討厭出現的配菜' },
  { cat: '🧋 台灣日常美食', text: '夏天最解暑的冰品或水果' },
  { cat: '🧋 台灣日常美食', text: '超商必買的零食餅乾' },
  { cat: '🧋 台灣日常美食', text: '一種紅色的水果' },
  { cat: '🧋 台灣日常美食', text: '吃滷味一定會夾的東西' },
  { cat: '🧋 台灣日常美食', text: '台灣最代表性的伴手禮' },
  { cat: '🧋 台灣日常美食', text: '宵夜最邪惡的美食' },
  // 生活與娛樂
  { cat: '🎬 娛樂＆日常', text: '一個卡通或動畫角色' },
  { cat: '🎬 娛樂＆日常', text: '一位華語男歌手' },
  { cat: '🎬 娛樂＆日常', text: '一個迪士尼角色' },
  { cat: '🎬 娛樂＆日常', text: '一種最讓人害怕的昆蟲' },
  { cat: '🎬 娛樂＆日常', text: '最想出國去的國家' },
  { cat: '🎬 娛樂＆日常', text: '一種球類運動' },
  { cat: '🎬 娛樂＆日常', text: '一種可愛的動物' },
  { cat: '🎬 娛樂＆日常', text: '下雨天在家最常做的事' },
  { cat: '🎬 娛樂＆日常', text: '出門絕對不能忘記帶的東西' },
  { cat: '🎬 娛樂＆日常', text: '一種交通工具' },
  { cat: '🎬 娛樂＆日常', text: '學校裡最喜歡的科目' },
  { cat: '🎬 娛樂＆日常', text: '一種花的名字' },
  { cat: '🎬 娛樂＆日常', text: '一個台灣縣市' },
  { cat: '🎬 娛樂＆日常', text: '一種樂器' },
  { cat: '🎬 娛樂＆日常', text: '一種職業' },
  { cat: '🎬 娛樂＆日常', text: '一種顏色' },
  { cat: '🎬 娛樂＆日常', text: '買樂透中頭獎第一件要做的事' },
  { cat: '🎬 娛樂＆日常', text: '睡前一定會做的事' }
];

export const SYNC_POSE_PROMPTS = [
  { emoji: '🦸', text: '超人飛天', tip: '拳頭往哪裡伸？左右手一樣嗎？' },
  { emoji: '🐱', text: '招財貓', tip: '舉左手還是右手？喵！' },
  { emoji: '📸', text: '觀光客拍照姿勢', tip: '比耶、比愛心還是插腰？' },
  { emoji: '🏀', text: '投籃動作', tip: '單手還是雙手投籃？' },
  { emoji: '⚾', text: '揮棒打全壘打', tip: '看左打還是右打！' },
  { emoji: '🎂', text: '許願吹蠟燭', tip: '雙手合十還是直接吹氣？' },
  { emoji: '🍜', text: '大口吸拉麵', tip: '哪隻手拿筷子？有沒有端碗？' },
  { emoji: '🎤', text: '巨星唱高音', tip: '拿麥克風的架勢要出來！' },
  { emoji: '🧘', text: '打坐冥想', tip: '手勢有沒有一模一樣？' },
  { emoji: '💪', text: '健美先生秀肌肉', tip: '單手還是雙手秀二頭肌？' },
  { emoji: '🪥', text: '早上刷牙', tip: '左右刷還是上下刷？' },
  { emoji: '🎸', text: '搖滾彈吉他', tip: '看大家的空氣吉他方向！' },
  { emoji: '🏊', text: '游泳', tip: '自由式、蛙式還是仰式？' },
  { emoji: '🏹', text: '拉弓射箭', tip: '瞄準左邊還是右邊？' },
  { emoji: '🕺', text: '迪斯可熱舞', tip: '經典復古手指天空！' },
  { emoji: '😴', text: '睡覺姿勢', tip: '合掌靠臉還是抱頭大睡？' },
  { emoji: '🙏', text: '過年拱手拜年', tip: '恭喜發財紅包拿來！' },
  { emoji: '🐰', text: '兔子耳朵', tip: '雙手比在頭頂怎麼擺？' },
  { emoji: '🦖', text: '暴龍走路', tip: '短手爪子＋張嘴咆哮！' },
  { emoji: '📱', text: '自拍喬角度', tip: '哪隻手拿手機、頭歪哪邊？' },
  { emoji: '🥊', text: '拳擊手防禦', tip: '看誰出拳、誰護臉！' },
  { emoji: '🎣', text: '釣魚拉竿', tip: '大魚上鉤啦！' },
  { emoji: '🚗', text: '開車轉方向盤', tip: '雙手握方向盤看前方！' },
  { emoji: '❤️', text: '比一個愛心', tip: '手指愛心、臉頰愛心還是頭頂大愛心？' },
  { emoji: '🫡', text: '阿兵哥敬禮', tip: '看看有沒有人舉錯手！' },
  { emoji: '😱', text: '看到蟑螂飛起來', tip: '尖叫護頭還是拿拖鞋？' },
  { emoji: '🧙', text: '魔法師施法', tip: '揮魔杖還是雙手發功？' },
  { emoji: '🐘', text: '大象長鼻子', tip: '怎麼比出大象鼻子？' },
  { emoji: '🐧', text: '企鵝走路', tip: '兩隻手怎麼擺？' },
  { emoji: '🥋', text: '功夫高手起手式', tip: '少林功夫好耶！' }
];

/* ============================================================================
 * 3. 終極密碼輸家趣味任務（倒飲料／快問快答／闔家歡小任務）
 * ============================================================================ */
export const BOMB_PENALTIES = [
  { type: '🥤 倒飲料服務', text: '擔任本輪茶水小天使！幫現場每個人把飲料或茶水加滿。' },
  { type: '🥤 倒飲料服務', text: '幫右邊兩位玩家各倒一杯飲料，並說一聲「貴賓請慢用！」' },
  { type: '🥤 倒飲料服務', text: '去拿點心或飲料來招待大家，順便幫桌上整理一下垃圾。' },
  { type: '❓ 快問快答', text: '真心話：現場這麼多人裡面，你覺得誰最容易賴床？為什麼？' },
  { type: '❓ 快問快答', text: '快問快答：5 秒內說出 3 個你最愛吃的台灣夜市小吃！' },
  { type: '❓ 快問快答', text: '真心話：分享一件你最近做過最蠢或最好笑的小糗事！' },
  { type: '❓ 快問快答', text: '快問快答：如果明天不用上班上課，你最想做什麼事？' },
  { type: '❓ 快問快答', text: '真心話：誇獎你左手邊的人 3 個真心的優點！' },
  { type: '🎭 可愛小挑戰', text: '用超浮誇的語氣對大家大喊三聲：「我是終極密碼幸運兒！」' },
  { type: '🎭 可愛小挑戰', text: '現場清唱一小段你現在腦袋裡浮現的第一首歌（至少 2 句）！' },
  { type: '🎭 可愛小挑戰', text: '做一個超級可愛的鬼臉停住 3 秒，讓大家笑出來就過關！' },
  { type: '🎭 可愛小挑戰', text: '用台語或英文自我介紹 10 秒鐘（卡詞也要硬撐完喔！）' }
];

/* ============================================================================
 * 4. 海龜湯（18 題精選：親子腦洞 / 偵探反轉 / 經典微懸疑）
 * ============================================================================ */
export const TURTLE_SOUPS = [
  {
    id: 't1',
    tag: '🌟 溫馨腦洞',
    difficulty: '★☆☆ 簡單',
    title: '半夜的蛋糕',
    surface: '小明半夜突然聽到客廳傳來腳步聲，走出去看見爸爸手裡拿著一把刀站在黑暗中，但小明非但沒有害怕，反而開心笑了起來。為什麼？',
    answer: '那天剛好過凌晨十二點是小明的生日！爸爸想給小明驚喜，摸黑在客廳切生日蛋糕並準備點蠟燭。',
    hints: [
      '爸爸手上的刀不是拿來傷害人的，而是廚房常見用具。',
      '這件事跟「過了凌晨 12 點」這個特殊時間點有關。',
      '客廳桌上放著一個慶祝用的食物！'
    ]
  },
  {
    id: 't2',
    tag: '🕵️ 經典必玩',
    difficulty: '★★☆ 中等',
    title: '消失的樓層',
    surface: '阿明住在大樓的 20 樓。每天早上出門時他都搭電梯直達 1 樓；但晚上回家時，如果電梯裡沒有別人，他只會按到 12 樓，然後再自己爬樓梯回 20 樓。只有下雨天他才會直接搭到 20 樓。為什麼？',
    answer: '阿明是個個子還很小的小朋友（或身材矮小的人），平常最高只能按到 12 樓的按鈕。只有下雨天帶著雨傘時，他才能用雨傘柄去按 20 樓！電梯有別人時則可以請對方幫忙按。',
    hints: [
      '這跟阿明本身的「身體條件」有關，大樓電梯完全沒有故障。',
      '想想下雨天出門時，每個人手上都會多帶哪一樣長長的東西？',
      '他其實很想搭到 20 樓，但平常「碰不到」20 樓的按鈕！'
    ]
  },
  {
    id: 't3',
    tag: '🌟 溫馨反轉',
    difficulty: '★☆☆ 簡單',
    title: '熄燈的瞬間',
    surface: '一名男子在海邊的屋子裡關掉燈去睡覺。隔天早上起來看電視新聞，發現海上發生了嚴重的船難，男子當場崩潰自責。為什麼？',
    answer: '這名男子是燈塔管理員！他不小心把燈塔的照明燈關掉了，導致經過的船隻看不見暗礁而觸礁發生船難。',
    hints: [
      '請注意男子的「職業」以及他住的地方在「海邊」。',
      '他關掉的那盞燈，不只是為了給自己照明而已。',
      '海上的船隻晚上非常仰賴那棟建築物的燈光指引方向！'
    ]
  },
  {
    id: 't4',
    tag: '🕵️ 腦洞推理',
    difficulty: '★★☆ 中等',
    title: '不跳傘的飛行員',
    surface: '一架飛機在空中突然故障，機上只有 4 個人，卻只剩下 3 個降落傘。但最後 4 個人竟然全都平安無事回到地面。怎麼辦到的？',
    answer: '這架飛機根本還沒起飛，它只是停在機場跑道上維修時發現故障，大家直接走下飛機就好了！（另一常見腦洞：其中一人背了書包？不，這裡是飛機還沒起飛！）',
    hints: [
      '先別急著算降落傘怎麼分，想想題目裡有一句關鍵假設嗎？',
      '題目其實是在考「思考盲點」：真的需要跳傘嗎？',
      '其實這架飛機根本還沒有飛到高空，它停在地上！'
    ]
  },
  {
    id: 't5',
    tag: '🕵️ 經典必玩',
    difficulty: '★★☆ 中等',
    title: '一杯水就治好',
    surface: '一名男子走進酒吧，向酒保要了一杯水。酒保看了一眼男子，卻突然拿出一把假槍對著他大喊一聲！男子嚇了一大跳，接著卻微笑說了聲「謝謝」就離開了。為什麼？',
    answer: '男子一直打嗝停不下來，本來想喝杯水壓一壓。酒保看出他在打嗝，於是故意嚇他一跳，結果真的把他的打嗝治好了！',
    hints: [
      '男子和酒保原本並不認識，酒保是為了幫他解決一個身體上的小困擾。',
      '男子進來點水不是因為口渴。',
      '民間流傳「嚇一跳」跟「喝水」都可以治好哪一種一直停不下來的症狀？'
    ]
  },
  {
    id: 't6',
    tag: '🌟 溫馨腦洞',
    difficulty: '★☆☆ 簡單',
    title: '沒有淋濕的散步',
    surface: '大晴天變成傾盆大雨，一對雙胞胎同時走在空曠的操場上，身上沒穿雨衣也沒撐傘，最後兩個人全身都濕透了，但哥哥卻一根頭髮也沒濕。為什麼？',
    answer: '因為哥哥是光頭，本來就一根頭髮也沒有！',
    hints: [
      '兩個人淋到的雨量其實完全一樣多。',
      '關鍵字在於「一根頭髮也沒有濕」。',
      '想像一下哥哥頭頂的造型……'
    ]
  },
  {
    id: 't7',
    tag: '👻 經典懸疑',
    difficulty: '★★★ 燒腦',
    title: '海龜湯本尊',
    surface: '一名男子走進海邊餐廳點了一碗海龜湯。他只喝了一口，臉色大變，走出餐廳後崩潰大哭。為什麼？',
    answer: '男子多年前曾與摯友遭遇船難漂流孤島，在快餓死時朋友給他喝了一碗湯，騙他說是海龜湯讓他活下來，自己卻消失了。如今他第一次喝到真正的海龜湯，發現味道完全不一樣，這才明白當年朋友其實是犧牲自己救了他（註：溫馨改編版可解釋為朋友把最後一碗珍貴的備用肉湯騙說是隨手抓的海龜湯讓給了他）。',
    hints: [
      '男子以前曾經喝過一次他「以為」是海龜湯的東西。',
      '他發現餐廳這碗「真正的海龜湯」跟他記憶中的味道完全不同。',
      '這與他過去一次險些餓死的遇難經歷有關。'
    ]
  },
  {
    id: 't8',
    tag: '🕵️ 偵探推理',
    difficulty: '★★☆ 中等',
    title: '沙漠裡的一根火柴',
    surface: '沙漠中央有一名男子趴在地上昏迷（或倒地），全身一絲不掛，身邊沒有任何腳印，手裡只緊緊握著半根折斷的火柴。發生了什麼事？',
    answer: '他和同伴搭乘的熱氣球在沙漠上空故障失去浮力，即使把所有行李和衣服全都丟下去減重依然在下墜，最後大家抽火柴決定誰要跳下去（或最後靠跳傘），抽到最短火柴的那個人只好離開氣球。',
    hints: [
      '周圍沒有腳印，代表他是從「天上」下來的。',
      '脫光衣服是為了「減輕重量」。',
      '半根折斷的火柴，是用來當作「抽籤」工具的！'
    ]
  },
  {
    id: 't9',
    tag: '🌟 親子趣味',
    difficulty: '★☆☆ 簡單',
    title: '推車去旅館破產',
    surface: '小華開開心心推著一台小車走到一家高級旅館門口，剛停下來看了一眼，就發現自己瞬間破產了！怎麼回事？',
    answer: '他正在和家人玩「大富翁」桌遊！他的棋子剛好是小汽車，走到對手蓋滿旅館的格子上，付完過路費直接破產。',
    hints: [
      '這不是現實生活中的交通事故，也沒人偷他的錢。',
      '「小車」其實非常小，一隻手就可以拿起來。',
      '這是一場全家人在客廳桌上玩的經典遊戲！'
    ]
  },
  {
    id: 't10',
    tag: '👻 經典懸疑',
    difficulty: '★★☆ 中等',
    title: '手機裡的自拍照',
    surface: '獨居的小美睡覺前習慣把手機放在床頭充電。隔天早上醒來滑相簿時，竟然發現裡面多了一張自己熟睡時的照片，小美嚇得立刻報警。為什麼？',
    answer: '因為她是獨居，房子裡明明只有她一個人，卻有人在她睡著時用她的手機近距離拍了她的睡顏——代表昨晚有陌生人潛入她的房間！',
    hints: [
      '請注意開頭兩個字：「獨居」。',
      '這張照片的拍攝角度是從床上往下拍熟睡的她。',
      '她本人睡著了不可能拍照，那按下快門的人是誰？'
    ]
  },
  {
    id: 't11',
    tag: '🕵️ 腦洞反轉',
    difficulty: '★★☆ 中等',
    title: '雙胞胎不同生日',
    surface: '小花和小草是同一天懷胎、同一個媽媽生出來的親生雙胞胎姊妹，身體完全健康，但戶口名簿上姊姊的生日卻比妹妹早了整整一年！為什麼？',
    answer: '姊姊是在 12 月 31 日晚上 11 點 58 分出生的，妹妹是在幾分鐘後的隔年 1 月 1 日凌晨 0 點 02 分出生的！所以兩人跨年了，生日差了一年！',
    hints: [
      '她們出生的時間其實只相差幾分鐘而已。',
      '重點在於她們出生的「日期與時間點」非常特別。',
      '想像一下 12 月 31 日晚上大家都在倒數的時候！'
    ]
  },
  {
    id: 't12',
    tag: '🌟 溫馨腦洞',
    difficulty: '★☆☆ 簡單',
    title: '滿屋子的水與玻璃',
    surface: '房間裡門窗緊閉，桌上沒人，地上只有一堆碎玻璃、一灘水，還有一隻倒在地上動也不動的小生命（小紅與小藍）。發生了什麼事？',
    answer: '小紅和小藍是兩隻金魚！家裡的貓咪（或風吹倒東西）把桌上的玻璃魚缸撞破了，魚缸碎裂水流滿地，金魚離開了水。',
    hints: [
      '「小紅和小藍」並不是人類喔！',
      '地上的水原本裝在那個碎掉的玻璃容器裡。',
      '什麼寵物一旦容器破了、水灑出來就會有生命危險？'
    ]
  },
  {
    id: 't13',
    tag: '🕵️ 偵探推理',
    difficulty: '★★☆ 中等',
    title: '停掉的音樂',
    surface: '燈光昏暗的場館裡，一位蒙住眼睛的表演者正一步一步往前走。突然間音樂提早停了下來，表演者當場從高處摔落！為什麼？',
    answer: '她是馬戲團的高空走鋼索表演者！因為蒙著眼睛看不見終點平台，她一直都是靠「背景音樂剛好結束」來判斷自己已經走到終點可以跨出最後一步，結果音樂提早停了，她以為到了就踩空了。',
    hints: [
      '表演者蒙住眼睛，靠的是「聽覺」來判斷位置。',
      '她當時身處非常危險的高空。',
      '背景音樂的長度原本是精準配合她的步伐設計好的！'
    ]
  },
  {
    id: 't14',
    tag: '👻 微恐推理',
    difficulty: '★★★ 燒腦',
    title: '火車過山洞',
    surface: '一位剛做完手術的男子搭火車回家，途中火車開進了一條很長的漆黑山洞，男子突然情緒崩潰大喊起來。為什麼？',
    answer: '他原本雙眼失明，剛剛才動完眼科手術重見光明！火車開進沒有開燈的漆黑山洞時，眼前突然一片全黑，他以為自己的眼睛又再次失明了，所以崩潰大喊！',
    hints: [
      '男子剛剛動的手術與他的「感官」有關。',
      '山洞裡最明顯的環境變化是什麼？',
      '眼前突然一片漆黑，讓他誤以為手術失敗了！'
    ]
  },
  {
    id: 't15',
    tag: '🌟 溫馨搞笑',
    difficulty: '★☆☆ 簡單',
    title: '兩隻手錶',
    surface: '阿傑在書房裡突然大喊一聲：「太好了！終於把這傢伙解決掉了！」然後一巴掌用力拍在牆上，牆上立刻留下一個小黑點。媽媽走進來不僅沒罵他，還稱讚他做得好。為什麼？',
    answer: '因為那是一隻吵了他整晚、吸了他好幾個包的蚊子！他終於一掌把蚊子打死了！',
    hints: [
      '阿傑解決掉的並不是人，體積非常非常小。',
      '這個小傢伙在夏天的晚上特別讓人崩潰。',
      '它會在你耳邊一直「嗡嗡嗡」叫個不停！'
    ]
  },
  {
    id: 't16',
    tag: '🕵️ 偵探推理',
    difficulty: '★★☆ 中等',
    title: '冰塊裡的秘密',
    surface: '兩個朋友去餐廳點了一模一樣的冰紅茶。A 喝得非常快，一口氣喝了三杯都沒事；B 喝得很慢，才喝半杯就拉肚子（或中毒）送醫了。為什麼？',
    answer: '問題出在「冰塊」裡！A 喝得太快，冰塊根本還沒融化就把茶喝光了；B 喝得太慢，冰塊慢慢融化進飲料裡，於是中招了。',
    hints: [
      '兩杯飲料本身成分完全相同，餐廳也沒有偏心。',
      '關鍵差異在於「喝得快」跟「喝得慢」造成了物理變化。',
      '飲料裡面哪一樣東西會隨著時間慢慢「融化」？'
    ]
  },
  {
    id: 't17',
    tag: '🌟 溫馨腦洞',
    difficulty: '★★☆ 中等',
    title: '照相館的紅燈',
    surface: '爸爸躲在一個全黑、只亮著微弱紅燈的密室裡，桌上擺滿了藥水，還拿夾子夾著好幾張陌生人的臉泡進液體裡，但全家人卻都覺得爸爸很厲害。為什麼？',
    answer: '爸爸是底片攝影師，他正在傳統「暗房」裡沖洗底片與相紙！',
    hints: [
      '這是現代手機普及以前很常見的一項專業技術。',
      '那些「陌生人的臉」其實印在紙上。',
      '傳統相機拍完底片後，需要去哪裡沖洗照片？'
    ]
  },
  {
    id: 't18',
    tag: '🕵️ 腦洞推理',
    difficulty: '★★☆ 中等',
    title: '買鞋的詭異客人',
    surface: '一名男子走進鞋店，卻堅持只買一雙「尺碼小一號」、穿起來非常緊又不舒服的鞋子，店員怎麼勸都沒用。為什麼？',
    answer: '因為這雙鞋不是買給自己穿的，他記錯尺碼——或者更經典的笑話版：他生活壓力太大，穿小一號的鞋子讓他每天回家脫鞋的那一刻覺得無比解脫快樂！（其實另一經典版：他要送給腳比他小的雙胞胎弟弟／老婆當驚喜禮物！）',
    hints: [
      '先別預設這雙鞋是買給他自己穿的，或想想「穿緊鞋唯一爽的瞬間」。',
      '他進店裡可能正在準備一個給別人的「驚喜禮物」。',
      '那個人腳的尺碼剛好比他小一號！'
    ]
  }
];

/* ============================================================================
 * 5. 節奏拍手接龍（Ｎ的倍數口號 + 逛三園主題庫）
 * ============================================================================ */
export const RHYTHM_ACTIONS = [
  '👏👏 拍手兩下',
  '🗣️ 喊「過！」',
  '🧧 喊「恭喜發財！」',
  '🙆 雙手摸頭',
  '🐶 喊「汪！」',
  '🐱 喊「喵！」'
];

export const RHYTHM_PARKS = [
  { emoji: '🍉', name: '水果園', sample: '蘋果、香蕉、西瓜、芒果、葡萄、芭樂…' },
  { emoji: '🦁', name: '動物園', sample: '獅子、企鵝、柴犬、長頸鹿、無尾熊…' },
  { emoji: '🥬', name: '蔬菜園', sample: '高麗菜、青江菜、花椰菜、紅蘿蔔、空心菜…' },
  { emoji: '🧋', name: '台灣夜市美食園', sample: '鹹酥雞、臭豆腐、地瓜球、蚵仔煎、大腸包小腸…' },
  { emoji: '🥤', name: '手搖飲料園', sample: '珍珠奶茶、四季春、冬瓜檸檬、多多綠、紅茶拿鐵…' },
  { emoji: '🏫', name: '文具用品園', sample: '鉛筆、橡皮擦、立可帶、螢光筆、尺、剪刀…' },
  { emoji: '🚗', name: '交通工具園', sample: '高鐵、捷運、腳踏車、機車、飛機、郵輪…' },
  { emoji: '🌍', name: '世界國家園', sample: '台灣、日本、韓國、美國、法國、義大利…' },
  { emoji: '🎬', name: '卡通動漫園', sample: '哆啦A夢、蠟筆小新、皮卡丘、魯夫、柯南…' },
  { emoji: '🏠', name: '家電家具園', sample: '冷氣、冰箱、吹風機、電鍋、沙發、氣炸鍋…' },
  { emoji: '🏀', name: '運動項目園', sample: '籃球、羽球、棒球、桌球、游泳、跑步…' },
  { emoji: '🍜', name: '早餐店餐點園', sample: '蛋餅、鐵板麵、蘿蔔糕、漢堡、吐司、大冰奶…' }
];

/* ============================================================================
 * 6. 我從來沒有（Never Have I Ever）75+ 精選台灣情境題庫
 * ============================================================================ */
export const NEVER_CATEGORIES = [
  {
    id: 'family',
    name: '👨‍👩‍👧 闔家歡親子版',
    prompts: [
      '我從來沒有「假裝睡著」偷聽大人講話過',
      '我從來沒有「把不愛吃的青菜」偷偷夾給別人過',
      '我從來沒有「忘記帶鑰匙」被關在門外過',
      '我從來沒有「出門後懷疑瓦斯或門沒關」又衝回家檢查過',
      '我從來沒有「在超市或夜市走丟過」',
      '我從來沒有「過年紅包還沒開學就花光過」',
      '我從來沒有「打開冰箱忘記自己要拿什麼」過',
      '我從來沒有「半夜肚子餓偷偷起來煮泡麵」過',
      '我從來沒有「看電影或卡通看到偷哭」過',
      '我從來沒有「把遙控器放進奇怪的地方找不到」過',
      '我從來沒有「穿反衣服或左右腳穿不同襪子出門」過',
      '我從來沒有「坐公車或捷運坐過站」過',
      '我從來沒有「叫錯老師或長輩名字」超尷尬過',
      '我從來沒有「假裝生病不想去上學或上班」過',
      '我從來沒有「把手機掉進廁所或湯裡面」過',
      '我從來沒有「吃東西咬到舌頭痛到飆淚」過',
      '我從來沒有「明明很飽還是硬點了甜點」過',
      '我從來沒有「唱歌大走音還理直氣壯繼續唱」過',
      '我從來沒有「鬧鐘設了五個還是全部按掉繼續睡」過',
      '我從來沒有「發票中過 1,000 元以上」過',
      '我從來沒有「拿著手機找手機」過',
      '我從來沒有「對著玻璃門撞上去過」',
      '我從來沒有「把剛買的飲料整杯打翻在地上」過',
      '我從來沒有「在浴室裡開過個人演唱會」過',
      '我從來沒有「吃完飯才發現身上沒帶錢包」過'
    ]
  },
  {
    id: 'work_school',
    name: '💼 上班族＆學生共鳴',
    prompts: [
      '我從來沒有「在上班或上課時偷偷打瞌睡」過',
      '我從來沒有「開會或上課假裝點頭，其實完全沒聽懂」過',
      '我從來沒有「把要罵主管或老師的訊息差點傳錯群組」過',
      '我從來沒有「在上班時間偷偷網購或滑社群」過',
      '我從來沒有「考前一天通宵臨時抱佛腳」過',
      '我從來沒有「跟朋友說『我快到了』其實根本剛出門」過',
      '我從來沒有「為了省運費多買了一堆不需要的東西」過',
      '我從來沒有「已讀別人訊息結果忘記回超過三天」過',
      '我從來沒有「加班或寫作業寫到懷疑人生」過',
      '我從來沒有「在公司或學校廁所滑手機超過 15 分鐘」過',
      '我從來沒有「把檔案存完結果隔天找不到存在哪」過',
      '我從來沒有「收到帳單嚇到懷疑被盜刷，結果都是自己買的」過',
      '我從來沒有「買了書或線上課程結果只看過第一頁」過',
      '我從來沒有「辦了健身房會員結果一個月去不到兩次」過',
      '我從來沒有「在視訊會議上半身穿正式、下半身穿睡褲」過',
      '我從來沒有「說『明天開始減肥』說了超過十次」過',
      '我從來沒有「忘記帶雨傘結果買了超過五把超商透明傘」過',
      '我從來沒有「寫完超長報告忘記存檔整個當機不見」過',
      '我從來沒有「在電梯裡遇到不想打招呼的人假裝猛看手機」過',
      '我從來沒有「因為怕遲到用跑百米的速度衝進教室或打卡」過',
      '我從來沒有「星期天晚上就開始憂鬱不想面對星期一」過',
      '我從來沒有「跟陌生人對到眼就尷尬點頭微笑」過',
      '我從來沒有「在安靜的辦公室或圖書館肚子超大聲咕嚕叫」過',
      '我從來沒有「飲料點微糖去冰還是覺得不夠甜」過',
      '我從來沒有「買外送點太多吃不完留到隔天當早餐」過'
    ]
  },
  {
    id: 'party_fun',
    name: '🔥 好友聚會爆笑版',
    prompts: [
      '我從來沒有「在公開場合認錯人還熱情打招呼」過',
      '我從來沒有「跟別人撞衫尷尬到想立刻回家換衣服」過',
      '我從來沒有「自拍連拍 30 張最後只選了第 1 張」過',
      '我從來沒有「不小心按到前任或暗戀對象三年前的貼文讚」過',
      '我從來沒有「半夜滑美食影片滑到直接叫外送」過',
      '我從來沒有「在 KTV 搶麥克風或幫別人切歌」過',
      '我從來沒有「說好只再滑五分鐘手機，結果滑到凌晨兩點」過',
      '我從來沒有「為了拍食物照讓全桌朋友餓著肚子等」過',
      '我從來沒有「戴著耳機講話大聲到全車都在看我」過',
      '我從來沒有「在路上不小心跌倒後假裝沒事綁鞋帶」過',
      '我從來沒有「把別人的梗記錯講完冷場三秒」過',
      '我從來沒有「因為太懶得洗碗乾脆叫外送吃免洗餐具」過',
      '我從來沒有「在朋友家過夜打呼吵醒別人」過',
      '我從來沒有「玩桌遊輸不起硬要再來一局」過',
      '我從來沒有「一邊喊沒錢一邊又買了一杯 80 元手搖飲」過',
      '我從來沒有「記不住剛認識三分鐘的人的名字」過',
      '我從來沒有「對著自動門等了三秒才發現那是要用手推的門」過',
      '我從來沒有「看鬼片嚇到把爆米花整個撒出來」過',
      '我從來沒有「去夾娃娃機投了超過 200 元還什麼都沒夾到」過',
      '我從來沒有「在別人拍大合照時剛好眨眼或表情崩壞」過',
      '我從來沒有「跟朋友約好要早起出遊結果全部睡過頭」過',
      '我從來沒有「點餐講太快把兩個餐點名字合體唸錯」過',
      '我從來沒有「以為別人在跟我揮手結果人家在跟後面的人揮」過',
      '我從來沒有「試吃賣場免費食物還假裝很認真考慮要買」過',
      '我從來沒有「現在手裡已經折下超過兩根手指」過！'
    ]
  }
];

/* ============================================================================
 * 7. 表情包模仿大賽（20 款高清卡通誇張表情 SVG + 爆笑情境台詞）
 * ============================================================================ */
export const MEME_FACES = [
  {
    id: 'shock',
    title: '週一早上鬧鐘響的瞬間',
    caption: '「什麼？！已經遲到了？！」',
    tip: '眼睛瞪到最大、嘴巴張成大 O 型、雙手捧臉！',
    bg: '#fde047',
    face: '#fff176',
    svgInner: `
      <ellipse cx="72" cy="84" rx="22" ry="26" fill="#fff" stroke="#1e293b" stroke-width="5"/>
      <ellipse cx="128" cy="84" rx="22" ry="26" fill="#fff" stroke="#1e293b" stroke-width="5"/>
      <circle cx="72" cy="86" r="6" fill="#0f172a"/>
      <circle cx="128" cy="86" r="6" fill="#0f172a"/>
      <path d="M52 54 Q72 40 90 54" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <path d="M110 54 Q128 40 148 54" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="100" cy="144" rx="24" ry="30" fill="#ef4444" stroke="#1e293b" stroke-width="5"/>
      <ellipse cx="100" cy="160" rx="14" ry="10" fill="#fca5a5"/>
      <path d="M158 55 Q172 72 162 84 Q152 72 158 55 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/>
    `
  },
  {
    id: 'smirk',
    title: '早就猜到你是臥底',
    caption: '「呵，一切都在我的掌控之中」',
    tip: '一邊眉毛挑超高、嘴角邪魅往右上方歪笑！',
    bg: '#c4b5fd',
    face: '#fde68a',
    svgInner: `
      <path d="M50 74 Q70 52 92 72" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <path d="M112 64 Q132 58 150 66" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="72" cy="90" rx="15" ry="10" fill="#fff" stroke="#1e293b" stroke-width="4"/>
      <ellipse cx="130" cy="90" rx="15" ry="7" fill="#fff" stroke="#1e293b" stroke-width="4"/>
      <circle cx="78" cy="90" r="6" fill="#0f172a"/>
      <circle cx="136" cy="90" r="5" fill="#0f172a"/>
      <path d="M74 138 Q112 146 144 120" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
      <path d="M138 115 L149 124" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
    `
  },
  {
    id: 'rage',
    title: '氣到頭頂冒煙啦',
    caption: '「誰把我的布丁吃掉了！！」',
    tip: '眉頭緊鎖成 V 字、鼻孔撐大、咬牙切齒鼓起雙頰！',
    bg: '#fca5a5',
    face: '#f87171',
    svgInner: `
      <path d="M48 64 L92 84" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
      <path d="M152 64 L108 84" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
      <circle cx="72" cy="96" r="10" fill="#fff" stroke="#1e293b" stroke-width="4"/>
      <circle cx="128" cy="96" r="10" fill="#fff" stroke="#1e293b" stroke-width="4"/>
      <circle cx="72" cy="96" r="4" fill="#0f172a"/>
      <circle cx="128" cy="96" r="4" fill="#0f172a"/>
      <rect x="64" y="128" width="72" height="28" rx="10" fill="#fff" stroke="#1e293b" stroke-width="5"/>
      <line x1="64" y1="142" x2="136" y2="142" stroke="#1e293b" stroke-width="4"/>
      <line x1="88" y1="128" x2="88" y2="156" stroke="#1e293b" stroke-width="4"/>
      <line x1="112" y1="128" x2="112" y2="156" stroke="#1e293b" stroke-width="4"/>
      <path d="M148 36 L156 44 M156 36 L148 44" stroke="#7f1d1d" stroke-width="5" stroke-linecap="round"/>
    `
  },
  {
    id: 'pleading',
    title: '拜託請我喝珍奶',
    caption: '「人家真的好想喝嘛～🥹」',
    tip: '眉毛下垂變八字眉、水汪汪大眼、嘴巴微微嘟起來！',
    bg: '#fbcfe8',
    face: '#fef08a',
    svgInner: `
      <path d="M46 72 Q68 62 86 54" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
      <path d="M154 72 Q132 62 114 54" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
      <circle cx="72" cy="96" r="22" fill="#0f172a"/>
      <circle cx="128" cy="96" r="22" fill="#0f172a"/>
      <circle cx="64" cy="88" r="8" fill="#fff"/>
      <circle cx="79" cy="103" r="4" fill="#fff"/>
      <circle cx="120" cy="88" r="8" fill="#fff"/>
      <circle cx="135" cy="103" r="4" fill="#fff"/>
      <ellipse cx="52" cy="122" rx="14" ry="8" fill="#fb7185" opacity="0.55"/>
      <ellipse cx="148" cy="122" rx="14" ry="8" fill="#fb7185" opacity="0.55"/>
      <path d="M88 140 Q100 130 112 140" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
    `
  },
  {
    id: 'dizzy',
    title: '數學題看到腦袋當機',
    caption: '「404 Not Found...靈魂出竅」',
    tip: '鬥雞眼或眼神放空、歪嘴大吐舌頭！',
    bg: '#a5f3fc',
    face: '#fde68a',
    svgInner: `
      <path d="M72 88 m-18 0 a18 18 0 1 1 36 0 a12 12 0 1 1 -24 0 a6 6 0 1 1 12 0" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
      <path d="M128 88 m-18 0 a18 18 0 1 1 36 0 a12 12 0 1 1 -24 0 a6 6 0 1 1 12 0" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
      <path d="M68 134 Q100 120 132 134" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <path d="M98 128 Q128 130 124 162 Q108 176 92 156 Z" fill="#fb7185" stroke="#1e293b" stroke-width="5"/>
      <line x1="108" y1="132" x2="112" y2="156" stroke="#be123c" stroke-width="3"/>
    `
  },
  {
    id: 'starry',
    title: '紅包打開看到藍色小朋友',
    caption: '「哇塞！！太幸福了吧🤩」',
    tip: '雙眼放光、張嘴狂喜大笑、雙手握拳在胸前！',
    bg: '#fde68a',
    face: '#fef08a',
    svgInner: `
      <polygon points="72,62 79,80 98,80 83,92 89,110 72,99 55,110 61,92 46,80 65,80" fill="#f59e0b" stroke="#1e293b" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="128,62 135,80 154,80 139,92 145,110 128,99 111,110 117,92 102,80 121,80" fill="#f59e0b" stroke="#1e293b" stroke-width="4" stroke-linejoin="round"/>
      <path d="M58 126 Q100 182 142 126 Z" fill="#ef4444" stroke="#1e293b" stroke-width="5" stroke-linejoin="round"/>
      <path d="M74 148 Q100 166 126 148" fill="#fca5a5"/>
    `
  },
  {
    id: 'sour',
    title: '咬到超酸檸檬／誤吃香菜',
    caption: '「唔嗚嗚嗚酸到五官擠一起！」',
    tip: '五官往鼻樑中央猛力擠成一團，雙眼緊閉成 > <！',
    bg: '#bef264',
    face: '#d9f99d',
    svgInner: `
      <path d="M54 74 L86 90 L54 106" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M146 74 L114 90 L146 106" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M72 134 Q82 120 92 134 Q100 148 108 134 Q118 120 128 134" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <circle cx="48" cy="118" r="10" fill="#84cc16" opacity="0.45"/>
      <circle cx="152" cy="118" r="10" fill="#84cc16" opacity="0.45"/>
    `
  },
  {
    id: 'suspicious',
    title: '聽完你剛才那句鬼話',
    caption: '「你確定……你沒在唬我？」',
    tip: '雙眼瞇成兩條細縫、斜眼瞪旁邊、嘴巴拉成一條線！',
    bg: '#cbd5e1',
    face: '#fde68a',
    svgInner: `
      <line x1="48" y1="84" x2="92" y2="84" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
      <line x1="108" y1="84" x2="152" y2="84" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
      <path d="M52 84 A18 12 0 0 0 88 84 Z" fill="#fff" stroke="#1e293b" stroke-width="4"/>
      <path d="M112 84 A18 12 0 0 0 148 84 Z" fill="#fff" stroke="#1e293b" stroke-width="4"/>
      <circle cx="80" cy="89" r="5" fill="#0f172a"/>
      <circle cx="140" cy="89" r="5" fill="#0f172a"/>
      <line x1="74" y1="138" x2="128" y2="134" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
    `
  },
  {
    id: 'goofy',
    title: '放假徹底放飛崩壞臉',
    caption: '「哈哈哈明天不用早起啦🤪」',
    tip: '一眼大一眼小（大小眼）、歪頭大吐舌頭越崩壞越好笑！',
    bg: '#fed7aa',
    face: '#fde047',
    svgInner: `
      <circle cx="70" cy="86" r="22" fill="#fff" stroke="#1e293b" stroke-width="5"/>
      <circle cx="132" cy="92" r="14" fill="#fff" stroke="#1e293b" stroke-width="5"/>
      <circle cx="76" cy="79" r="7" fill="#0f172a"/>
      <circle cx="128" cy="96" r="6" fill="#0f172a"/>
      <path d="M56 128 Q100 162 144 122" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <path d="M90 140 Q104 186 124 148" fill="#fb7185" stroke="#1e293b" stroke-width="5"/>
    `
  },
  {
    id: 'freezing',
    title: '冬天洗澡突然沒熱水',
    caption: '「冷冷冷冷冷冷死了！！」',
    tip: '縮起脖子發抖、上下牙齒露出打顫、雙手緊抱自己！',
    bg: '#bae6fd',
    face: '#7dd3fc',
    svgInner: `
      <ellipse cx="72" cy="86" rx="14" ry="18" fill="#fff" stroke="#0c4a6e" stroke-width="5"/>
      <ellipse cx="128" cy="86" rx="14" ry="18" fill="#fff" stroke="#0c4a6e" stroke-width="5"/>
      <circle cx="72" cy="86" r="5" fill="#0c4a6e"/>
      <circle cx="128" cy="86" r="5" fill="#0c4a6e"/>
      <rect x="62" y="126" width="76" height="28" rx="8" fill="#fff" stroke="#0c4a6e" stroke-width="5"/>
      <line x1="62" y1="140" x2="138" y2="140" stroke="#0c4a6e" stroke-width="3"/>
      <line x1="80" y1="126" x2="80" y2="154" stroke="#0c4a6e" stroke-width="3"/>
      <line x1="100" y1="126" x2="100" y2="154" stroke="#0c4a6e" stroke-width="3"/>
      <line x1="120" y1="126" x2="120" y2="154" stroke="#0c4a6e" stroke-width="3"/>
    `
  },
  {
    id: 'cool',
    title: '帥到自己都受不了',
    caption: '「沒辦法，天生主角光環😎」',
    tip: '手比墨鏡或手槍指大家、歪嘴自信酷笑！',
    bg: '#93c5fd',
    face: '#fde047',
    svgInner: `
      <rect x="42" y="68" width="52" height="34" rx="10" fill="#0f172a"/>
      <rect x="106" y="68" width="52" height="34" rx="10" fill="#0f172a"/>
      <line x1="92" y1="80" x2="108" y2="80" stroke="#0f172a" stroke-width="8"/>
      <line x1="52" y1="76" x2="66" y2="92" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
      <line x1="116" y1="76" x2="130" y2="92" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
      <path d="M74 134 Q106 154 136 126" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
    `
  },
  {
    id: 'clown',
    title: '原來小丑竟然是我自己',
    caption: '「哈哈哈我沒事，我超開心🤡」',
    tip: '硬擠出超誇張大假笑、但眼神充滿無奈與心酸！',
    bg: '#fecdd3',
    face: '#ffffff',
    svgInner: `
      <circle cx="72" cy="84" r="10" fill="#0f172a"/>
      <circle cx="128" cy="84" r="10" fill="#0f172a"/>
      <circle cx="100" cy="108" r="16" fill="#ef4444" stroke="#991b1b" stroke-width="4"/>
      <path d="M56 132 Q100 172 144 132" fill="none" stroke="#ef4444" stroke-width="10" stroke-linecap="round"/>
      <circle cx="48" cy="112" r="12" fill="#fda4af" opacity="0.7"/>
      <circle cx="152" cy="112" r="12" fill="#fda4af" opacity="0.7"/>
    `
  },
  {
    id: 'villain',
    title: '心裡正在打壞主意',
    caption: '「嘿嘿嘿…等下你就知道😈」',
    tip: '雙手邪惡搓手、眉毛壓低、露齒奸笑！',
    bg: '#d8b4fe',
    face: '#c084fc',
    svgInner: `
      <path d="M46 66 L90 84" stroke="#1e1b4b" stroke-width="7" stroke-linecap="round"/>
      <path d="M154 66 L110 84" stroke="#1e1b4b" stroke-width="7" stroke-linecap="round"/>
      <circle cx="72" cy="96" r="9" fill="#fef08a" stroke="#1e1b4b" stroke-width="4"/>
      <circle cx="128" cy="96" r="9" fill="#fef08a" stroke="#1e1b4b" stroke-width="4"/>
      <path d="M62 128 Q100 166 138 128 Z" fill="#fff" stroke="#1e1b4b" stroke-width="5"/>
    `
  },
  {
    id: 'sleepy',
    title: '假裝有在聽其實快睡著',
    caption: '「嗯嗯…對…好有道理…Zzz」',
    tip: '眼皮垂掉一半變死魚眼、嘴巴微張打大哈欠！',
    bg: '#e2e8f0',
    face: '#fde68a',
    svgInner: `
      <path d="M52 88 Q72 98 92 88" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <path d="M108 88 Q128 98 148 88" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="100" cy="142" rx="18" ry="22" fill="#0f172a"/>
      <path d="M148 48 L166 48 L150 66 L168 66" fill="none" stroke="#6366f1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    `
  },
  {
    id: 'lego',
    title: '光腳踩到樂高積木',
    caption: '「（無聲宇宙級大崩潰！！）」',
    tip: '仰頭緊閉雙眼、張嘴無聲吶喊、雙手抱頭！',
    bg: '#fca5a5',
    face: '#fdba74',
    svgInner: `
      <path d="M52 72 L86 92 M86 72 L52 92" stroke="#7c2d12" stroke-width="7" stroke-linecap="round"/>
      <path d="M114 72 L148 92 M148 72 L114 92" stroke="#7c2d12" stroke-width="7" stroke-linecap="round"/>
      <path d="M64 150 Q100 108 136 150 Q100 174 64 150 Z" fill="#991b1b" stroke="#1e293b" stroke-width="5"/>
    `
  },
  {
    id: 'think',
    title: '假裝很有深度的思考',
    caption: '「嗯……案情並不單純🤔」',
    tip: '手托下巴、眉頭一高一低、眼神飄向左上角！',
    bg: '#fde68a',
    face: '#fef08a',
    svgInner: `
      <path d="M52 68 Q70 58 88 68" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
      <path d="M112 72 L146 62" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
      <circle cx="72" cy="92" r="10" fill="#0f172a"/>
      <circle cx="128" cy="92" r="10" fill="#0f172a"/>
      <circle cx="68" cy="88" r="3" fill="#fff"/>
      <circle cx="124" cy="88" r="3" fill="#fff"/>
      <path d="M84 138 Q104 132 122 140" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
    `
  },
  {
    id: 'peek',
    title: '看鬼片想偷看又不敢看',
    caption: '「走掉了沒？跟我說走掉了沒！」',
    tip: '雙手張開手指遮住臉，從指縫中露出超緊張的一隻眼睛！',
    bg: '#fbcfe8',
    face: '#fde68a',
    svgInner: `
      <circle cx="74" cy="92" r="16" fill="#fff" stroke="#1e293b" stroke-width="5"/>
      <circle cx="74" cy="92" r="7" fill="#0f172a"/>
      <path d="M112 92 Q128 82 144 92" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <rect x="44" y="108" width="112" height="58" rx="20" fill="#fed7aa" stroke="#1e293b" stroke-width="5"/>
      <line x1="74" y1="108" x2="74" y2="156" stroke="#1e293b" stroke-width="4"/>
      <line x1="100" y1="108" x2="100" y2="156" stroke="#1e293b" stroke-width="4"/>
      <line x1="126" y1="108" x2="126" y2="156" stroke="#1e293b" stroke-width="4"/>
    `
  },
  {
    id: 'awkward',
    title: '剛被老師／主管突然點名',
    caption: '「呃…哈哈…我剛剛其實有在聽…」',
    tip: '僵硬尷尬露齒假笑、眼睛飄向旁邊、頭冒一滴大冷汗！',
    bg: '#bfdbfe',
    face: '#fef08a',
    svgInner: `
      <circle cx="72" cy="88" r="14" fill="#fff" stroke="#1e293b" stroke-width="4"/>
      <circle cx="128" cy="88" r="14" fill="#fff" stroke="#1e293b" stroke-width="4"/>
      <circle cx="78" cy="88" r="6" fill="#0f172a"/>
      <circle cx="134" cy="88" r="6" fill="#0f172a"/>
      <rect x="64" y="128" width="72" height="22" rx="11" fill="#fff" stroke="#1e293b" stroke-width="5"/>
      <line x1="88" y1="128" x2="88" y2="150" stroke="#1e293b" stroke-width="3"/>
      <line x1="112" y1="128" x2="112" y2="150" stroke="#1e293b" stroke-width="3"/>
      <path d="M156 50 Q170 70 158 84 Q146 70 156 50 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/>
    `
  },
  {
    id: 'partywin',
    title: '統一發票竟然中了兩百塊',
    caption: '「今晚加菜！我請客喝養樂多🥳」',
    tip: '燦爛瞇眼大笑、嘴巴嘟起吹派對哨、雙手歡呼！',
    bg: '#a7f3d0',
    face: '#fde047',
    svgInner: `
      <path d="M52 92 Q72 72 92 92" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
      <path d="M108 92 Q128 72 148 92" fill="none" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
      <circle cx="100" cy="136" r="14" fill="#ef4444" stroke="#1e293b" stroke-width="5"/>
      <polygon points="108,136 168,120 168,154" fill="#38bdf8" stroke="#1e293b" stroke-width="4" stroke-linejoin="round"/>
      <polygon points="62,48 100,14 138,48" fill="#f43f5e" stroke="#1e293b" stroke-width="4" stroke-linejoin="round"/>
    `
  },
  {
    id: 'ascend',
    title: '終於下班／考完最後一科',
    caption: '「自由了～人生太美好了😮‍💨」',
    tip: '頭往後仰、雙眼閉上露出極致幸福昇天微笑！',
    bg: '#ddd6fe',
    face: '#fef08a',
    svgInner: `
      <path d="M52 94 Q72 108 92 94" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <path d="M108 94 Q128 108 148 94" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="52" cy="116" rx="14" ry="8" fill="#fb7185" opacity="0.5"/>
      <ellipse cx="148" cy="116" rx="14" ry="8" fill="#fb7185" opacity="0.5"/>
      <path d="M74 134 Q100 156 126 134" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="100" cy="30" rx="34" ry="9" fill="none" stroke="#f59e0b" stroke-width="6"/>
    `
  }
];

export function renderMemeSvg(meme) {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${meme.title}">
      <rect width="200" height="200" rx="28" fill="${meme.bg}"/>
      <circle cx="100" cy="106" r="72" fill="${meme.face}" stroke="#1e293b" stroke-width="6"/>
      ${meme.svgInner}
    </svg>
  `;
}

// 輔助：從任意 YouTube 網址擷取 11 碼 Video ID
export function extractYoutubeId(input) {
  if (!input) return null;
  const s = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m) return m[1];
  }
  return null;
}

/* ============================================================================
 * 8. 🐺 狼人殺角色能力卡與預設板子設定 (6～12 人)
 * ============================================================================ */
export const WEREWOLF_ROLES = {
  werewolf: {
    id: 'werewolf',
    name: '狼人',
    emoji: '🐺',
    team: 'wolf',
    teamLabel: '狼人陣營（壞人）',
    ability: '每天夜晚睜眼與狼隊友相認，共同指定襲擊 1 位玩家。白天偽裝好人混淆視聽！',
    tip: '🎯 勝利條件：消滅全部神職或全部平民（屠邊）即獲勝！'
  },
  seer: {
    id: 'seer',
    name: '預言家',
    emoji: '🔮',
    team: 'good',
    teamLabel: '神職（好人陣營）',
    ability: '每晚可睜眼查驗 1 位玩家的真實陣營（好人／狼人），是好人陣營的核心燈塔！',
    tip: '🎯 技巧：報出查驗金水／查殺資訊，帶領大家投出狼人！'
  },
  witch: {
    id: 'witch',
    name: '女巫',
    emoji: '🧪',
    team: 'good',
    teamLabel: '神職（好人陣營）',
    ability: '擁有 1 瓶解藥與 1 瓶毒藥（整局各限一次）。解藥可救回當晚被襲擊者；毒藥可毒殺任一玩家（同晚不可雙藥齊用）。',
    tip: '🎯 技巧：第一晚通常用解藥救人，留好毒藥精準帶走狼人！'
  },
  hunter: {
    id: 'hunter',
    name: '獵人',
    emoji: '🏹',
    team: 'good',
    teamLabel: '神職（好人陣營）',
    ability: '遭狼人襲擊或白天被放逐出局時，可立刻亮牌開槍帶走場上任 1 位玩家！（注意：被女巫毒殺時無法開槍）',
    tip: '🎯 技巧：關鍵時刻亮身分震懾狼人，出局時精準開槍！'
  },
  guard: {
    id: 'guard',
    name: '守衛',
    emoji: '🛡️',
    team: 'good',
    teamLabel: '神職（好人陣營）',
    ability: '每晚可守護 1 位玩家免受狼人襲擊（包含自己），但不可連續兩晚守護同一人！',
    tip: '🎯 注意：避免跟女巫同晚同時救同一人（同守同救通常會失效喔！）。'
  },
  villager: {
    id: 'villager',
    name: '平民',
    emoji: '🙂',
    team: 'good',
    teamLabel: '平民（好人陣營）',
    ability: '沒有夜晚特殊技能，靠敏銳聽力抓出狼人發言破綻，白天用神聖一票送狼人出局！',
    tip: '🎯 技巧：表水要誠懇清楚，別幫狼人擋刀！'
  }
};

export function buildWerewolfDeck(playerCount, { useHunter = true, useGuard = false } = {}) {
  const n = Math.min(12, Math.max(6, Number(playerCount) || 8));
  const wolfCount = n <= 7 ? 2 : n <= 11 ? 3 : 4;
  const roles = [];
  for (let i = 0; i < wolfCount; i++) roles.push('werewolf');
  roles.push('seer', 'witch');
  if (useHunter && roles.length < n) roles.push('hunter');
  if (useGuard && roles.length < n) roles.push('guard');
  while (roles.length < n) roles.push('villager');
  return roles;
}

/* ============================================================================
 * 9. ⚔️ 阿瓦隆角色能力卡、官方人數配置與任務人數表 (5～10 人)
 * ============================================================================ */
export const AVALON_ROLES = {
  merlin: {
    id: 'merlin',
    name: '梅林',
    emoji: '🧙',
    team: 'good',
    teamLabel: '藍方・正義陣營',
    ability: '開局夜晚即可知道場上所有壞人是誰（莫德雷德除外），引導好人選出正確的出任務隊伍！',
    tip: '⚠️ 致命弱點：千萬不能暴露身分！就算好人贏 3 輪，刺客猜中你是梅林就會反殺！'
  },
  percival: {
    id: 'percival',
    name: '派西維爾',
    emoji: '🛡️',
    team: 'good',
    teamLabel: '藍方・正義陣營',
    ability: '開局夜晚可看到「梅林」與「莫甘娜」兩人，但不知道誰是真的梅林、誰是假冒的！',
    tip: '🎯 任務：觀察兩位候選人發言，分辨真梅林並幫他擋刀偽裝！'
  },
  loyal: {
    id: 'loyal',
    name: '亞瑟的忠臣',
    emoji: '⚔️',
    team: 'good',
    teamLabel: '藍方・正義陣營',
    ability: '正義陣營核心戰力，沒有夜晚情報。出任務時永遠只能投「✅ 任務成功」！',
    tip: '🎯 任務：分析每輪投票與誰出任務失敗，抓出隱藏的紅方壞人！'
  },
  assassin: {
    id: 'assassin',
    name: '刺客',
    emoji: '🗡️',
    team: 'evil',
    teamLabel: '紅方・邪惡陣營',
    ability: '與其他壞人相認並暗中破壞任務。若藍方先完成 3 次任務，刺客擁有最後一次指認「梅林」絕殺逆轉的權力！',
    tip: '🎯 技巧：全程仔細觀察是誰在偷偷帶風向、好像什麼都知道！'
  },
  morgana: {
    id: 'morgana',
    name: '莫甘娜',
    emoji: '🧙‍♀️',
    team: 'evil',
    teamLabel: '紅方・邪惡陣營',
    ability: '會偽裝成梅林出現在派西維爾的視野中，專門擾亂派西維爾的判斷！',
    tip: '🎯 技巧：大膽假裝自己是梅林騙取派西維爾信任，順便套出真梅林！'
  },
  mordred: {
    id: 'mordred',
    name: '莫德雷德',
    emoji: '👑',
    team: 'evil',
    teamLabel: '紅方・邪惡陣營',
    ability: '邪惡首領！梅林在夜晚「看不見」你的壞人身分，讓梅林也誤以為你是好人！',
    tip: '🎯 技巧：連梅林都信任你，找準關鍵輪次一舉破壞任務！'
  },
  oberon: {
    id: 'oberon',
    name: '奧伯倫',
    emoji: '👻',
    team: 'evil',
    teamLabel: '紅方・孤狼邪惡',
    ability: '孤軍奮戰的邪惡角色：你不知道壞人隊友是誰，其他壞人也看不見你（但梅林看得到你！）。',
    tip: '🎯 技巧：小心別跟隊友同輪一起投失敗票浪費子彈，或趁亂攪局！'
  },
  minion: {
    id: 'minion',
    name: '莫德雷德的爪牙',
    emoji: '😈',
    team: 'evil',
    teamLabel: '紅方・邪惡陣營',
    ability: '夜晚與壞人隊友相認，配合演戲取得好人信任並在任務中偷偷投入「❌ 任務失敗」！',
    tip: '🎯 技巧：前幾輪可適度演好人，關鍵輪次果斷背刺！'
  }
};

export const AVALON_BOARD_CONFIG = {
  5:  { good: 3, evil: 2, quests: [2, 3, 2, 3, 3], twoFailsRound4: false },
  6:  { good: 4, evil: 2, quests: [2, 3, 4, 3, 4], twoFailsRound4: false },
  7:  { good: 4, evil: 3, quests: [2, 3, 3, 4, 4], twoFailsRound4: true },
  8:  { good: 5, evil: 3, quests: [3, 4, 4, 5, 5], twoFailsRound4: true },
  9:  { good: 6, evil: 3, quests: [3, 4, 4, 5, 5], twoFailsRound4: true },
  10: { good: 6, evil: 4, quests: [3, 4, 4, 5, 5], twoFailsRound4: true }
};

export function buildAvalonDeck(playerCount, { usePercivalMorgana = true, useMordred = false, useOberon = false } = {}) {
  const n = Math.min(10, Math.max(5, Number(playerCount) || 6));
  const cfg = AVALON_BOARD_CONFIG[n];
  const goodRoles = ['merlin'];
  const evilRoles = ['assassin'];

  if (usePercivalMorgana && cfg.good >= 2 && cfg.evil >= 2) {
    goodRoles.push('percival');
    evilRoles.push('morgana');
  }
  if (useMordred && evilRoles.length < cfg.evil) evilRoles.push('mordred');
  if (useOberon && evilRoles.length < cfg.evil) evilRoles.push('oberon');

  while (goodRoles.length < cfg.good) goodRoles.push('loyal');
  while (evilRoles.length < cfg.evil) evilRoles.push('minion');

  return [...goodRoles, ...evilRoles];
}

/* ============================================================================
 * 10. 🧩 Emoji 猜謎（48 題：諧音梗含🍬🐺螳螂 / 台灣美食 / 經典電影 / 成語動腦）
 * ============================================================================ */
export const EMOJI_RIDDLE_CATS = [
  { id: 'all', label: '🎲 綜合全開 (84)' },
  { id: 'pun', label: '😂 爆笑諧音' },
  { id: 'food', label: '🧋 台灣美食' },
  { id: 'landmark', label: '🏞️ 台灣景點' },
  { id: 'cny', label: '🧧 過年習俗' },
  { id: 'animal_pun', label: '🐾 動物諧音' },
  { id: 'movie', label: '🎬 電影動畫' },
  { id: 'idiom', label: '📚 成語動腦' }
];

export const EMOJI_RIDDLES = [
  // --- 😂 台灣諧音梗（12 題，第一題就是經典 🍬🐺 螳螂！） ---
  {
    id: 'e_p1', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🍬🐺',
    answer: '螳螂',
    aliases: ['螳螂'],
    hint: '是一種昆蟲，把兩個表情名字唸快一點！',
    explain: '「糖＋狼」＝糖狼 → 唸快一點就是「螳螂」啦！🤣',
    funnyWrongs: ['糖狼', '甜狼', '吃糖的狗']
  },
  {
    id: 'e_p2', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🦆🍐⛰️',
    answer: '壓力山大',
    aliases: ['壓力山大', '鴨梨山大'],
    hint: '上班族與學生常喊的 4 字心情寫照！',
    explain: '「鴨＋梨＋山」＝鴨梨山大 → 諧音「壓力山大」！',
    funnyWrongs: ['鴨梨山', '烤鴨水果山', '鴨子爬山']
  },
  {
    id: 'e_p3', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🐔🍯',
    answer: '機密',
    aliases: ['機密', '絕密'],
    hint: '特務最常保管的 2 字重要文件！',
    explain: '「雞＋蜜」＝雞蜜 → 諧音「機密」！',
    funnyWrongs: ['蜂蜜烤雞', '蜜汁雞腿', '甜雞']
  },
  {
    id: 'e_p4', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🧅💡',
    answer: '聰明',
    aliases: ['聰明'],
    hint: '誇獎別人腦袋很靈光的 2 字形容詞！',
    explain: '「蔥＋明（燈泡發亮）」＝蔥明 → 諧音「聰明」！',
    funnyWrongs: ['蔥燈', '洋蔥發光', '大蒜靈感']
  },
  {
    id: 'e_p5', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🍌💧',
    answer: '膠水',
    aliases: ['膠水'],
    hint: '文具盒裡黏東西必備的 2 字用品！',
    explain: '「蕉＋水」＝蕉水 → 諧音「膠水」！',
    funnyWrongs: ['香蕉汁', '香蕉流汗', '水果水']
  },
  {
    id: 'e_p6', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🍑🏃',
    answer: '逃跑',
    aliases: ['逃跑'],
    hint: '遇到危險時雙腳立刻做的 2 字動作！',
    explain: '「桃＋跑」＝桃跑 → 諧音「逃跑」！',
    funnyWrongs: ['屁股在跑', '水蜜桃運動', '追桃子']
  },
  {
    id: 'e_p7', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🥜❤️',
    answer: '花心',
    aliases: ['花心'],
    hint: '形容談戀愛不專一的 2 字詞！',
    explain: '「花生（花）＋心」＝花心！',
    funnyWrongs: ['花生愛心', '愛吃花生', '堅果戀愛']
  },
  {
    id: 'e_p8', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🧄👋',
    answer: '算了吧',
    aliases: ['算了吧', '算了', '蒜了吧'],
    hint: '懶得計較時揮揮手說的 3 字口頭禪！',
    explain: '「蒜＋掰（揮手）」＝蒜掰 → 諧音「算了吧」！',
    funnyWrongs: ['大蒜再見', '蒜泥狠', '揮手洋蔥']
  },
  {
    id: 'e_p9', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🍓🧠',
    answer: '沒頭腦',
    aliases: ['沒頭腦', '沒腦', '沒腦袋'],
    hint: '吐槽朋友忘東忘西常說的 3 字！',
    explain: '「莓（沒）＋腦」＝莓腦 → 諧音「沒頭腦／沒腦」！',
    funnyWrongs: ['草莓腦袋', '粉紅思維', '水果很聰明']
  },
  {
    id: 'e_p10', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🍊🏆',
    answer: '成功',
    aliases: ['成功'],
    hint: '努力之後最想達成的 2 字結果！',
    explain: '「橙＋功（獎盃戰功）」＝橙功 → 諧音「成功」！',
    funnyWrongs: ['橘子冠軍', '柳丁第一名', '水果獎盃']
  },
  {
    id: 'e_p11', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🍐👋',
    answer: '離別',
    aliases: ['離別', '離開'],
    hint: '朋友要分開道別的 2 字詞！',
    explain: '「梨＋揮手道別」＝梨別 → 諧音「離別」！',
    funnyWrongs: ['梨子掰掰', '買水果回家', '蘋果再見']
  },
  {
    id: 'e_p12', cat: 'pun', catLabel: '😂 爆笑諧音',
    emojis: '🐝🔥',
    answer: '烽火',
    aliases: ['烽火'],
    hint: '古代邊境燃起通報戰事的 2 字信號！',
    explain: '「蜂＋火」＝蜂火 → 諧音「烽火」！',
    funnyWrongs: ['烤蜜蜂', '發火的蜜蜂', '火燒蜂窩']
  },

  // --- 🧋 台灣美食（12 題） ---
  {
    id: 'e_f1', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🧋⚫⚪',
    answer: '珍珠奶茶',
    aliases: ['珍珠奶茶', '珍奶', '波霸奶茶'],
    hint: '台灣之光國民手搖飲（4 字）！',
    explain: '手搖茶＋黑白 Q 彈粉圓＝台灣靈魂「珍珠奶茶」！',
    funnyWrongs: ['黑白奶茶', '圍棋飲料', '泡泡茶']
  },
  {
    id: 'e_f2', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🦨⬜🔥',
    answer: '臭豆腐',
    aliases: ['臭豆腐'],
    hint: '越臭越香的台灣夜市神級小吃（3 字）！',
    explain: '臭鼬（臭）＋白方塊（豆腐）＋大火酥炸＝「臭豆腐」！',
    funnyWrongs: ['烤臭鼬', '臭磚塊', '放屁白方塊']
  },
  {
    id: 'e_f3', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🦪🍳',
    answer: '蚵仔煎',
    aliases: ['蚵仔煎', '牡蠣煎'],
    hint: '淋上粉紅甜辣醬的台灣夜市經典（3 字）！',
    explain: '生蠔蚵仔＋平底鍋煎蛋＝「蚵仔煎」！',
    funnyWrongs: ['生蠔荷包蛋', '海鮮炒蛋', '貝殼蛋']
  },
  {
    id: 'e_f4', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🌭🤏🌭',
    answer: '大腸包小腸',
    aliases: ['大腸包小腸'],
    hint: '糯米腸夾烤香腸的夜市名物（5 字）！',
    explain: '大香腸包著小小香腸＝台灣經典「大腸包小腸」！',
    funnyWrongs: ['雙層熱狗', '大小熱狗堡', '香腸兄弟']
  },
  {
    id: 'e_f5', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🌞🍪',
    answer: '太陽餅',
    aliases: ['太陽餅'],
    hint: '台中最有名、一咬掉滿地酥屑的伴手禮（3 字）！',
    explain: '太陽＋餅乾＝台中名產「太陽餅」！',
    funnyWrongs: ['陽光餅乾', '向日葵甜點', '熱熱餅乾']
  },
  {
    id: 'e_f6', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🍍🍰',
    answer: '鳳梨酥',
    aliases: ['鳳梨酥'],
    hint: '觀光客來台灣必掃貨的方塊伴手禮（3 字）！',
    explain: '鳳梨＋糕點酥餅＝「鳳梨酥」！',
    funnyWrongs: ['鳳梨蛋糕', '水果派', '熱帶甜點']
  },
  {
    id: 'e_f7', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🐄🍜',
    answer: '牛肉麵',
    aliases: ['牛肉麵'],
    hint: '分紅燒跟清燉的台灣國民麵食（3 字）！',
    explain: '牛＋熱呼呼湯麵＝台灣必吃「牛肉麵」！',
    funnyWrongs: ['牛奶拉麵', '乳牛泡麵', '牛雜湯']
  },
  {
    id: 'e_f8', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🐷🍚',
    answer: '滷肉飯',
    aliases: ['滷肉飯', '肉燥飯'],
    hint: '淋滿香噴噴肉汁的國民美食（3 字）！',
    explain: '豬肉＋白飯＝每間台灣小吃店必賣的「滷肉飯」！',
    funnyWrongs: ['豬排飯', '控肉飯', '培根飯']
  },
  {
    id: 'e_f9', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🍠⚽',
    answer: '地瓜球',
    aliases: ['地瓜球', 'QQ蛋'],
    hint: '夜市大鍋用力壓出來的空心點心（3 字）！',
    explain: '地瓜＋圓滾滾的球＝「地瓜球」！',
    funnyWrongs: ['地瓜踢足球', '番薯運動', '番薯圓']
  },
  {
    id: 'e_f10', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🌶️🦆🩸',
    answer: '麻辣鴨血',
    aliases: ['麻辣鴨血', '鴨血'],
    hint: '臭豆腐的好搭檔、吃火鍋必點（4 字）！',
    explain: '辣椒（麻辣）＋鴨＋血＝「麻辣鴨血」！',
    funnyWrongs: ['辣味烤鴨', '受傷的辣鴨', '胡椒鴨']
  },
  {
    id: 'e_f11', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🐔🧂🌶️',
    answer: '鹹酥雞',
    aliases: ['鹹酥雞', '鹽酥雞'],
    hint: '配上九層塔與蒜片的邪惡宵夜（3 字）！',
    explain: '雞＋鹽巴＋胡椒辣椒＝「鹹酥雞」！',
    funnyWrongs: ['辣味雞排', '胡椒烤雞', '三杯雞']
  },
  {
    id: 'e_f12', cat: 'food', catLabel: '🧋 台灣美食',
    emojis: '🥚🥞',
    answer: '蛋餅',
    aliases: ['蛋餅'],
    hint: '台灣早餐店加起司、加玉米都超搭（2 字）！',
    explain: '雞蛋＋煎餅＝台灣人最愛的早餐「蛋餅」！',
    funnyWrongs: ['雞蛋鬆餅', '歐姆蛋', '蔥油餅']
  },

  // --- 🎬 經典電影與動畫（12 題） ---
  {
    id: 'e_m1', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🚢🧊💔',
    answer: '鐵達尼號',
    aliases: ['鐵達尼號', '泰坦尼克號'],
    hint: '傑克與蘿絲在船頭張開雙臂的經典大片（4 字）！',
    explain: '豪華郵輪撞冰山＋心碎愛情＝《鐵達尼號》！',
    funnyWrongs: ['冰山輪船', '海上失戀', '破冰船']
  },
  {
    id: 'e_m2', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🦁👑',
    answer: '獅子王',
    aliases: ['獅子王'],
    hint: '辛巴在榮耀石被高高舉起的迪士尼經典（3 字）！',
    explain: '獅子＋皇冠＝《獅子王》！',
    funnyWrongs: ['森林國王', '動物皇帝', '萬獸之王']
  },
  {
    id: 'e_m3', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🕷️🧑',
    answer: '蜘蛛人',
    aliases: ['蜘蛛人', '蜘蛛俠'],
    hint: '能力越大責任越大的漫威英雄（3 字）！',
    explain: '蜘蛛＋人＝《蜘蛛人》！',
    funnyWrongs: ['昆蟲超人', '爬牆大叔', '養蜘蛛的人']
  },
  {
    id: 'e_m4', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '❄️👸⛄',
    answer: '冰雪奇緣',
    aliases: ['冰雪奇緣'],
    hint: '艾莎大唱 Let It Go 的超紅動畫（4 字）！',
    explain: '雪花＋女王＋雪寶＝《冰雪奇緣》！',
    funnyWrongs: ['白雪公主', '雪人女王', '冬天公主']
  },
  {
    id: 'e_m5', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🦖🏞️',
    answer: '侏羅紀公園',
    aliases: ['侏羅紀公園', '侏羅紀世界'],
    hint: '一堆復活恐龍追著遊客跑的經典系列（5 字）！',
    explain: '暴龍＋公園＝《侏羅紀公園》！',
    funnyWrongs: ['恐龍世界', '暴龍去郊遊', '動物園恐龍']
  },
  {
    id: 'e_m6', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '⚡👓🧙',
    answer: '哈利波特',
    aliases: ['哈利波特'],
    hint: '額頭有閃電疤痕、念霍格華茲魔法學校（4 字）！',
    explain: '閃電＋眼鏡＋魔法師＝《哈利波特》！',
    funnyWrongs: ['閃電巫師', '魔法阿公', '戴眼鏡法師']
  },
  {
    id: 'e_m7', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🐼🥋',
    answer: '功夫熊貓',
    aliases: ['功夫熊貓'],
    hint: '超愛吃麵跟包子的神龍大俠（4 字）！',
    explain: '熊貓＋武術道服＝《功夫熊貓》！',
    funnyWrongs: ['空手道熊貓', '熊貓打架', '柔道熊']
  },
  {
    id: 'e_m8', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🎈🏠👴',
    answer: '天外奇蹟',
    aliases: ['天外奇蹟', '飛屋環遊記'],
    hint: '把整棟房子綁上滿滿氣球飛上天空的感人動畫（4 字）！',
    explain: '氣球＋房子＋老爺爺＝皮克斯經典《天外奇蹟》！',
    funnyWrongs: ['氣球屋', '阿公飛上天', '移動城堡']
  },
  {
    id: 'e_m9', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🚂👻🛁',
    answer: '神隱少女',
    aliases: ['神隱少女', '千與千尋'],
    hint: '爸媽亂吃東西變成豬、湯屋與無臉男（4 字）！',
    explain: '海上火車＋無臉男鬼魂＋油屋澡堂＝宮崎駿神作《神隱少女》！',
    funnyWrongs: ['幽靈列車', '阿飄泡澡', '鬼滅無限列車']
  },
  {
    id: 'e_m10', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🤖🧹🌱',
    answer: '瓦力',
    aliases: ['瓦力', '機器人總動員'],
    hint: '獨自留在地球壓縮垃圾、保護小嫩芽的機器人（2 字）！',
    explain: '機器人＋打掃＋小嫩芽＝皮克斯神作《瓦力》！',
    funnyWrongs: ['掃地機器人', '園丁機器人', '環保超人']
  },
  {
    id: 'e_m11', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🤡🎈',
    answer: '牠',
    aliases: ['牠', '小丑回魂'],
    hint: '水溝裡拿著紅氣球的超恐怖電影（1 字）！',
    explain: '恐怖小丑＋紅氣球＝史蒂芬金經典驚悚片《牠》！',
    funnyWrongs: ['小丑', '馬戲團派對', '氣球小丑']
  },
  {
    id: 'e_m12', cat: 'movie', catLabel: '🎬 電影動畫',
    emojis: '🏎️💨👨‍👩‍👧',
    answer: '玩命關頭',
    aliases: ['玩命關頭', '速度與激情'],
    hint: '唐老大一邊飆車一邊喊「Family！」（4 字）！',
    explain: '極速賽車＋永遠把家人掛嘴邊＝《玩命關頭》！',
    funnyWrongs: ['全家去飆車', '閃電麥坤', '爸爸開車超快']
  },

  // --- 📚 成語動腦題（12 題） ---
  {
    id: 'e_i1', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🐍🦶',
    answer: '畫蛇添足',
    aliases: ['畫蛇添足'],
    hint: '比喻多此一舉反弄巧成拙的 4 字成語！',
    explain: '蛇本來沒有腳卻多加了腳＝「畫蛇添足」！',
    funnyWrongs: ['蛇走路', '長腳的蛇', '蛇踢人']
  },
  {
    id: 'e_i2', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🐴🐴🐯🐯',
    answer: '馬馬虎虎',
    aliases: ['馬馬虎虎'],
    hint: '形容做事草率敷衍、隨便過關的 4 字成語！',
    explain: '兩匹馬＋兩隻老虎＝「馬馬虎虎」！',
    funnyWrongs: ['龍馬精神', '虎頭蛇尾', '動物園']
  },
  {
    id: 'e_i3', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🐸🕳️🌌',
    answer: '井底之蛙',
    aliases: ['井底之蛙'],
    hint: '比喻見識短淺的 4 字成語！',
    explain: '青蛙待在深洞裡只看到頭頂一小片星空＝「井底之蛙」！',
    funnyWrongs: ['青蛙看星星', '宇宙青蛙', '跳洞青蛙']
  },
  {
    id: 'e_i4', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🐔🗣️🦆🗣️',
    answer: '雞同鴨講',
    aliases: ['雞同鴨講'],
    hint: '形容雙方完全無法溝通的 4 字成語！',
    explain: '雞跟鴨各講各的誰也聽不懂＝「雞同鴨講」！',
    funnyWrongs: ['雞犬不寧', '家禽聊天', '吵架的鳥']
  },
  {
    id: 'e_i5', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🦊👑🐯',
    answer: '狐假虎威',
    aliases: ['狐假虎威'],
    hint: '倚仗別人權勢欺壓人的 4 字成語！',
    explain: '狐狸借老虎的威風當老大＝「狐假虎威」！',
    funnyWrongs: ['老虎國王', '狐狸愛老虎', '森林大王']
  },
  {
    id: 'e_i6', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🪨✌️🐦',
    answer: '一石二鳥',
    aliases: ['一石二鳥', '一舉兩得'],
    hint: '做一件事同時得到兩個好處的 4 字成語！',
    explain: '一顆石頭＋比二＋鳥＝「一石二鳥」！',
    funnyWrongs: ['石頭打鳥', '勝利小鳥', '兩隻鳥']
  },
  {
    id: 'e_i7', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🌳🐇💤',
    answer: '守株待兔',
    aliases: ['守株待兔'],
    hint: '想不勞而獲、不知變通的 4 字成語！',
    explain: '守在樹旁睡覺等兔子自己撞上來＝「守株待兔」！',
    funnyWrongs: ['龜兔賽跑', '兔子睡著', '樹下乘涼']
  },
  {
    id: 'e_i8', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '❄️🔥🪵',
    answer: '雪中送炭',
    aliases: ['雪中送炭'],
    hint: '在別人最困難時伸出援手的 4 字成語！',
    explain: '下雪天送來火與木炭取暖＝「雪中送炭」！',
    funnyWrongs: ['冰火五重天', '雪地烤肉', '冬天露營']
  },
  {
    id: 'e_i9', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🐄🎻',
    answer: '對牛彈琴',
    aliases: ['對牛彈琴'],
    hint: '跟不懂的人講深奧道理白費力氣（4 字成語）！',
    explain: '對著牛拉琴演奏＝「對牛彈琴」！',
    funnyWrongs: ['牛拉小提琴', '音樂牧場', '農場樂團']
  },
  {
    id: 'e_i10', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '👀⚡❤️',
    answer: '一見鍾情',
    aliases: ['一見鍾情'],
    hint: '第一次看到就瞬間愛上的 4 字成語！',
    explain: '看一眼就來電愛上＝「一見鍾情」！',
    funnyWrongs: ['觸電戀愛', '眼冒愛心', '電眼美女']
  },
  {
    id: 'e_i11', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '🐔✈️🐶🦘',
    answer: '雞飛狗跳',
    aliases: ['雞飛狗跳'],
    hint: '形容場面大亂、驚慌失措的 4 字成語！',
    explain: '雞亂飛＋狗狂跳＝「雞飛狗跳」！',
    funnyWrongs: ['雞犬升天', '寵物出國', '動物賽跑']
  },
  {
    id: 'e_i12', cat: 'idiom', catLabel: '📚 成語動腦',
    emojis: '💧🪨🕳️',
    answer: '水滴石穿',
    aliases: ['水滴石穿'],
    hint: '只要持之以恆就能辦成的 4 字成語！',
    explain: '水滴不斷落下把堅硬石頭滴穿一個洞＝「水滴石穿」！',
    funnyWrongs: ['石頭流汗', '水落石出', '山洞積水']
  },

  // --- 🏞️ 台灣景點（12 題） ---
  {
    id: 'e_l1', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🌞🌙🏞️',
    answer: '日月潭',
    aliases: ['日月潭'],
    hint: '南投最知名的高山湖泊景點（3 字）！',
    explain: '太陽（日）＋月亮（月）＋湖泊（潭）＝「日月潭」！',
    funnyWrongs: ['太陽月亮湖', '日出月落', '朝夕海灣']
  },
  {
    id: 'e_l2', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🗼💯➕1️⃣',
    answer: '台北101',
    aliases: ['台北101', '101', '台北一零一', '一零一'],
    hint: '跨年放煙火的台灣最高地標（5 字）！',
    explain: '摩天高塔＋100＋1＝「台北101」！',
    funnyWrongs: ['一百分高塔', '東京鐵塔', '高雄85大樓']
  },
  {
    id: 'e_l3', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '9️⃣🍰🏮',
    answer: '九份老街',
    aliases: ['九份', '九份老街'],
    hint: '掛滿紅燈籠、吃芋圓看山城海景的地方（2～4 字）！',
    explain: '數字 9 ＋ 一份（份）＋ 紅燈籠老街＝「九份老街」！',
    funnyWrongs: ['九個蛋糕', '九點吃夜市', '燈籠街']
  },
  {
    id: 'e_l4', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🚂🌅🌲⛰️',
    answer: '阿里山',
    aliases: ['阿里山'],
    hint: '嘉義看日出、雲海、神木與森林小火車（3 字）！',
    explain: '小火車＋日出＋神木森林＋高山＝「阿里山」！',
    funnyWrongs: ['合歡山', '太平山', '玉山']
  },
  {
    id: 'e_l5', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '👸🪨🌊',
    answer: '野柳女王頭',
    aliases: ['野柳女王頭', '女王頭', '野柳'],
    hint: '北海岸脖子越來越細的知名奇岩（3～5 字）！',
    explain: '女王＋岩石＋海浪＝「野柳女王頭」！',
    funnyWrongs: ['美人魚岩', '皇后島', '石門洞']
  },
  {
    id: 'e_l6', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🟢🏝️🌋',
    answer: '綠島',
    aliases: ['綠島'],
    hint: '台東外海有朝日溫泉與梅花鹿的小島（2 字）！',
    explain: '綠色＋海島＝「綠島」！',
    funnyWrongs: ['蘭嶼', '龜山島', '小琉球']
  },
  {
    id: 'e_l7', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🐢⛰️🏝️',
    answer: '龜山島',
    aliases: ['龜山島'],
    hint: '宜蘭外海形狀像一隻大海龜的島嶼（3 字）！',
    explain: '烏龜＋山＋島＝宜蘭地標「龜山島」！',
    funnyWrongs: ['烏龜海岸', '小琉球', '海龜島']
  },
  {
    id: 'e_l8', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '❤️🌊🏙️',
    answer: '愛河',
    aliases: ['愛河', '高雄愛河'],
    hint: '高雄最有名的浪漫水岸景點（2 字）！',
    explain: '愛心＋河流＝高雄「愛河」！',
    funnyWrongs: ['情人灣', '淡水河', '戀愛海']
  },
  {
    id: 'e_l9', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🐑🌿⛰️',
    answer: '清境農場',
    aliases: ['清境農場', '清境'],
    hint: '南投看綿羊秀與青青草原的度假勝地（4 字）！',
    explain: '綿羊＋大草原＋高山＝「清境農場」！',
    funnyWrongs: ['飛牛牧場', '初鹿牧場', '陽明山']
  },
  {
    id: 'e_l10', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🎈⛰️🌄',
    answer: '鹿野高台',
    aliases: ['鹿野高台', '台東熱氣球'],
    hint: '台東夏天滿天熱氣球的超大草坡（4 字）！',
    explain: '熱氣球＋高山草原日出＝「鹿野高台」！',
    funnyWrongs: ['伯朗大道', '墾丁大街', '太魯閣']
  },
  {
    id: 'e_l11', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🏮🙏✈️',
    answer: '平溪放天燈',
    aliases: ['平溪', '平溪天燈', '平溪放天燈', '十分天燈', '十分'],
    hint: '新北鐵道旁寫滿願望升上夜空的體驗（2～5 字）！',
    explain: '燈籠＋許願祈福＋飛上天＝「平溪放天燈」！',
    funnyWrongs: ['廟會拜拜', '元宵燈會', '機場祈福']
  },
  {
    id: 'e_l12', cat: 'landmark', catLabel: '🏞️ 台灣景點',
    emojis: '🌊🏄‍♂️☀️🌴',
    answer: '墾丁',
    aliases: ['墾丁', '墾丁大街', '墾丁南灣'],
    hint: '國境之南玩水衝浪逛大街的度假聖地（2 字）！',
    explain: '海浪＋衝浪＋烈日＋椰子樹＝「墾丁」！',
    funnyWrongs: ['澎湖', '夏威夷', '白沙灣']
  },

  // --- 🧧 過年習俗（12 題） ---
  {
    id: 'e_c1', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🧧💰👶',
    answer: '壓歲錢',
    aliases: ['壓歲錢', '紅包', '領紅包'],
    hint: '小朋友過年最期待長輩塞進口袋的東西（2～3 字）！',
    explain: '紅包袋＋滿滿錢幣＋小孩＝「壓歲錢（紅包）」！',
    funnyWrongs: ['發財寶寶', '買玩具', '零用錢']
  },
  {
    id: 'e_c2', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🍲👨‍👩‍👧‍👦🌙',
    answer: '圍爐吃年夜飯',
    aliases: ['圍爐', '年夜飯', '圍爐吃年夜飯', '團圓飯'],
    hint: '除夕夜全家人圍坐一桌共享大餐（2～6 字）！',
    explain: '熱騰騰火鍋＋全家人＋除夕夜＝「圍爐吃年夜飯」！',
    funnyWrongs: ['宵夜吃火鍋', '家庭聚餐', '中秋烤肉']
  },
  {
    id: 'e_c3', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🧨🔊👹',
    answer: '放鞭炮趕年獸',
    aliases: ['放鞭炮', '鞭炮', '趕年獸', '放鞭炮趕年獸'],
    hint: '過年劈哩啪啦響亮又熱鬧的傳統習俗（3～6 字）！',
    explain: '鞭炮＋超大聲響＋嚇跑怪獸＝「放鞭炮趕年獸」！',
    funnyWrongs: ['炸妖怪', '吵死鬼', '過年爆竹']
  },
  {
    id: 'e_c4', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🏮🖌️🚪',
    answer: '貼春聯',
    aliases: ['貼春聯', '春聯', '寫春聯'],
    hint: '過年前家家戶戶貼在大門兩旁的紅紙吉祥話（3 字）！',
    explain: '喜氣紅燈＋毛筆字＋家門＝「貼春聯」！',
    funnyWrongs: ['畫門神', '掛燈籠', '大門彩繪']
  },
  {
    id: 'e_c5', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🦁🥁💃',
    answer: '舞龍舞獅',
    aliases: ['舞龍舞獅', '舞獅', '醒獅'],
    hint: '廟口跟百貨公司開工最愛請來咬青菜的表演（2～4 字）！',
    explain: '獅子＋大鼓＋熱鬧舞動＝「舞龍舞獅」！',
    funnyWrongs: ['獅子打鼓', '馬戲團', '廟會跳舞']
  },
  {
    id: 'e_c6', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '⏰🦉🚫💤',
    answer: '守歲',
    aliases: ['守歲', '熬夜守歲'],
    hint: '除夕夜通宵不睡幫長輩添福壽的習俗（2 字）！',
    explain: '時鐘走過半夜＋貓頭鷹精神＋禁止睡覺＝「守歲」！',
    funnyWrongs: ['熬夜追劇', '失眠', '跨年倒數']
  },
  {
    id: 'e_c7', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🧹🧽🏠✨',
    answer: '大掃除',
    aliases: ['大掃除', '過年大掃除'],
    hint: '過年前全家總動員把灰塵通通清乾淨（3 字）！',
    explain: '掃把＋海綿＋閃亮亮的家＝「大掃除」！',
    funnyWrongs: ['做家事', '搬新家', '整理房間']
  },
  {
    id: 'e_c8', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🍊🍎🙏',
    answer: '大吉大利',
    aliases: ['大吉大利', '拜年', '平安吉祥'],
    hint: '過年送橘子蘋果常說的四字吉祥話！',
    explain: '橘子（吉）＋蘋果（平平安安）＋雙手拜年＝「大吉大利」！',
    funnyWrongs: ['水果拜拜', '橘子蘋果', '初一拜廟']
  },
  {
    id: 'e_c9', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🐟➕💰',
    answer: '年年有餘',
    aliases: ['年年有餘', '年年有魚'],
    hint: '年夜飯的魚故意不吃完留一點的 4 字吉祥話！',
    explain: '魚（餘）＋滿滿財富＝「年年有餘」！',
    funnyWrongs: ['買魚花錢', '招財魚', '海產店發財']
  },
  {
    id: 'e_c10', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🀄🎲💰',
    answer: '打麻將',
    aliases: ['打麻將', '摸兩圈', '麻將'],
    hint: '過年親友聚在一起「碰！胡了！」的國粹娛樂（3 字）！',
    explain: '紅中麻將牌＋骰子＋籌碼＝過年必備「打麻將」！',
    funnyWrongs: ['賭博', '擲骰子', '十八啦']
  },
  {
    id: 'e_c11', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🚗👩🏠2️⃣',
    answer: '初二回娘家',
    aliases: ['回娘家', '初二回娘家'],
    hint: '大年初二國道一定大塞車的重要日子（3～5 字）！',
    explain: '開車＋媽媽老婆＋回到娘家＋大年初二＝「初二回娘家」！',
    funnyWrongs: ['塞車出遊', '二號公路', '回家過年']
  },
  {
    id: 'e_c12', cat: 'cny', catLabel: '🧧 過年習俗',
    emojis: '🪙🎫🤞',
    answer: '刮刮樂',
    aliases: ['刮刮樂', '買刮刮樂', '彩券'],
    hint: '過年走進彩券行拿十元硬幣拚頭獎的遊戲（3 字）！',
    explain: '硬幣＋彩券＋手指交叉祈禱中獎＝「刮刮樂」！',
    funnyWrongs: ['發票中獎', '買門票', '投幣抽獎']
  },

  // --- 🐾 動物諧音（12 題，超鬧超好笑！） ---
  {
    id: 'e_a1', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐴🪣',
    answer: '馬桶',
    aliases: ['馬桶'],
    hint: '每間廁所一定都有的衛浴設備（2 字）！',
    explain: '「馬＋水桶」＝直球對決「馬桶」啦！',
    funnyWrongs: ['餵馬喝水', '水桶馬', '洗澡馬']
  },
  {
    id: 'e_a2', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🦁🕰️',
    answer: '失蹤',
    aliases: ['失蹤', '失聯'],
    hint: '找不到人、人間蒸發的 2 字詞！',
    explain: '「獅＋時鐘」＝獅鐘 → 諧音「失蹤」！',
    funnyWrongs: ['獅子看時間', '準時獅子', '午夜獅吼']
  },
  {
    id: 'e_a3', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐳📖',
    answer: '經典',
    aliases: ['經典', '金典'],
    hint: '形容流傳久遠、百看不厭的神作（2 字）！',
    explain: '「鯨＋典籍書本」＝鯨典 → 諧音「經典」！',
    funnyWrongs: ['鯨魚看書', '海底故事', '白鯨記']
  },
  {
    id: 'e_a4', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐘📱',
    answer: '相機',
    aliases: ['相機', '照相機'],
    hint: '出遊拍照必帶的 2 字機器！',
    explain: '「象＋手機」＝象機 → 諧音「相機」！',
    funnyWrongs: ['大象滑手機', '象手機', '拍照大象']
  },
  {
    id: 'e_a5', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🦌💡',
    answer: '路燈',
    aliases: ['路燈'],
    hint: '晚上走在馬路旁照亮街道的 2 字設施！',
    explain: '「鹿＋電燈泡」＝鹿燈 → 諧音「路燈」！',
    funnyWrongs: ['小鹿發光', '動物燈泡', '聰明鹿']
  },
  {
    id: 'e_a6', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐍💎',
    answer: '捨得',
    aliases: ['捨得', '奢華'],
    hint: '放得下、願意付出的 2 字詞（跟 🐍 諧音）！',
    explain: '「蛇＋鑽石獲得」＝蛇得 → 諧音「捨得」！',
    funnyWrongs: ['蛇精寶石', '毒蛇鑽石', '珠寶蛇']
  },
  {
    id: 'e_a7', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐑🏢',
    answer: '陽台',
    aliases: ['陽台'],
    hint: '家裡曬衣服、種盆栽看風景的地方（2 字）！',
    explain: '「羊＋大樓露台」＝羊台 → 諧音「陽台」！',
    funnyWrongs: ['羊住大樓', '牧場豪宅', '羊爬樓梯']
  },
  {
    id: 'e_a8', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐼📦',
    answer: '熊貓外送',
    aliases: ['熊貓外送', '熊貓', 'foodpanda'],
    hint: '肚子餓打開手機點餐會騎車送來的粉紅外送員（4 字）！',
    explain: '「熊貓＋外送箱」＝台灣人每天都叫的「熊貓外送」！',
    funnyWrongs: ['宅配熊貓', '熊貓搬家', '包裹熊貓']
  },
  {
    id: 'e_a9', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐶🥚',
    answer: '搗蛋',
    aliases: ['搗蛋', '狗蛋'],
    hint: '形容小朋友調皮愛惡作劇的 2 字詞！',
    explain: '「狗（諧音搗）＋蛋」＝「搗蛋」（也是古早超可愛乳名狗蛋）！',
    funnyWrongs: ['狗狗生蛋', '茶葉蛋狗', '皮蛋瘦肉']
  },
  {
    id: 'e_a10', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐔⚙️',
    answer: '機械',
    aliases: ['機械', '機器'],
    hint: '工廠裡滿滿齒輪運作的 2 字名詞！',
    explain: '「雞＋齒輪機械」＝雞械 → 諧音「機械／機器」！',
    funnyWrongs: ['機器雞', '電子雞', '鐵公雞']
  },
  {
    id: 'e_a11', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐷🚪',
    answer: '朱門',
    aliases: ['朱門', '出門'],
    hint: '「朱門酒肉臭」或準備踏出家門的 2 字詞！',
    explain: '「豬＋門」＝豬門 → 諧音「朱門」或快唸「出門」！',
    funnyWrongs: ['豬進門', '豬圈大門', '三隻小豬']
  },
  {
    id: 'e_a12', cat: 'animal_pun', catLabel: '🐾 動物諧音',
    emojis: '🐯🗺️',
    answer: '糊塗',
    aliases: ['糊塗'],
    hint: '形容迷迷糊糊搞不清楚狀況的 2 字詞！',
    explain: '「虎＋地圖」＝虎圖 → 唸快一點就是「糊塗」啦！',
    funnyWrongs: ['老虎看地圖', '森林地圖', '藏寶圖']
  }
];

/* ============================================================================
 * 11. 💣 終極密碼道具卡（迴轉／指定／跳過／偷看）
 * ============================================================================ */
export const BOMB_ITEM_CARDS = [
  { id: 'reverse', emoji: '🔁', name: '迴轉卡', desc: '立刻反轉輪流報數方向（順時針 ↔ 逆時針）！' },
  { id: 'target', emoji: '👉', name: '指定卡', desc: '這輪你不用猜！直接指定任意一位玩家代替你猜！' },
  { id: 'skip', emoji: '⏭️', name: '跳過卡', desc: '安全閃過這回合，直接交給下一位玩家！' },
  { id: 'peek', emoji: '👁️', name: '偷看卡', desc: '系統偷偷只告訴你：終極密碼在目前範圍的上半段還是下半段！' }
];

