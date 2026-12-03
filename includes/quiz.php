<?php
// "Which automation fits your business?" Three questions, then a suggested first workflow (one of
// the demo videos on this page) and a WhatsApp message with the answers already written in.
// Needs $demo_groups (includes/demos-data.php). The steps and the result are run by assets/js/quiz.js;
// without JavaScript all three questions show, with a plain WhatsApp link under them.
$qz_q = [
    'biz' => [
        'title' => tr('מה סוג העסק?', 'What kind of business is it?'),
        'opts'  => [
            'clinic'   => tr('קליניקה או טיפולים', 'Clinic or treatments'),
            'beauty'   => tr('מספרה או קוסמטיקה', 'Hair or beauty salon'),
            'trade'    => tr('בעל מקצוע', 'Trades'),
            'kids'     => tr('גן ילדים או חוגים', 'Kindergarten or kids’ classes'),
            'studio'   => tr('סטודיו, חדר כושר או אימון אישי', 'Studio, gym or personal training'),
            'shop'     => tr('חנות אונליין', 'Online store'),
            'services' => tr('משרד או נותן שירות', 'Office or service provider'),
            'other'    => tr('משהו אחר', 'Something else'),
        ],
    ],
    'loss' => [
        'title' => tr('איפה לקוחות הולכים לכם לאיבוד?', 'Where do you lose customers?'),
        'hint'  => tr('אפשר לבחור יותר מתשובה אחת', 'Pick as many as apply'),
        'multi' => true,
        'opts'  => [
            'slow'     => tr('פניות שלא מקבלות מענה מהר', 'Messages that don’t get a quick reply'),
            'calls'    => tr('שיחות שלא נענו', 'Missed calls'),
            'cancel'   => tr('ביטולים ותורים שנשארים ריקים', 'Cancellations and empty slots'),
            'quotes'   => tr('הצעות מחיר שאף אחד לא חוזר אליהן', 'Quotes that never get an answer'),
            'carts'    => tr('עגלות שננטשות באתר', 'Abandoned carts'),
            'noreturn' => tr('לקוחות שלא חוזרים בפעם השנייה', 'Customers who don’t come back'),
            'unsure'   => tr('עוד לא ברור לנו', 'Not sure yet'),
        ],
    ],
    'time' => [
        'title' => tr('מה גוזל לכם זמן כל שבוע?', 'What takes up your time each week?'),
        'hint'  => tr('אפשר לבחור יותר מתשובה אחת', 'Pick as many as apply'),
        'multi' => true,
        'opts'  => [
            'answers'  => tr('לענות שוב ושוב על אותן שאלות', 'Answering the same questions again and again'),
            'schedule' => tr('לקבוע תורים ולשלוח תזכורות', 'Booking appointments and sending reminders'),
            'followup' => tr('לרדוף אחרי לידים והצעות מחיר', 'Chasing leads and quotes'),
            'data'     => tr('להעתיק פרטים בין טבלאות ומערכות', 'Copying details between sheets and systems'),
            'email'    => tr('לשלוח מיילים ללקוחות', 'Emailing customers'),
            'content'  => tr('לכתוב תוכן לרשתות', 'Writing social media posts'),
        ],
    ],
];

// Which demo to suggest. Every answer adds points to the demos it fits, in all three questions:
// a place where customers are lost weighs most (3), the business type gives 3 to the demo made for
// it and 1 to a close one, and each time-consuming task adds 1-3. The suggestion is always a demo
// that solves a problem picked in question 2 (any demo after "not sure"): the one made for this
// business type if there is one, otherwise the one with the most points. Other demos with 3 points
// or more are listed under it as further matches. assets/js/quiz.js does the counting.
$qz_scores = [
    'biz'  => [
        'clinic'   => ['08-review-rebook' => 3, '03-hair-salon' => 1],
        'beauty'   => ['03-hair-salon' => 3, '08-review-rebook' => 1],
        'trade'    => ['04-plumber' => 3, '06-quote-followup' => 1],
        'kids'     => ['01-kindergarten' => 3, '07-welcome-sequence' => 1],
        'studio'   => ['02-personal-trainer' => 3, '07-welcome-sequence' => 1],
        'shop'     => ['05-abandoned-cart' => 3, '07-welcome-sequence' => 1],
        'services' => ['06-quote-followup' => 3, '02-personal-trainer' => 1],
        'other'    => [],
    ],
    'loss' => [
        'slow'     => ['01-kindergarten' => 3, '02-personal-trainer' => 3],
        'calls'    => ['04-plumber' => 3],
        'cancel'   => ['03-hair-salon' => 3],
        'quotes'   => ['06-quote-followup' => 3],
        'carts'    => ['05-abandoned-cart' => 3],
        'noreturn' => ['08-review-rebook' => 3, '07-welcome-sequence' => 1],
        'unsure'   => [],
    ],
    'time' => [
        'answers'  => ['01-kindergarten' => 2, '02-personal-trainer' => 2],
        'schedule' => ['02-personal-trainer' => 2, '01-kindergarten' => 1, '03-hair-salon' => 1, '08-review-rebook' => 1],
        'followup' => ['06-quote-followup' => 2, '02-personal-trainer' => 1],
        'data'     => ['04-plumber' => 1, '01-kindergarten' => 1],
        'email'    => ['05-abandoned-cart' => 1, '06-quote-followup' => 1, '07-welcome-sequence' => 1, '08-review-rebook' => 1],
        'content'  => ['09-social-automation' => 3],
    ],
];
$qz_demos = [];
foreach ($demo_groups as $g) {
    foreach ($g['items'] as $d) {
        $qz_demos[$d['id']] = [
            'title'  => html_entity_decode(strip_tags($d['title']), ENT_QUOTES, 'UTF-8'),
            'sub'    => $d['sub'],
            'flow'   => $d['flow'],
            'poster' => url('assets/img/demos/' . $lang . '/' . $d['id'] . '.webp'),
        ];
    }
}
$qz_data = [
    'wa'    => $site['whatsapp'],
    'scores' => $qz_scores,
    'demos' => $qz_demos,
    'msg'   => [
        'intro' => tr('היי שי, מילאתי את השאלון באתר:', 'Hi Shay, I filled in the quiz on your site:'),
        'biz'   => tr('סוג העסק', 'Business'),
        'loss'  => tr('איפה הולכים לקוחות', 'Where customers get lost'),
        'time'  => tr('מה גוזל זמן', 'What takes up time'),
        'end'   => tr('אשמח לשמוע מאיפה כדאי להתחיל.', 'I’d like to hear where to start.'),
    ],
];
?>
<section class="qz" id="quiz" aria-labelledby="qz-title">
  <div class="wrap">
    <div class="qz-box" data-quiz data-quiz-cfg="<?= e(json_encode($qz_data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) ?>">
      <div class="qz-head">
        <span class="eyebrow"><?= tr('3 שאלות, פחות מדקה', '3 questions, under a minute') ?></span>
        <h2 id="qz-title"><?= tr('איזו אוטומציה תתאים לעסק שלכם?', 'Which automation fits your business?') ?></h2>
        <p><?= tr('ענו על שלוש שאלות ותקבלו תהליך ראשון שכדאי להתחיל ממנו, עם הסרטון שמראה אותו.', 'Answer three questions and get a first workflow to start with, along with the video that shows it.') ?></p>
      </div>

      <form class="qz-form" data-quiz-form novalidate>
        <div class="qz-prog" aria-hidden="true" hidden data-quiz-prog><span class="qz-bar"><i data-quiz-bar></i></span><b data-quiz-count>1/3</b></div>
        <?php $n = 0; foreach ($qz_q as $key => $q): $n++; ?>
        <fieldset class="qz-step" data-quiz-step="<?= $n ?>" data-key="<?= e($key) ?>">
          <legend><span class="qz-n"><?= $n ?>/3</span><?= e($q['title']) ?></legend>
          <?php if (!empty($q['hint'])): ?><p class="qz-hint"><?= e($q['hint']) ?></p><?php endif; ?>
          <div class="qz-opts">
            <?php foreach ($q['opts'] as $v => $label): ?>
            <label class="qz-opt"><input type="<?= empty($q['multi']) ? 'radio' : 'checkbox' ?>" name="<?= e($key) ?>" value="<?= e($v) ?>" data-label="<?= e($label) ?>"<?= $v === 'unsure' ? ' data-exclusive' : '' ?>><span><?= e($label) ?></span></label>
            <?php endforeach; ?>
          </div>
        </fieldset>
        <?php endforeach; ?>
        <div class="qz-nav" hidden data-quiz-nav>
          <button type="button" class="qz-back" data-quiz-back><?= tr('חזרה', 'Back') ?></button>
          <button type="submit" class="btn btn-ink" data-quiz-next disabled><span data-quiz-next-label><?= tr('הבא', 'Next') ?></span><?= icon('arrow') ?></button>
        </div>
        <noscript><p class="qz-nojs"><a class="btn btn-ink" href="<?= e(wa_link($site, tr('היי שי, אשמח לשמוע איזו אוטומציה תתאים לעסק שלי', 'Hi Shay, I’d like to hear which automation fits my business'))) ?>" target="_blank" rel="noopener"><?= icon('whatsapp') ?><span><?= tr('לשלוח את התשובות בוואטסאפ', 'Send my answers on WhatsApp') ?></span></a></p></noscript>
      </form>

      <div class="qz-result" hidden data-quiz-result tabindex="-1" aria-live="polite">
        <span class="eyebrow"><?= tr('כדאי להתחיל מכאן', 'A good place to start') ?></span>
        <div class="qz-rec">
          <a class="qz-thumb" href="#" data-quiz-demo-link><span class="qz-play" aria-hidden="true"></span></a>
          <div>
            <h3 data-quiz-title></h3>
            <p class="qz-sub" data-quiz-sub></p>
            <h4><?= tr('מאחורי הקלעים', 'Behind the scenes') ?></h4>
            <ol class="dm-flow" data-quiz-flow></ol>
            <a class="link qz-watch" href="#" data-quiz-demo-link><?= tr('לצפייה בסרטון', 'Watch the video') ?> <?= icon('arrow') ?></a>
            <div class="qz-also" hidden data-quiz-also>
              <h4><?= tr('מתאים גם לתשובות שלכם', 'Also fits your answers') ?></h4>
              <ul data-quiz-also-list></ul>
            </div>
          </div>
        </div>
        <div class="qz-send">
          <p><?= tr('שלחו לי את התשובות בוואטסאפ ואחזור אליכם עם הצעה לעסק שלכם. ההודעה נפתחת כשהתשובות כבר כתובות בה, ואפשר לערוך אותה לפני השליחה.', 'Send me your answers on WhatsApp and I’ll get back to you with a suggestion for your business. The message opens with your answers already in it, and you can edit it before sending.') ?></p>
          <div class="qz-acts">
            <a class="btn btn-ink" href="<?= e(wa_link($site)) ?>" target="_blank" rel="noopener" data-quiz-wa><?= icon('whatsapp') ?><span><?= tr('לשלוח את התשובות בוואטסאפ', 'Send my answers on WhatsApp') ?></span></a>
            <button type="button" class="qz-back" data-quiz-restart><?= tr('להתחיל מחדש', 'Start over') ?></button>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
<script src="<?= url('assets/js/quiz.js?v=3') ?>" defer></script>
