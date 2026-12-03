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
            'trade'    => tr('בעל מקצוע (אינסטלציה, חשמל, שיפוצים)', 'Trades (plumbing, electrical, renovation)'),
            'kids'     => tr('גן ילדים או חוגים', 'Kindergarten or kids’ classes'),
            'studio'   => tr('סטודיו, חדר כושר או אימון אישי', 'Studio, gym or personal training'),
            'shop'     => tr('חנות אונליין', 'Online store'),
            'services' => tr('משרד או נותן שירות', 'Office or service provider'),
            'other'    => tr('משהו אחר', 'Something else'),
        ],
    ],
    'loss' => [
        'title' => tr('איפה הכי הרבה לקוחות הולכים לכם לאיבוד?', 'Where do you lose the most customers?'),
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
        'title' => tr('מה גוזל לכם הכי הרבה זמן כל שבוע?', 'What takes up most of your time each week?'),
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

// The demo each answer points to: where customers are lost decides it; "not sure" goes by business type.
$qz_rules = [
    'loss' => ['calls' => '04-plumber', 'cancel' => '03-hair-salon', 'quotes' => '06-quote-followup', 'carts' => '05-abandoned-cart', 'noreturn' => '08-review-rebook'],
    'slow' => ['kids' => '01-kindergarten', 'studio' => '02-personal-trainer', 'trade' => '04-plumber', '*' => '01-kindergarten'],
    'biz'  => ['clinic' => '08-review-rebook', 'beauty' => '03-hair-salon', 'trade' => '04-plumber', 'kids' => '01-kindergarten',
               'studio' => '07-welcome-sequence', 'shop' => '05-abandoned-cart', 'services' => '06-quote-followup', 'other' => '01-kindergarten'],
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
    'rules' => $qz_rules,
    'demos' => $qz_demos,
    'msg'   => [
        'intro' => tr('היי שי, מילאתי את השאלון באתר:', 'Hi Shay, I filled in the quiz on your site:'),
        'biz'   => tr('סוג העסק', 'Business'),
        'loss'  => tr('איפה הולכים לקוחות', 'Where customers get lost'),
        'time'  => tr('מה גוזל הכי הרבה זמן', 'What takes the most time'),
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
          <div class="qz-opts">
            <?php foreach ($q['opts'] as $v => $label): ?>
            <label class="qz-opt"><input type="radio" name="<?= e($key) ?>" value="<?= e($v) ?>" data-label="<?= e($label) ?>"><span><?= e($label) ?></span></label>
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
          <a class="qz-thumb" href="#" data-quiz-demo-link><img src="" alt="" width="540" height="960" loading="lazy" decoding="async" data-quiz-poster><span class="qz-play" aria-hidden="true"></span></a>
          <div>
            <h3 data-quiz-title></h3>
            <p class="qz-sub" data-quiz-sub></p>
            <h4><?= tr('מאחורי הקלעים', 'Behind the scenes') ?></h4>
            <ol class="dm-flow" data-quiz-flow></ol>
            <a class="link qz-watch" href="#" data-quiz-demo-link><?= tr('לצפייה בסרטון', 'Watch the video') ?> <?= icon('arrow') ?></a>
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
<script src="<?= url('assets/js/quiz.js?v=1') ?>" defer></script>
