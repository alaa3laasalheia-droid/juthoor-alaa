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
    ...["number_53","number_54","number_55","number_56","number_57","number_58","number_59","number_60","number_63","number_64","number_65","number_66","number_67","number_68","number_69","number_70","number_73","number_74","number_75","number_76","number_77","number_78","number_79","number_80","number_83","number_84","number_85","number_86","number_87","number_88","number_89","number_90","number_93","number_94","number_95","number_96","number_97","number_98","number_99"].map(id=>[id,'pronunciation/numbers/'+id+'.mp3']),
    ...["number_34","number_35","number_36","number_37","number_38","number_39","number_40","number_43","number_44","number_45","number_46","number_47","number_48","number_49","number_50","number_100","number_100_prefix","number_200","number_200_prefix","number_300","number_300_prefix","number_400","number_400_prefix","number_500","number_500_prefix","number_600","number_600_prefix","number_700","number_700_prefix","number_800","number_800_prefix","number_900","number_900_prefix"].map(id=>[id,'pronunciation/numbers/'+id+'.mp3']),
    ...["numbers_warehouse_missing","numbers_warehouse_order","ui_optional_extra"].map(id=>[id,'lessons/numbers/'+id+'.mp3']),
    ...["ui_juthoor","ui_my_tree","ui_games","ui_laboratory","ui_achievements","ui_about","ui_back_games","ui_introduction","ui_discover","ui_understand","ui_experiment","ui_apply","ui_master","ui_listen","ui_listen_feedback","ui_zero_concept","ui_previous_next","ui_comparison","ui_olive_season","ui_palestinian_market","ui_number_train","ui_count_again","ui_compare_new_baskets","ui_new_activity","ui_optional_challenge","ui_new_challenge"].map(id=>[id,'lessons/numbers/'+id+'.mp3']),
    ...["ui_lab_number_quantity","ui_lab_number_line","ui_lab_compare","ui_lab_order","ui_lab_place_value","ui_lab_place_hundreds","ui_say_name","ui_resume_journey","ui_begin_play","ui_empty_basket","ui_range_20","ui_range_99","ui_range_999","ui_shuffle_cards","ui_ascending","ui_descending","ui_combine_ten","ui_split_ten","ui_combine_hundred","ui_split_hundred","ui_open_number_lab","ui_play_olive_game","ui_listen_mission","ui_submit_crates","ui_prepare_shipment","ui_submit_order","ui_return_olive","ui_return_apple","ui_reorder_crates","ui_next_mission","ui_show_game_result","ui_choose_another_game","ui_play_again"].map(id=>[id,'lessons/numbers/'+id+'.mp3']),
    ...["diag_check","diag_sphere","diag_continue","diag_pause","diag_start","diag_resume","diag_welcome","diag_followup","diag_out_of","diag_choose","diag_listen","diag_fraction_question","diag_operation_question","diag_write_question","diag_count_question","diag_select_fraction","diag_select_name","diag_select_symbol","diag_place_value","diag_next_number","diag_solid_question","diag_shape_question","diag_cube","diag_rectangle","diag_triangle","diag_square","diag_circle","diag_incorrect","diag_correct","diag_fraction_over","diag_cone","diag_cylinder","diag_challenge","diag_application","diag_foundation","diag_learning_plan","diag_complete","diag_tree_growth","diag_mastered","diag_review","diag_start_activity","diag_first_activity","diag_begin_journey","diag_skill_solids","diag_skill_shapes","diag_skill_fractions","diag_skill_divide","diag_skill_multiply","diag_skill_subtract","diag_skill_numbers","diag_skill_writing","diag_skill_add","diag_review_skill","diag_select_result"].map(id=>[id,'diagnostic/'+id+'.mp3']),
    ...[21,22,23,24,25,26,27,28,29,30,31,32,33,41,42,51,52,61,62,71,72,81,82,91,92].map(n=>['number_'+n,'pronunciation/numbers/number_'+n+'.mp3']),
    ...Object.keys(adaptiveHints).map(id => [id, 'hints/'+id+'.mp3']),
    ...["numbers_remove_fruit","numbers_basket_question","numbers_discover_end","numbers_discover_welcome","numbers_empty_basket","numbers_explain_ascending","numbers_explain_compare","numbers_explain_count","numbers_explain_descending","numbers_explain_equal","numbers_explain_line","numbers_explain_zero","numbers_pick_instruction","numbers_return_instruction","numbers_shuffle_train","numbers_touch_once","numbers_train_instruction","numbers_understand_end","numbers_understand_welcome","numbers_zero_previous"].map(id => [id, 'lessons/numbers/'+id+'.mp3']),
    ...["numbers_practice_welcome","numbers_practice_target","numbers_practice_harvest","numbers_practice_zero","numbers_question_previous","numbers_question_next","numbers_question_missing","numbers_price_first","numbers_price_second","numbers_question_compare","numbers_question_expensive","numbers_question_cheaper","numbers_train_ascending","numbers_train_descending","numbers_hint_count","numbers_hint_line","numbers_hint_compare","numbers_hint_order","numbers_easier_activity","numbers_practice_end"].map(id => [id, 'lessons/numbers/'+id+'.mp3']),
    ...["numbers_apply_welcome","numbers_apply_strawberry","numbers_apply_kaak","numbers_apply_olive","numbers_apply_apple","numbers_apply_library","numbers_apply_post","numbers_apply_farm","numbers_apply_bakery","numbers_apply_missing","numbers_apply_nablus","numbers_apply_gaza","numbers_apply_jerusalem","numbers_apply_order_market","numbers_apply_order_olive","numbers_apply_order_post","numbers_apply_order_strawberry","numbers_apply_ascending","numbers_apply_descending","numbers_apply_end"].map(id => [id, 'lessons/numbers/'+id+'.mp3']),
    ...["numbers_mastery_welcome","numbers_mastery_pair_count","numbers_mastery_next_part","numbers_voice_then","numbers_mastery_missing","numbers_mastery_market","numbers_mastery_order","numbers_mastery_initial","numbers_mastery_retention","numbers_mastery_retention_retry","numbers_mastery_confirmed","numbers_mastery_review","numbers_mastery_extra","numbers_mastery_incorrect","numbers_mastery_bank_end","numbers_apply_hint_count","numbers_apply_hint_zero","numbers_apply_hint_compare","numbers_apply_review","numbers_apply_keypad","numbers_game_welcome","numbers_game_olive_target","numbers_game_apple_target","numbers_game_harvest","numbers_game_warehouse","numbers_game_market","numbers_game_left","numbers_game_right","numbers_game_more","numbers_game_less","numbers_game_incomplete","numbers_game_finish","numbers_lab_welcome","numbers_lab_line","numbers_lab_compare","numbers_lab_order","numbers_lab_place_value","numbers_lab_hundreds_instruction","numbers_lab_quantity","numbers_lab_previous","numbers_lab_current","numbers_lab_next","numbers_lab_read_order","numbers_lab_ascending_result","numbers_lab_descending_result","numbers_lab_mixed_result","numbers_voice_hundreds","numbers_voice_tens","numbers_voice_ones","numbers_voice_total","ui_hint","ui_reset_experiment","ui_listen_result","ui_listen_instructions","ui_continue_later","ui_new_numbers","ui_undo","ui_clear","ui_delete_digit","ui_ready","ui_start_verification","ui_review_simulation"].map(id => [id, 'lessons/numbers/'+id+'.mp3']),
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
