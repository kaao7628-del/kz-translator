/* KZ-어 번역기 & 3년 전수조사 해독 웹앱 */
(function () {
  const DATA = window.KZ_DATA || { meta: {}, restaurants: [], lexicon: [], pieces: [], disappointments: [], corpusBank: [] };
  const STORAGE_KEY = "kz_translator_gemini_key";

  // ==============================
  // 1. KZ TRANSLATION ENGINE (Plain Korean -> KZ-어)
  // ==============================
  const INGREDIENT_MAP = [
    ["오토로", "오토로(大トロ 참다랑어 대뱃살)"],
    ["대뱃살", "오토로(大トロ 참다랑어 대뱃살)"],
    ["참치", "마구로(鮪)"],
    ["전복", "무시아와비(蒸し鮑 찐 전복)"],
    ["보리새우", "쿠루마에비(車海老 보리새우)"],
    ["새우", "에비(海老)"],
    ["성게", "우니(雲丹 성게소)"],
    ["우니", "우니(雲丹 성게소)"],
    ["아귀간", "안키모(鮟肝 아귀 간)"],
    ["안키모", "안키모(鮟肝 아귀 간)"],
    ["전어", "코하다(小鰭 전어)"],
    ["도미", "타이(鯛 도미)"],
    ["전갱이", "아지(鰺 전갱이)"],
    ["고등어", "사바(鯖 고등어)"],
    ["갈치", "타치우오(太刀魚 갈치)"],
    ["장어", "우나기(鰻 장어)"],
    ["아나고", "아나고(穴子 붕장어)"],
    ["붕장어", "아나고(穴子 붕장어)"],
    ["복어", "후구(河豚 복어)"],
    ["금태", "노도구로(喉黒 금태)"],
    ["옥돔", "아마다이(甘鯛 옥돔)"],
    ["캐비어", "캐비어(Caviar)"],
    ["트러플", "트러플(Truffle)"],
    ["한우", "한우(韓牛)"],
    ["안심", "안심(Tenderloin)"],
    ["등심", "등심(Sirloin)"],
    ["우설", "우설(Beef Tongue)"],
    ["오리", "숙성 오리(Duck)"],
    ["목살", "중목살(Pork)"],
    ["돈카츠", "돈카츠(豚カツ)"],
    ["돈까스", "돈카츠(豚カツ)"],
    ["라멘", "라멘(Ramen)"],
    ["육수", "다시(出汁)"],
    ["국물", "다시(出汁)"],
    ["밥", "샤리(舎利)"],
    ["표고", "원목 표고(椎茸)"],
    ["버섯", "버섯(Mushroom)"],
    ["유자", "유즈(柚子)"],
    ["시소", "시소(紫蘇 차조기)"],
    ["와사비", "혼와사비(本山葵)"],
    ["간장", "쇼유(醤油)"],
    ["기름", "아부라(油 유분)"],
    ["지방", "아부라(油 유분)"],
    ["감칠맛", "우마미(旨味 감칠맛)"],
    ["계란", "타마고(玉子)"],
    ["달걀", "타마고(玉子)"],
    ["빙수", "카키고리(かき氷)"],
  ];

  const TEXTURE_UPGRADES = [
    { re: /입에서\s*(살살|사르르|그냥)?\s*녹(아|고|아서|는다|았다|더라)/g, opts: ["물컹 부들 씹히며 사르르르 녹아내리$2", "혀 위에서 저항 없이 사르르 풀어지$2", "크리미하게 녹아내리는 몽글몽글한 살결로 번지$2"] },
    { re: /(부드럽고\s*쫄깃|쫄깃하고\s*부드럽)(하고|해서|하며|한|하다|했다)?/g, opts: ["야들 쫀득하게 안기며", "보들 말캉하면서도 찰진 탄력이 살아있고", "야들 말캉 촉촉하게 감기며"] },
    { re: /부드럽고|부드러워서|부드러우며/g, opts: ["야들 보들하게 안기며", "보들 말랑하게 풀어지며", "보드랍게 감기며"] },
    { re: /부드러운/g, opts: ["야들 보들한", "보들 말랑한", "포동 보드라운"] },
    { re: /부드럽다|부드러웠다|부드러워/g, opts: ["야들 보들하게 풀어지는 살결이다", "보들 말랑하니 매력적이다"] },
    { re: /(쫄깃|탱글|탱탱)(하고|해서|하며)/g, opts: ["쫀득 꼬들하게 씹히며", "토실 탱글하게 탄력을 살리며"] },
    { re: /(쫄깃|탱글|탱탱)한/g, opts: ["쫀득 꼬들한", "토실 탱글한"] },
    { re: /(바삭|크리스피)(하고|해서|하며)/g, opts: ["바삭 파스락 날이 살아있어", "파삭 바스락 경쾌하게 부서지며"] },
    { re: /(바삭|크리스피)한/g, opts: ["바삭 파스락 날이 살아있는", "파삭 바스락한"] },
    { re: /아삭(하고|해서|하며|한)/g, opts: ["아삭 사근 경쾌하게 씹히는", "와작 아작 섬유의 올이 살아있는"] },
    { re: /촉촉(하고|해서|하며)/g, opts: ["촉촉 쥬시하게 육즙을 가둬", "촉촉 찰랑하게"] },
    { re: /촉촉한/g, opts: ["촉촉 쥬시한", "촉촉 찰랑한"] },
    { re: /(꾸덕|진득)(하고|해서|한)/g, opts: ["녹진 꾸덕하게 감기는", "질척 녹진하게 혀에 감기는"] },
    { re: /통통(하고|한)/g, opts: ["포동 토실한", "도톰 포동한"] },
    { re: /기름지고|기름이\s*많아서|기름이\s*많고/g, opts: ["풍족한 포화지방의 무게감이 앞서", "유질감이 다소 과하게 감돌아"] },
    { re: /느끼(하고|해서|했다|하다)/g, opts: ["포화지방의 느끼함에 다소 묻혀버리고", "유분의 무게감이 살짝 버겁게 다가오고"] },
    { re: /(퍽퍽|질기|질겨)(하고|해서|했다|하다|더라|다)?/g, opts: ["섬유의 결이 다소 뻣뻣하고 수분감이 빠져 아쉬웠다", "살결이 다소 퍽퍽하게 느껴져 아쉬웠다"] },
    { re: /(다\s*)?(식어서|차가워서|식고|차갑게)/g, opts: ["시리도록 차갑게 식어 온도의 안배가 결여된 채", "따듯해야 할 요리의 온도감이 결여된 듯"] },
  ];

  const FLAVOR_UPGRADES = [
    { re: /고소해서|고소하고|꼬소해서|꼬소하고/g, opts: ["toasty하면서도 꼬숩게 감돌아", "nutty하리만치 구수하고 고소하게 퍼져", "곡물향처럼 엇구수하게 올라와"] },
    { re: /고소한|꼬소한/g, opts: ["toasty하고 꼬숩한", "nutty하리만치 구수한"] },
    { re: /고소하다|고소했다/g, opts: ["toasty하고 구수한 풍미가 일품이다", "nutty하리만치 꼬숩다"] },
    { re: /달아서|달콤해서|달달해서|달고/g, opts: ["청초하리만치 투명한 단맛이 번져", "달큼 달큰한 감미로움이 범람해", "과실처럼 생기 발랄한 단맛이 퍼져"] },
    { re: /달콤한|달달한|단\s*맛/g, opts: ["청초하리만치 투명한 단맛", "달큼하고 감미로운 단맛"] },
    { re: /짭짤(하고|해서|한)|짭조름(하고|해서|한)/g, opts: ["고결하고 매혹적인 함미(鹹味)가 감도는", "절묘한 함미의 터치가 살아있는"] },
    { re: /(새콤|상큼|시큼)(하고|해서|한)/g, opts: ["샤프하면서도 싱그러운 산미가 살아있는", "과실의 생기를 불어넣는 산뜻한 산미의"] },
    { re: /향긋(하고|해서|한)|향이\s*좋(아|아서|고)/g, opts: ["화사한 아로마가 코끝을 흔들며", "우아하고 그윽한 향미의 드라이브가 펼쳐지며"] },
    { re: /버터\s*처럼|버터\s*맛|버터\s*향/g, opts: ["buttery한 유질감으로", "곱게 내린 buttery한 풍미로"] },
    { re: /우유\s*맛|크림\s*맛|크리미(하고|한)/g, opts: ["milky하고 크리미한", "녹진하고 milky한"] },
    { re: /불향|숯향/g, opts: ["그윽이 맴도는 스모키한 숯향", "잔잔한 훈연의 운치"] },
    { re: /감칠맛/g, opts: ["농후하게 응축된 우마미(旨味)", "볼륨감 있는 감칠맛의 레이어"] },
    { re: /간이\s*좀?\s*(짜서|짜고|짰다|짜다|세서)/g, opts: ["염도의 균형이 다소 튀는 감이 있어", "염분이 조금 과하게 앞으로 나와"] },
    { re: /(좀\s*)?(짜서|짜고)/g, opts: ["염도가 다소 튀어", "간이 조금 과하게 올라와"] },
    { re: /짜다|짰다/g, opts: ["염도의 균형이 다소 아쉽다", "간이 조금 센 편이다"] },
    { re: /(싱겁|심심|밋밋)(하고|해서|했다|하다)/g, opts: ["간과 임팩트가 다소 밋밋하게 다가와", "풍미의 드라이브가 조금 부족한 느낌이라"] },
    { re: /(비리|비려|잡내)(고|서|다|가\s*나)?/g, opts: ["미묘하게 겉도는 잡내가 다소 아쉽고", "재료 본연의 깔끔함이 살짝 떨어지고"] },
  ];

  const SENTIMENT_CLOSERS = {
    god: [
      "가히 극상이다. 정신을 흔드는 쾌락적 유희.",
      "단맛도 단맛이지만 향이 미쳤다. 경지에 닿았다는 형용으로도 부족하다.",
      "그야말로 황홀한 맛과 풍미가 입안에 쏟아진다. 단연 인생 피스 중 하나.",
      "이 입체적인 식감의 층 안에 밀도 높게 응축된 풍미가 가히 압권! 예술이다.",
    ],
    good: [
      "재료 본연의 뉘앙스와 절묘한 함미의 균형이 상당히 매력적이다.",
      "toasty한 아로마와 샤프한 산미의 합도 맛깔나고 여운이 길게 남는다.",
      "전반적인 밸런스와 조리 마감이 훌륭해 만족스러운 식사였다.",
      "깔끔한 터치와 볼륨감 있는 감칠맛의 시너지가 마음에 든다.",
    ],
    mid: [
      "전반적으로 나쁘지 않은 완성도이나, 결정적인 임팩트는 다소 부족한 느낌.",
      "재료의 컨디션은 좋았으나 밸런스 면에서 조금 애매하게 다가오는 부분이 있었다.",
      "무난하게 즐길 수 있는 구성이나 기대만큼의 여운은 살짝 아쉬웠다.",
    ],
    filter: [
      "개별 재료의 식감 자체는 나쁘지 않았으나, 전반적인 조화의 정성이 다소 부족해 호불호가 있겠지 싶었다.",
      "고정관념 없이 본다면 무난한 완성도이나, 가격 대비 구성면에서도 아쉬움이 남는 것은 사실이라 추천드리기에는 다소 애매한 느낌이 있다.",
      "기대를 많이 한 방문이었는데, 따듯해야 할 온도와 간 조절의 방향성은 다소 결여된 듯해 여러모로 아쉬움이 남았다.",
    ],
  };

  function pick(arr, seed) {
    return arr[Math.abs(seed) % arr.length];
  }

  function detectAutoMood(text) {
    const godRe = /미쳤|미친|인생|역대급|극락|최고|대박|존맛|개맛|감동|완벽|황홀|소름|레전드/;
    const badRe = /별로|실망|최악|노맛|돈\s*아깝|식었|짜다|짜서|짰|퍽퍽|질기|비리|불친절|엉망|평범|무난|애매|아쉽|아쉬|비싸/;
    const goodRe = /맛있|좋았|좋다|훌륭|만족|추천|고소|부드럽|녹/;
    const badHits = (text.match(new RegExp(badRe, "g")) || []).length;
    const godHits = (text.match(new RegExp(godRe, "g")) || []).length;
    if (badHits >= 2 || /실망|최악|노맛|별로|엉망|돈\s*아깝/.test(text)) return "filter";
    if (godHits >= 1 && badHits === 0) return "god";
    if (badHits === 1 && goodRe.test(text)) return "mid";
    if (badHits === 1) return "filter";
    return "good";
  }

  function translateToKZ(rawText, { mood = "auto", intensity = 2, format = "blog", restName = "", dishName = "", price = "", seed = 0 } = {}) {
    const text = rawText.trim();
    if (!text) return null;

    const resolvedMood = mood === "auto" ? detectAutoMood(text) : mood;
    let out = text;

    // Step 1: Upgrade textures
    TEXTURE_UPGRADES.forEach((rule, idx) => {
      out = out.replace(rule.re, (...args) => {
        const chosen = pick(rule.opts, seed + idx);
        return chosen.replace(/\$2/g, args[2] || "");
      });
    });

    // Step 2: Upgrade flavors
    FLAVOR_UPGRADES.forEach((rule, idx) => {
      out = out.replace(rule.re, () => pick(rule.opts, seed + idx + 3));
    });

    // Step 3: Upgrade common colloquialisms (full conjugated forms)
    const slangMap = [
      [/진짜\s*맛있(었다|었음|어요|다|어)|개맛있(었다|었음|다|어)|존맛[탱]?/g, resolvedMood === "god" ? "가히 극상의 풍미를 뿜어낸다" : "상당히 맛깔나고 매력적이다"],
      [/너무\s*맛있(었다|었음|어요|다|어)/g, resolvedMood === "god" ? "황홀하리만치 예술이다" : "매우 훌륭하다"],
      [/무난하게\s*맛있(었다|었음|다|어)/g, "무난하게 맛있다"],
      [/맛있(었다|었음|어요|다|어)/g, resolvedMood === "filter" ? "무난하게 맛있다" : "맛깔나고 훌륭하다"],
      [/미쳤(다|음|어)?|대박(이다|이었다)?/g, "정신을 흔들 정도로 극상이다"],
      [/최고(다|야|였다)?/g, "단연 경지에 닿은 최고다"],
      [/평범하고|평범해서/g, "다소 무난하고 평범한 뉘앙스라"],
      [/평범(하다|했다|했음)/g, "다소 무난하고 평범한 완성도였다"],
      [/별로(다|야|였다|였음)/g, "기대에 비해 다소 애매하고 호불호가 갈릴 듯했다"],
      [/실망(했다|했음|스러웠다|이다)/g, "여러모로 아쉬움이 짙게 남았다"],
      [/아쉬웠다|아쉬웠음|아쉽다/g, "다소 아쉬움이 남았다"],
      [/비싸고|비싸서/g, "가격 대비 구성면에서 다소 부담이 느껴져"],
      [/돈\s*아깝(다|더라|았다)/g, "가격 합리성 면에서 적잖은 아쉬움이 남았다"],
      [/다시\s*갈지는\s*모르겠다|재방문은\s*글쎄/g, "다음을 기약해야지 하면서도 그 다음이 쉽지 않을 것 같은 느낌이다"],
      [/근데|그런데/g, "다만"],
      [/했음/g, "했다"],
      [/였음/g, "였다"],
    ];
    slangMap.forEach(([re, rep]) => {
      out = out.replace(re, rep);
    });

    // Step 4: Ingredient Kanji/English pairings (clean particle preservation)
    const matchedIngs = [];
    INGREDIENT_MAP.forEach(([kr, kz]) => {
      if (out.includes(kr) && !out.includes(kz)) {
        matchedIngs.push(kr);
        if (intensity >= 2) {
          out = out.replace(kr, intensity >= 3 ? kz : kz.replace(/\s*\([^)]+\)/, (m) => (m.length <= 16 ? m : "")));
        }
      }
    });

    // Step 5: Intensity flavor enhancer + mood closer
    let prefix = "";
    if (intensity >= 3) {
      const prefixes = {
        god: "밀도 높게 응축된 재료의 개성. ",
        good: "정갈한 조리 마감과 산뜻한 밸런스. ",
        mid: "차분한 톤으로 전개되는 구성. ",
        filter: "겉보기엔 촉촉하고 고소한 결을 유지하나, ",
      };
      prefix = prefixes[resolvedMood] || "";
    }

    const closer = pick(SENTIMENT_CLOSERS[resolvedMood], seed);
    if (!/[.!?]$/.test(out)) out += ".";
    let body = `${prefix}${out}\n${closer}`;

    // If intensity === 1, keep it crisp and light
    if (intensity === 1) {
      body = `${out} ${closer.split(".")[0]}.`;
    }

    // Determine scores & closing phrase based on mood
    const scorePresets = {
      god: { dishes: 4.8, stars: "★★★★★", interior: 4.7, service: 4.7, pr: /비싸|아깝/.test(text) ? "B-" : "B+", closing: "언제나 감사히 맛있게 잘 먹고 갑니다." },
      good: { dishes: 4.6, stars: "★★★★★", interior: 4.5, service: 4.5, pr: /비싸|아깝/.test(text) ? "B-" : "B", closing: "언제나 감사히 맛있게 잘 먹고 갑니다." },
      mid: { dishes: 4.4, stars: "★★★★☆", interior: 4.4, service: 4.3, pr: /비싸|아깝/.test(text) ? "B-" : "B", closing: "감사히 맛있게 잘 먹고 갑니다." },
      filter: { dishes: /최악|식었|엉망/.test(text) ? 3.8 : 4.1, stars: "★★★★", interior: 4.2, service: 4.0, pr: /비싸|아깝|40만|30만/.test(text) ? "B-" : "B", closing: "감사히 맛있게 잘 먹고 갑니다." },
    };
    const sc = scorePresets[resolvedMood];

    // Retrieve top 3 similar real KZ corpus sentences
    const tokens = (text.match(/[가-힣]{2,}/g) || []).filter((w) => w.length >= 2);
    const targetBucket = resolvedMood === "god" ? "god" : resolvedMood === "filter" ? "filter" : "style";
    const scoredBank = DATA.corpusBank
      .map((item) => {
        let s = item.b === targetBucket ? 2 : 0;
        tokens.forEach((tk) => {
          if (item.t.includes(tk) || item.dish.includes(tk)) s += 3;
        });
        matchedIngs.forEach((ing) => {
          if (item.t.includes(ing) || item.dish.includes(ing)) s += 4;
        });
        return { item, s };
      })
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map((x) => x.item);

    return {
      mood: resolvedMood,
      body,
      score: sc,
      restName: restName.trim() || "오늘의 업장",
      dishName: dishName.trim() || (matchedIngs[0] ? `${matchedIngs[0]} 코스` : "Signature Piece"),
      price: price.trim() || (resolvedMood === "god" ? "350,000 KRW" : "220,000 KRW"),
      format,
      similar: scoredBank,
      engine: "KZ 코퍼스 내장 엔진",
    };
  }

  // Optional Gemini AI BYOK Translation
  async function translateWithGemini(rawText, opts, apiKey) {
    const moodGuide = {
      auto: "입력 문장의 실제 감정에 맞춰 별점과 톤을 자동 결정",
      god: "dishes 4.8 신계 극찬 (황홀, 미쳤, 극상, 압권, 인생 + '언제나 감사히 맛있게 잘 먹고 갑니다.')",
      good: "dishes 4.6 기본 호평 (야들, 촉촉, 함미, 청초, 예술 + '언제나 감사히 맛있게 잘 먹고 갑니다.')",
      mid: "dishes 4.4 평타/미묘 (다소, 살짝, 아쉬움 + '감사히 맛있게 잘 먹고 갑니다.')",
      filter: "dishes 4.0~4.2 블로그 예의 필터 돌려까기 (앞에는 촉촉·고소 등 공치사를 쓰되, 뒤에서 무난·애매·호불호·부족으로 완곡 혹평 + '언제나' 탈락)",
    }[opts.mood];

    const prompt = `당신은 네이버 미식 블로거 KZ(kzmiddle)의 문체를 3년간 612편 전수 학습한 전문 번역가입니다.
사용자의 일상 한국어 문장을 KZ 특유의 문체로 번역하세요.

[KZ어 핵심 특징]
- 식감 의태어 연쇄: 야들 보들 말캉, 포동 토실, 바삭 파스락, 녹진 몽글, 아삭 사근, 물컹 부들(긍정!)
- 시그니처 풍미어: 함미(鹹味), 청초한 단맛, 샤프한 산미, 볼륨감, 레이어, 터치, 뉘앙스, 드라이브, 아부라(油)
- 시그니처 영단어: buttery, toasty, milky, earthy, gamey, nutty, savory
- 요청 만족도 톤: ${moodGuide}
- 문체 농도: ${opts.intensity}단계 (1=라이트, 2=표준, 3=한자어·영단어 풀장착)
- 출력 형식: ${opts.format === "blog" ? "블로그 본문 문단 2~3개만 작성 (별점 블록은 UI가 자동 부착하므로 제외)" : "임팩트 있는 2~3문장 피스 평만 작성"}
- 절대 설명이나 인사말을 붙이지 말고 오직 번역된 KZ어 본문만 출력하세요.

[사용자 입력]
${rawText}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.85, maxOutputTokens: 512 },
      }),
    });
    if (!res.ok) throw new Error(`Gemini API 오류 (${res.status})`);
    const json = await res.json();
    const aiText = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!aiText) throw new Error("응답 텍스트 없음");

    const base = translateToKZ(rawText, opts);
    base.body = aiText;
    base.engine = "Gemini 2.5 Flash AI (BYOK)";
    return base;
  }

  // ==============================
  // 2. KZ DECODER ENGINE (KZ-어 -> Plain Korean)
  // ==============================
  function decodeKZ(rawText) {
    const text = rawText.trim();
    if (!text) return null;

    // Sort lexicon longest term first for clean matching
    const sortedLex = [...DATA.lexicon].sort((a, b) => b.term.length - a.term.length);
    const hits = [];
    sortedLex.forEach((item) => {
      const re = /^[a-z]+$/i.test(item.term) ? new RegExp(`\\b${item.term}\\b`, "gi") : new RegExp(item.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
      const m = text.match(re);
      if (m && m.length > 0) {
        hits.push({ ...item, count: m.length });
      }
    });

    // Compute weighted score estimate anchored to KZ mean 4.46
    let est = 4.46;
    let l5 = 0, l4 = 0, rev = 0, l3 = 0, l2 = 0, l1 = 0;
    hits.forEach((h) => {
      if (h.tier.startsWith("L5")) { l5 += h.count; est += Math.min(0.16, h.lift * 0.7 * h.count); }
      else if (h.tier.startsWith("L4")) { l4 += h.count; est += Math.min(0.08, h.lift * 0.45 * h.count); }
      else if (h.tier.includes("반전")) { rev += h.count; est += 0.05; }
      else if (h.tier.startsWith("L3")) { l3 += h.count; }
      else if (h.tier.startsWith("L2")) { l2 += h.count; est += Math.max(-0.22, h.lift * 0.75 * h.count); }
      else if (h.tier.startsWith("L1")) { l1 += h.count; est += Math.max(-0.28, h.lift * 0.9 * h.count); }
    });

    // Closing phrase check
    let closingNote = "💡 맺음말이 입력되지 않았습니다. 블로그 끝의 '언제나 감사히...' 유무를 함께 넣으면 판독 정확도가 확 올라갑니다.";
    if (/언제나\s*감사히/.test(text)) {
      est += 0.1;
      closingNote = "✅ '언제나 감사히...' 포착! (평균 4.55점 · 누적 17.3회 단골 시그널 — 검증된 호평입니다.)";
    } else if (/감사히\s*맛있게\s*잘\s*먹고/.test(text)) {
      est -= 0.12;
      closingNote = "⚠️ '언제나'가 빠진 '감사히 맛있게 잘 먹고 갑니다' 포착! (평균 4.27점으로 -0.28점 급락하는 구간 — 초방이거나 의례적 인사일 가능성 높음)";
    }

    est = Math.max(3.2, Math.min(4.9, Math.round(est * 100) / 100));

    let verdict = "";
    let plain = "";
    let barColor = "#d8b57c";
    if (est >= 4.72) {
      verdict = "🔥 진짜 신계 극찬 (무조건 가야 함)";
      plain = "공치사를 걷어내도 진짜 감탄 시그널이 강하게 터졌습니다. KZ가 진심으로 반한 최상위권 식사입니다.";
      barColor = "#ff6b4a";
    } else if (est >= 4.55) {
      verdict = "✨ 확실한 호평 (믿고 가도 되는 맛집)";
      plain = "실제 상위권에서 자주 나오는 긍정 표현들이 고르게 포착됩니다. 충분히 만족한 식사입니다.";
      barColor = "#4cd495";
    } else if (est >= 4.35) {
      verdict = "😐 평타 ~ 미묘 (공치사 비중 주의)";
      plain = `긍정 공치사(${l3}회)에 비해 결정적 극찬이 적거나 약간의 아쉬움(${l2 + l1}회)이 섞여 있습니다. '좋다·촉촉·고소'만 보고 과대해석하지 마세요.`;
      barColor = "#d8b57c";
    } else {
      verdict = "⚠️ 블로그 예의 필터 / 실망 판독!";
      plain = `겉으로는 부드럽게 적었으나 완곡 부정·혹평 시그널(${l2 + l1}회)이 뚜렷합니다. 직설 번역: "기대보다 별로였거나 가격 대비 아쉬웠다."`;
      barColor = "#f05252";
    }

    // Build inline HTML highlights
    let escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const tierClass = (t) => {
      if (t.startsWith("L5")) return "p-l5";
      if (t.startsWith("L4")) return "p-l4";
      if (t.includes("반전")) return "p-rev";
      if (t.startsWith("L2")) return "p-l2";
      if (t.startsWith("L1")) return "p-l1";
      return "p-l3";
    };

    const usedTerms = hits.slice(0, 22);
    // Replace using placeholder tokens to prevent nested HTML corruption
    const placeholders = [];
    usedTerms.forEach((h) => {
      const re = /^[a-z]+$/i.test(h.term) ? new RegExp(`\\b(${h.term})\\b`, "gi") : new RegExp(`(${h.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "g");
      escaped = escaped.replace(re, (match) => {
        const idx = placeholders.length;
        placeholders.push(`<span class="hl ${tierClass(h.tier)}" title="${h.tier}: ${h.meaning}">${match}</span>`);
        return `__KZ_PH_${idx}__`;
      });
    });
    placeholders.forEach((html, idx) => {
      escaped = escaped.replace(`__KZ_PH_${idx}__`, html);
    });

    return { est, verdict, plain, closingNote, barColor, highlightedHtml: escaped, hits: usedTerms };
  }

  // Expose for Node unit tests if needed
  if (typeof window !== "undefined") {
    window.__KZ_ENGINE__ = { translateToKZ, decodeKZ };
  }

  // ==============================
  // 3. UI BINDINGS
  // ==============================
  if (typeof document === "undefined") return;

  const $ = (id) => document.getElementById(id);
  let rerollSeed = 0;

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2000);
  }

  // Tab switching
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });

  // Sub-tabs in Rankings
  document.querySelectorAll(".subtab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".subtab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".subpanel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $(`sub-${btn.dataset.sub}`).classList.add("active");
    });
  });

  // Toggle blog metadata row
  function syncBlogMetaRow() {
    $("blogMetaRow").style.display = $("formatSelect").value === "blog" ? "grid" : "none";
  }
  $("formatSelect").addEventListener("change", syncBlogMetaRow);
  syncBlogMetaRow();

  // Example chips for Tab 1
  const TO_KZ_SAMPLES = [
    { label: "🐚 전복 부드럽고 내장 고소", text: "전복이 부드럽고 쫄깃하고 내장 소스가 고소해서 진짜 맛있었다.", rest: "스시고킨", dish: "무시아와비 | 찐 전복", price: "280,000 KRW" },
    { label: "🍣 오토로 입에서 녹아 미쳤다", text: "참치 대뱃살이 입에서 살살 녹고 기름이 버터처럼 달아서 미쳤다. 역대급 인생 스시다.", rest: "스시조", dish: "大トロ | 오토로", price: "450,000 KRW" },
    { label: "💸 40만원인데 평범하고 짜서 실망", text: "기대하고 갔는데 40만원 치고는 생각보다 평범하고 간이 좀 짜서 아쉬웠다. 다시 갈지는 모르겠다.", rest: "하이엔드 다이닝", dish: "메인 코스", price: "400,000 KRW" },
    { label: "🥩 소금 생선구이 바삭하고 육즙 대박", text: "소금만 쳐서 구운 생선인데 껍질이 바삭하고 속살은 촉촉하고 육즙이 대박이다.", rest: "明寂", dish: "돗돔 숯불구이", price: "44,000 JPY" },
    { label: "🍛 돈카츠 바삭하고 무난", text: "돈카츠 튀김옷이 바삭하고 고기가 촉촉해서 그냥 무난하게 맛있었다.", rest: "돈카츠 전문점", dish: "로스카츠", price: "18,000 KRW" },
    { label: "🥶 음식 다 식어서 별로", text: "분위기는 좋은데 음식이 다 식어서 나와서 실망했다. 고기도 좀 퍽퍽했다.", rest: "호텔 다이닝", dish: "디너 코스", price: "230,000 KRW" },
  ];

  const exWrap = $("toKzExamples");
  TO_KZ_SAMPLES.forEach((s) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = s.label;
    b.addEventListener("click", () => {
      $("plainInput").value = s.text;
      $("restNameInput").value = s.rest;
      $("dishNameInput").value = s.dish;
      $("priceInput").value = s.price;
      runTranslate();
    });
    exWrap.appendChild(b);
  });

  function renderKzResult(res) {
    if (!res) return;
    const moodLabels = {
      god: "🔥 4.8 신계 극찬",
      good: "✨ 4.6 기본 호평",
      mid: "😐 4.4 평타·미묘",
      filter: "⚠️ 4.0~4.2 블로그 필터",
    };
    $("kzOutputBadges").innerHTML = `
      <span class="badge gold-badge">${moodLabels[res.mood]}</span>
      <span class="badge">${res.engine}</span>
    `;

    const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (res.format === "blog") {
      const today = new Date().toISOString().slice(0, 10);
      $("kzOutputBody").innerHTML = `
        <div class="kz-meta-head">[서울] ${esc(res.restName)} · ${esc(res.price)} · ${today} · copyright KZ middle style</div>
        <div class="kz-dish-head">${esc(res.dishName)}</div>
        <div>${esc(res.body)}</div>
        <div style="margin-top:12px; color:#d8b57c;">${esc(res.score.closing)}</div>
        <div class="kz-score-block">
          dishes <span class="kz-stars">${res.score.stars}</span> <strong>${res.score.dishes.toFixed(1)}</strong><br/>
          interior &amp; cleanliness <span class="kz-stars">★★★★☆</span> ${res.score.interior.toFixed(1)}<br/>
          service <span class="kz-stars">★★★★☆</span> ${res.score.service.toFixed(1)}<br/>
          price rationality : <strong>${res.score.pr}</strong>
        </div>
      `;
    } else {
      $("kzOutputBody").innerHTML = `<div>${esc(res.body)}</div>`;
    }

    // Similar corpus references
    if (res.similar && res.similar.length > 0) {
      $("similarCorpusCard").style.display = "block";
      $("similarCorpusList").innerHTML = res.similar
        .map(
          (item) => `
          <div class="ref-item">
            <div class="ref-item-head">
              <span><strong>${esc(item.r)}</strong> · ${esc(item.dish)} (dishes ${item.s})</span>
              <a href="${item.u}" target="_blank" rel="noopener">원문 ↗</a>
            </div>
            <div>"${esc(item.t)}"</div>
          </div>`
        )
        .join("");
    }
  }

  async function runTranslate() {
    const raw = $("plainInput").value.trim();
    if (!raw) {
      showToast("번역할 문장을 먼저 입력해 주세요!");
      return;
    }
    const opts = {
      mood: $("moodSelect").value,
      intensity: Number($("intensitySelect").value),
      format: $("formatSelect").value,
      restName: $("restNameInput").value,
      dishName: $("dishNameInput").value,
      price: $("priceInput").value,
      seed: rerollSeed,
    };

    const apiKey = localStorage.getItem(STORAGE_KEY) || "";
    if (apiKey) {
      $("translateBtn").disabled = true;
      $("translateBtn").textContent = "⏳ Gemini AI로 KZ어 생성 중...";
      try {
        const res = await translateWithGemini(raw, opts, apiKey);
        renderKzResult(res);
      } catch (err) {
        showToast("AI 호출 실패 → 기본 코퍼스 엔진으로 전환");
        renderKzResult(translateToKZ(raw, opts));
      } finally {
        $("translateBtn").disabled = false;
        $("translateBtn").textContent = "✨ KZ어로 번역하기";
      }
    } else {
      renderKzResult(translateToKZ(raw, opts));
    }
  }

  $("translateBtn").addEventListener("click", runTranslate);
  $("rerollBtn").addEventListener("click", () => {
    rerollSeed += 1;
    runTranslate();
  });
  $("clearPlainBtn").addEventListener("click", () => {
    $("plainInput").value = "";
    $("kzOutputBody").innerHTML = '<p class="placeholder-text">위 입력창에 아무 음식 감상이나 적어보세요. 바로 KZ어로 번역해 드립니다.</p>';
    $("similarCorpusCard").style.display = "none";
  });
  $("copyKzBtn").addEventListener("click", () => {
    const txt = $("kzOutputBody").innerText.trim();
    if (!txt) return;
    navigator.clipboard?.writeText(txt).then(() => showToast("KZ어 번역 결과가 복사되었습니다!"));
  });

  // Tab 2: KZ -> Plain Decoder
  const FROM_KZ_SAMPLES = [
    {
      label: "🔥 실제 4.8 극찬 원문 (스시조)",
      text: "싱그러운 산미. 과실처럼 생기 발랄한 단맛. 최고다. 촉촉하면서도 가벼이 녹아든다. 초를 타고 깊게 스미는 감미로운 향도 예술이다. 그야말로 인생 전어 스시다. 언제나 감사히 맛있게 잘 먹고 갑니다.",
    },
    {
      label: "🟣 반전 식감 원문 (鮨 由う)",
      text: "물컹 부들 씹히며 아부라油 유분를 왈칵! 지방의 단맛이 그야말로 범람한다. 농후하게 가둬진 육미도 예술이고 buttery할 정도로 달콤하다. 단연 이 날의 베스트!",
    },
    {
      label: "⚠️ 실제 블로그 예의 필터 원문 (3.8~4.0)",
      text: "바삭한 껍질과 촉촉하고 고소한 살결은 좋았으나, 스시에 대한 고정관념 없이 본다면 나쁘지 않은 완성도였다고 생각했다. 무난하게 맛있지만 가격 대비 구성면에서도 아쉬움이 남아 추천드리기에는 다소 애매한 느낌이 있다. 감사히 맛있게 잘 먹고 갑니다.",
    },
  ];
  const fromWrap = $("fromKzExamples");
  FROM_KZ_SAMPLES.forEach((s) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = s.label;
    b.addEventListener("click", () => {
      $("kzInput").value = s.text;
      runDecode();
    });
    fromWrap.appendChild(b);
  });

  function runDecode() {
    const res = decodeKZ($("kzInput").value);
    if (!res) {
      showToast("해독할 KZ어 문장을 붙여넣어 주세요!");
      return;
    }
    $("decodeResultArea").style.display = "block";
    $("decodeVerdict").textContent = res.verdict;
    $("decodeEstScore").textContent = `${res.est.toFixed(2)} / 5.0`;
    const pct = Math.max(8, Math.min(100, ((res.est - 3.4) / 1.5) * 100));
    $("decodeBar").style.width = `${pct}%`;
    $("decodeBar").style.background = res.barColor;
    $("decodePlainSummary").textContent = res.plain;
    $("decodeClosingNote").textContent = res.closingNote;
    $("decodeHighlighted").innerHTML = res.highlightedHtml;
    $("decodeTokenList").innerHTML = res.hits
      .map(
        (h) => `
        <div class="token-card">
          <div><strong>${h.term}</strong> <span class="badge">${h.tier}</span> (${h.count}회)</div>
          <div style="color:#98a0b3; margin-top:3px;">평균 ${h.mean} (Lift ${h.lift >= 0 ? "+" : ""}${h.lift})</div>
          <div style="margin-top:3px;">${h.meaning}</div>
        </div>`
      )
      .join("");
  }

  $("decodeBtn").addEventListener("click", runDecode);
  $("clearKzBtn").addEventListener("click", () => {
    $("kzInput").value = "";
    $("decodeResultArea").style.display = "none";
  });

  // Tab 3: Dictionary
  let activeTier = "ALL";
  function renderDict() {
    const q = $("dictSearch").value.trim().toLowerCase();
    const list = DATA.lexicon.filter((item) => {
      const matchTier =
        activeTier === "ALL" ||
        (activeTier === "영단어" ? item.group === "en_flavor" || item.tier.includes("영단어") : item.tier.startsWith(activeTier.split(" ")[0]));
      const matchQ = !q || item.term.toLowerCase().includes(q) || item.meaning.toLowerCase().includes(q);
      return matchTier && matchQ;
    });
    $("dictCount").textContent = `${list.length}어`;
    const pillCls = (t) => (t.startsWith("L5") ? "p-l5" : t.startsWith("L4") ? "p-l4" : t.includes("반전") ? "p-rev" : t.startsWith("L2") ? "p-l2" : t.startsWith("L1") ? "p-l1" : "p-l3");
    $("dictGrid").innerHTML = list
      .map(
        (x) => `
        <div class="dict-card">
          <div class="dict-head">
            <span class="dict-term">${x.term}</span>
            <span class="pill ${pillCls(x.tier)}">${x.tier}</span>
          </div>
          <div class="dict-stats">
            <span>출현 ${x.occ}회 (${x.rate}%)</span>
            <span>평균 <strong>${x.mean}</strong></span>
            <span class="${x.lift >= 0 ? "lift-pos" : "lift-neg"}">${x.lift >= 0 ? "+" : ""}${x.lift}</span>
          </div>
          <div class="dict-meaning">${x.meaning}</div>
          ${x.sample ? `<div class="dict-sample">"${x.sample.t}" — ${x.sample.r} (${x.sample.s})</div>` : ""}
        </div>`
      )
      .join("");
  }

  $("dictSearch").addEventListener("input", renderDict);
  document.querySelectorAll("#dictTierFilters .filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#dictTierFilters .filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTier = btn.dataset.tier;
      renderDict();
    });
  });

  // Tab 4: Rankings, Best Pieces, Disappointments
  const genres = [...new Set(DATA.restaurants.map((r) => r.category))].sort();
  genres.forEach((g) => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g;
    $("rankGenre").appendChild(opt);
  });

  function renderRanks() {
    const q = $("rankSearch").value.trim().toLowerCase();
    const country = $("rankCountry").value;
    const genre = $("rankGenre").value;
    const sortBy = $("rankSort").value;

    let list = DATA.restaurants.filter((r) => {
      if (country !== "ALL" && r.country !== country) return false;
      if (genre !== "ALL" && r.category !== genre) return false;
      if (q && !(r.name.toLowerCase().includes(q) || r.region.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))) return false;
      return true;
    });

    if (sortBy === "bayes") list.sort((a, b) => (b.bayes ?? b.avg) - (a.bayes ?? a.avg) || b.tqi - a.tqi);
    else if (sortBy === "avg") list.sort((a, b) => b.avg - a.avg || b.tqi - a.tqi);
    else if (sortBy === "visits") list.sort((a, b) => b.visits3yr - a.visits3yr || b.tqi - a.tqi);
    else if (sortBy === "maxVisit") list.sort((a, b) => b.maxVisit - a.maxVisit || b.tqi - a.tqi);
    else list.sort((a, b) => b.tqi - a.tqi);

    $("rankList").innerHTML = list
      .slice(0, 150)
      .map(
        (r, i) => `
        <div class="rank-item">
          <div class="rank-left">
            <div class="rank-num ${i < 3 ? "top3" : ""}">${i + 1}</div>
            <div>
              <div class="rank-name">
                <a href="${r.url}" target="_blank" rel="noopener">${r.name} ↗</a>
                <span class="badge">${r.category}</span>
                ${r.pr ? `<span class="badge ${r.pr === "B-" || r.pr === "C+" ? "p-l1" : ""}">가성비 ${r.pr}</span>` : ""}
                ${r.regularTag === "핵심단골" ? `<span class="badge gold-badge" title="모임·정기 방문 참고 지표 (TQI v2 점수에는 미합산)">🏠 핵심단골</span>` : r.regularTag === "단골" ? `<span class="badge" title="다회 방문 참고 지표 (TQI v2 점수에는 미합산)">🔁 단골</span>` : ""}
              </div>
              <div class="rank-sub">${r.region || r.country} · ${r.price || "가격 미기재"} · TQI v2 <strong>${r.tqi}</strong> · 베이지안 ★${(r.bayes ?? r.avg).toFixed(2)} ${r.trend ? `· 추세 ${r.trend > 0 ? "+" : ""}${r.trend}` : ""}</div>
            </div>
          </div>
          <div class="rank-right">
            <div class="rank-score">★ ${r.avg.toFixed(2)}</div>
            <div class="rank-visits" title="단순 참고용 방문 횟수 (순위 점수 미반영)">참고: 3년 ${r.visits3yr}회 (누적 ${r.maxVisit}회)</div>
          </div>
        </div>`
      )
      .join("");
  }

  ["rankSearch", "rankCountry", "rankGenre", "rankSort"].forEach((id) => {
    $(id).addEventListener(id === "rankSearch" ? "input" : "change", renderRanks);
  });

  function renderPieces() {
    $("piecesList").innerHTML = DATA.pieces
      .map(
        (p, i) => `
        <div class="piece-card">
          <div class="piece-head">
            <div class="piece-dish">${i + 1}. ${p.restaurant} — ${p.dish}</div>
            <span class="badge gold-badge">★ ${p.score}</span>
          </div>
          <div class="piece-desc">"${p.desc}"</div>
          <div class="piece-foot">
            <span>${p.country} · ${p.category} · ${p.date} · 키워드: ${p.kw.join(", ")}</span>
            <a href="${p.url}" target="_blank" rel="noopener">블로그 원문 ↗</a>
          </div>
        </div>`
      )
      .join("");
  }

  function renderDisappointments() {
    $("disList").innerHTML = DATA.disappointments
      .map(
        (d, i) => `
        <div class="dis-card">
          <div class="piece-head">
            <div class="piece-dish" style="color:#ff9a82;">${i + 1}. ${d.restaurant} (${d.category})</div>
            <span class="badge p-l1">dishes ${d.score} · PR ${d.pr}</span>
          </div>
          <div class="piece-desc" style="color:#c9cedc;">
            공치사 <strong>${d.posFiller}회</strong> vs 완곡부정 <strong>${d.hedge}회</strong> · ${d.price || "가격 미기재"} (${d.date})<br/>
            ${d.quote ? `<em>"${d.quote}"</em>` : ""}
          </div>
          <div class="piece-foot">
            <span>맺음말: ${d.closing}</span>
            <a href="${d.url}" target="_blank" rel="noopener">블로그 원문 ↗</a>
          </div>
        </div>`
      )
      .join("");
  }

  // Optional BYOK Gemini AI modal
  function syncAiStatus() {
    const hasKey = Boolean(localStorage.getItem(STORAGE_KEY));
    $("aiDot").classList.toggle("ai-on", hasKey);
    $("aiStatusLabel").textContent = hasKey ? "Gemini AI 모드 ON" : "기본 코퍼스 엔진";
  }

  $("aiSettingsBtn").addEventListener("click", () => {
    $("geminiKeyInput").value = localStorage.getItem(STORAGE_KEY) || "";
    $("aiModal").style.display = "grid";
  });
  $("closeAiModal").addEventListener("click", () => ($("aiModal").style.display = "none"));
  $("saveAiKeyBtn").addEventListener("click", () => {
    const k = $("geminiKeyInput").value.trim();
    if (!k) {
      showToast("API 키를 입력해 주세요.");
      return;
    }
    localStorage.setItem(STORAGE_KEY, k);
    syncAiStatus();
    $("aiModal").style.display = "none";
    showToast("Gemini AI 초정밀 번역 모드가 활성화되었습니다!");
  });
  $("clearAiKeyBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    $("geminiKeyInput").value = "";
    syncAiStatus();
    $("aiModal").style.display = "none";
    showToast("기본 코퍼스 내장 엔진으로 전환되었습니다.");
  });

  // Initial render
  syncAiStatus();
  renderDict();
  renderRanks();
  renderPieces();
  renderDisappointments();
})();
