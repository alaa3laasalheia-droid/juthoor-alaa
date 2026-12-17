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
  const files = Object.fromEntries([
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
    labIntroductions, gameIntroductions, terms:{}, adaptiveHints:{}, explanations:{}, dialogue:{}, music:null
  });
})();
