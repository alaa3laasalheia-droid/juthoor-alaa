const JuthoorAudioManifest = (() => {
  const pages = {
    home: 'welcome',
    map: 'start_journey',
    labs: 'lab_welcome',
    diagnostic: 'diagnostic_intro',
    games: 'games_welcome',
    report: 'achievements_welcome'
  };
  const lessons = {
    numbers: 'numbers', writing: 'writing', add: 'addition', subtract: 'subtraction',
    multiply: 'multiplication', divide: 'division', fractions: 'fractions',
    shapes: 'shapes', solids: 'solids'
  };
  const labIntroductions = {
    numbers:'lab_numbers', operations:'lab_operations', balance:'lab_balance',
    multiply:'lab_multiplication', divide:'lab_division', fractions:'lab_fractions',
    geometry:'lab_geometry', solids:'lab_solids'
  };
  const gameIntroductions = {
    numbers:'game_orchard', writing:'game_post_office', add:'game_market',
    subtract:'game_canteen', multiply:'game_school_party', table:'game_friends_table',
    library:'game_library', fractions:'game_kitchen', shapes:'game_build_house',
    solids:'game_solids_workshop'
  };
  const symbols = {
    '+': ['plus', 'زائد'], '−': ['minus', 'ناقص'], '×': ['multiply', 'ضرب'],
    '÷': ['divide', 'قسمة'], '=': ['equals', 'يساوي'], '>': ['greater_than', 'أكبر من'],
    '<': ['less_than', 'أصغر من']
  };
  const correct = Array.from({length:5}, (_, i) => 'correct_0' + (i+1));
  const retry = Array.from({length:4}, (_, i) => 'retry_0' + (i+1));
  const celebrations = {hint:'hint_01', retrySuccess:'retry_success', mastery:'mastery', fruit:'fruit_growth'};
  const adaptiveHints = {
    "hint_numbers_01": {
      "skill": "numbers",
      "level": 1,
      "text": "انظر جيدًا إلى العناصر قبل أن تبدأ العد.",
      "tasks": [
        "count",
        "mission-numbers"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_numbers_02": {
      "skill": "numbers",
      "level": 2,
      "text": "حاول عدّ كل عنصر مرة واحدة فقط.",
      "tasks": [
        "count",
        "mission-numbers"
      ],
      "errors": [
        "matching"
      ],
      "procedural": false
    },
    "hint_numbers_03": {
      "skill": "numbers",
      "level": 3,
      "text": "رتّب العناصر في مجموعة ليسهل عليك عدّها.",
      "tasks": [
        "mission-numbers"
      ],
      "errors": [
        "matching"
      ],
      "procedural": true
    },
    "hint_writing_01": {
      "skill": "writing",
      "level": 1,
      "text": "تأمّل شكل العدد جيدًا.",
      "tasks": [
        "place",
        "ticket"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_writing_02": {
      "skill": "writing",
      "level": 2,
      "text": "انتبه إلى ترتيب الأرقام داخل العدد.",
      "tasks": [
        "place",
        "ticket",
        "post",
        "trace",
        "mission-writing"
      ],
      "errors": [
        "placeValue"
      ],
      "procedural": false
    },
    "hint_writing_03": {
      "skill": "writing",
      "level": 3,
      "text": "تذكّر أن لكل رقم قيمة تختلف حسب موقعه.",
      "tasks": [
        "place",
        "ticket",
        "post",
        "trace",
        "mission-writing"
      ],
      "errors": [
        "placeValue"
      ],
      "procedural": true
    },
    "hint_addition_01": {
      "skill": "add",
      "level": 1,
      "text": "فكّر، ماذا يحدث عندما نضمّ مجموعتين؟",
      "tasks": [
        "groups",
        "shop-sum"
      ],
      "errors": [
        "operations"
      ],
      "procedural": false
    },
    "hint_addition_02": {
      "skill": "add",
      "level": 2,
      "text": "حاول تمثيل كل مجموعة باستخدام العناصر.",
      "tasks": [
        "groups",
        "shop-sum"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_addition_03": {
      "skill": "add",
      "level": 3,
      "text": "ابدأ بأحد العددين، ثم تابع العدّ بإضافة العدد الآخر.",
      "tasks": [
        "groups",
        "line"
      ],
      "errors": [
        "operations"
      ],
      "procedural": true
    },
    "hint_subtraction_01": {
      "skill": "subtract",
      "level": 1,
      "text": "فكّر في الكمية التي كانت موجودة في البداية.",
      "tasks": [
        "remove",
        "compare",
        "shop",
        "line",
        "mission-subtract",
        "shop-change"
      ],
      "errors": [
        "operations"
      ],
      "procedural": false
    },
    "hint_subtraction_02": {
      "skill": "subtract",
      "level": 2,
      "text": "حاول تمثيل الكمية التي ستزيلها.",
      "tasks": [
        "remove",
        "mission-subtract"
      ],
      "errors": [
        "operations"
      ],
      "procedural": false
    },
    "hint_subtraction_03": {
      "skill": "subtract",
      "level": 3,
      "text": "بعد الإزالة، انظر إلى العناصر المتبقّية.",
      "tasks": [
        "remove",
        "mission-subtract"
      ],
      "errors": [],
      "procedural": true
    },
    "hint_multiplication_01": {
      "skill": "multiply",
      "level": 1,
      "text": "انتبه إلى عدد المجموعات وعدد العناصر فيها.",
      "tasks": [
        "array",
        "shelves",
        "priced",
        "mission-multiply"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_multiplication_02": {
      "skill": "multiply",
      "level": 2,
      "text": "تأكّد أن كل مجموعة تحتوي على العدد نفسه من العناصر.",
      "tasks": [
        "array",
        "shelves",
        "mission-multiply"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_multiplication_03": {
      "skill": "multiply",
      "level": 3,
      "text": "يمكنك استخدام الجمع المتكرر ليساعدك في الحل.",
      "tasks": [
        "array",
        "shelves",
        "priced",
        "mission-multiply"
      ],
      "errors": [
        "multiplication"
      ],
      "procedural": true
    },
    "hint_division_01": {
      "skill": "divide",
      "level": 1,
      "text": "فكّر كيف يمكنك توزيع العناصر بعدل.",
      "tasks": [
        "share",
        "mission-table"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_division_02": {
      "skill": "divide",
      "level": 2,
      "text": "وزّع العناصر واحدًا تلو الآخر.",
      "tasks": [
        "share",
        "mission-table",
        "mission-library"
      ],
      "errors": [
        "sharing"
      ],
      "procedural": false
    },
    "hint_division_03": {
      "skill": "divide",
      "level": 3,
      "text": "تأكّد أن جميع المجموعات حصلت على العدد نفسه.",
      "tasks": [
        "share",
        "mission-table",
        "mission-library"
      ],
      "errors": [
        "sharing"
      ],
      "procedural": true
    },
    "hint_fractions_01": {
      "skill": "fractions",
      "level": 1,
      "text": "تأمّل الكل والأجزاء التي يتكوّن منها.",
      "tasks": [
        "pie",
        "chocolate",
        "fractionCompare",
        "mission-fractions"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_fractions_02": {
      "skill": "fractions",
      "level": 2,
      "text": "تأكّد أن الأجزاء متساوية في الحجم.",
      "tasks": [
        "pie",
        "chocolate",
        "fractionCompare",
        "mission-fractions"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_fractions_03": {
      "skill": "fractions",
      "level": 3,
      "text": "انتبه إلى الأجزاء المطلوبة، ثم إلى جميع أجزاء الكل.",
      "tasks": [
        "pie",
        "chocolate",
        "mission-fractions"
      ],
      "errors": [
        "parts"
      ],
      "procedural": true
    },
    "hint_shapes_01": {
      "skill": "shapes",
      "level": 1,
      "text": "تأمّل الشكل من جميع الاتجاهات.",
      "tasks": [
        "real",
        "rotated"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_shapes_02": {
      "skill": "shapes",
      "level": 2,
      "text": "انتبه إلى عدد الأضلاع والزوايا.",
      "tasks": [
        "real",
        "rotated",
        "none",
        "description",
        "mission-shapes"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_shapes_03": {
      "skill": "shapes",
      "level": 3,
      "text": "قارن بين أطوال الأضلاع وخصائص الأشكال.",
      "tasks": [
        "real",
        "rotated",
        "none",
        "description",
        "mission-shapes"
      ],
      "errors": [
        "quadrilaterals"
      ],
      "procedural": true
    },
    "hint_solids_01": {
      "skill": "solids",
      "level": 1,
      "text": "حاول النظر إلى المجسّم من زاوية مختلفة.",
      "tasks": [
        "real",
        "workshop-assembled"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_solids_02": {
      "skill": "solids",
      "level": 2,
      "text": "انتبه إلى الأوجه والأسطح المنحنية.",
      "tasks": [
        "real",
        "none",
        "description",
        "mission-solids",
        "workshop-assembled"
      ],
      "errors": [],
      "procedural": false
    },
    "hint_solids_03": {
      "skill": "solids",
      "level": 3,
      "text": "تخيّل شكل المجسّم إذا فردت أسطحه.",
      "tasks": [
        "solid-face-count",
        "workshop-assembled"
      ],
      "errors": [],
      "procedural": true
    }
  };
  const files = Object.fromEntries([
    ...Object.keys(adaptiveHints).map(id => [id, 'hints/'+id+'.mp3']),
    ...[...Object.values(pages), ...correct, ...retry, ...Object.values(celebrations)].map(id => [id, id+'.mp3']),
    ...Object.values(lessons).map(id => ['lesson_'+id, 'lessons/lesson_'+id+'.mp3']),
    ...Array.from({length:21}, (_, n) => {
      const id='number_'+String(n).padStart(2,'0');
      return [id, 'pronunciation/numbers/'+id+'.mp3'];
    }),
    ...Object.values(labIntroductions).map(id => [id, 'labs/'+id+'.mp3']),
    ...Object.values(gameIntroductions).map(id => [id, 'games/'+id+'.mp3']),
    ...Object.values(symbols).map(([id]) => [id, 'pronunciation/math_symbols/'+id+'.mp3'])
  ]);
  return Object.freeze({
    base: new URL('./',document.currentScript.src).href, files:Object.freeze(files),
    pages, lessons, symbols, correct, retry, celebrations,
    // Register future clips in files before assigning them to one of these event groups.
    labIntroductions, gameIntroductions, terms:{}, adaptiveHints, explanations:{}, dialogue:{}, music:null
  });
})();
