<?php
require_once __DIR__ . '/includes/config.php';
$page_id    = 'projects';
$page_title = tr('פרויקטים: חנות אונליין, אפליקציית PWA וצ׳אטבוט | SDmarketing', 'Projects: Online Store, PWA & WhatsApp Chatbot | SDmarketing');
$page_desc  = tr('עבודות של SDmarketing: בניית חנות אונליין, אתרי תדמית ואפליקציית PWA ללא צורך בחנות האפליקציות, עם צילומי מסך אמיתיים.', 'Real work by SDmarketing: an e-commerce store, a progressive web app that installs without an app store, and a WhatsApp chatbot that books appointments.');
require __DIR__ . '/includes/header.php';
require __DIR__ . '/includes/projects-data.php';
require __DIR__ . '/includes/case-details.php';
?>

<section class="hero dark">
  <div class="glow" style="top:-100px;left:-200px" aria-hidden="true"></div>
  <div class="wrap p-hero">
    <nav class="crumb" aria-label="<?= tr('מיקום בעמוד', 'Breadcrumb') ?>"><a href="<?= lurl('') ?>"><?= tr('בית', 'Home') ?></a> / <b><?= tr('פרויקטים', 'Projects') ?></b></nav>
    <div class="row">
      <h1 id="page-title"><?= tr('פרויקטים<span>שעובדים באוויר.</span>', 'Projects<span>that are live.</span>') ?></h1>
    </div>
    <div class="row" style="align-items:center;margin-top:36px">
      <p class="lead" style="margin:0;max-width:560px"><?= tr('חנויות, אתרים ואפליקציות שבניתי. אפשר להיכנס ולנסות בעצמכם.', 'Online stores, websites and apps I’ve built. Open them and try them yourself.') ?></p>
    </div>
  </div>
</section>

<div data-showcase>
<?php foreach ($projects as $i => $p): ?>
<section class="case" id="case-<?= e($p['slug']) ?>" data-cat="<?= e($p['cat']) ?>" aria-labelledby="case-title-<?= e($p['slug']) ?>">
  <div class="wrap">
    <div class="case-head">
      <div>
        <h2 id="case-title-<?= e($p['slug']) ?>" lang="en"><?= e($p['name']) ?></h2>
        <div class="tags"><span class="tag acc"><?= e($p['tag']) ?></span></div>
      </div>
      <div>
        <p class="desc"><?= e($p['summary']) ?></p>
        <?php case_details($p['challenge'], $p['built'], !empty($p['show_link']) ? '<a class="btn btn-ink" href="' . e($p['url']) . '" target="_blank" rel="noopener">' . e($p['url_label']) . icon('external') . '</a>' : '', $p['service']); ?>
      </div>
    </div>

    <?php if ($p['slug'] === 'excerly'): ?>
      <div class="stage stage-ex-nice" data-scroll-region="<?= tr('צילומי מסך של Excerly, אפשר לגלול הצידה', 'Excerly screenshots, scrollable') ?>">
        <?php foreach ([
          ['assets/img/projects/excerly/home-m.webp', tr('מסך היום באפליקציית Excerly', 'The Today screen in the Excerly app')],
          ['assets/img/projects/excerly/workouts-m.webp', tr('מסך האימונים באפליקציית Excerly', 'The Workouts screen in the Excerly app')],
          ['assets/img/projects/excerly/session-m.webp', tr('מסך אימון באפליקציית Excerly', 'A workout session in the Excerly app')],
          ['assets/img/projects/excerly/nutrition-m.webp', tr('מסך התזונה באפליקציית Excerly', 'The Nutrition screen in the Excerly app')],
        ] as $shot): ?>
          <div class="mphone"><img src="<?= e(url($shot[0])) ?>" alt="<?= e($shot[1]) ?>" width="780" height="1688" loading="lazy" decoding="async"></div>
        <?php endforeach; ?>
      </div>
    <?php elseif ($p['slug'] === 'fisha'): ?>
      <div class="stage stage-fisha">
        <div class="browser main">
          <div class="bar"><i></i><i></i><i></i><u></u></div>
          <img class="tall" src="<?= url('assets/img/projects/fisha/originals-main.webp') ?>" alt="<?= tr('עמוד Originals בחנות fisha.shop', 'The Originals page on fisha.shop') ?>" width="1600" height="1133" loading="lazy" decoding="async">
        </div>
        <div class="side">
          <div class="browser"><div class="bar"><i></i><i></i><i></i><u></u></div><img src="<?= url('assets/img/projects/fisha/shop-hq-c.webp') ?>" alt="<?= tr('עמוד החנות fisha.shop', 'The fisha.shop shop page') ?>" width="1600" height="929" loading="lazy" decoding="async"></div>
          <div class="browser"><div class="bar"><i></i><i></i><i></i><u></u></div><img src="<?= url('assets/img/projects/fisha/tattoos-2.webp') ?>" alt="<?= tr('Flash sheet בחנות fisha.shop', 'A flash sheet on fisha.shop') ?>" width="1600" height="1000" loading="lazy" decoding="async"></div>
          <div class="browser"><div class="bar"><i></i><i></i><i></i><u></u></div><img src="<?= url('assets/img/projects/fisha/tattoos-1.webp') ?>" alt="<?= tr('עמוד הקעקועים של fisha.shop', 'The tattoos page on fisha.shop') ?>" width="1600" height="1000" loading="lazy" decoding="async"></div>
        </div>
      </div>
    <?php else: $shot = $p['shots'][0]; ?>
      <div class="stage stage-one">
        <div class="browser">
          <div class="bar"><i></i><i></i><i></i><u></u></div>
          <img src="<?= e(url($shot['src'])) ?>" alt="<?= e($shot['alt']) ?>" width="<?= (int) $shot['w'] ?>" height="<?= (int) $shot['h'] ?>" loading="lazy" decoding="async">
        </div>
      </div>
    <?php endif; ?>
  </div>
</section>
<?php endforeach; ?>
<section class="case" id="concept-lilach" data-cat="web" aria-labelledby="case-title-lilach">
  <div class="wrap">
    <div class="case-head">
      <div>
        <h2 id="case-title-lilach" lang="en">Lilach Ceramics</h2>
        <div class="tags"><span class="tag acc"><?= tr('קונספט · עסק דמיוני', 'Concept · fictional business') ?></span></div>
      </div>
      <div>
        <p class="desc"><?= tr('דף נחיתה לחנות של מוצר אחד. בגלילה הספל מתקרב, הזיגוג מחליף את הצבע של כל הסצנה, וההזמנה נעשית באותו עמוד. בניתי אותו כקונספט, ולילך קרמיקה היא עסק דמיוני.', 'A landing page for a one-product shop. As you scroll the mug comes closer, the glaze changes the colour of the whole scene, and ordering happens on the same page. I built it as a concept; Lilach Ceramics is a fictional business.') ?></p>
        <div class="acts">
          <a class="btn btn-ink" href="<?= e(url('concepts/lilach-ceramics' . (tr('', 'en') === 'en' ? '?lang=en' : ''))) ?>" target="_blank" rel="noopener"><?= tr('לנסות את הדף', 'Try the page') ?><?= icon('external') ?></a>
          <a class="link" href="<?= e(lurl('services#websites')) ?>"><?= tr('לשירות בניית אתרים וחנויות', 'Websites and online stores') ?> <?= icon('arrow') ?></a>
        </div>
      </div>
    </div>
    <div class="stage stage-one">
      <div class="browser">
        <div class="bar"><i></i><i></i><i></i><u></u></div>
        <img src="<?= e(url('assets/img/projects/concepts/lilach-' . tr('he', 'en') . '.webp')) ?>" alt="<?= tr('קונספט דף הנחיתה של לילך קרמיקה: ספל בזיגוג טרקוטה עם כרטיסים שמסבירים את החומר, הזיגוג והידית', 'The Lilach Ceramics landing-page concept: a terracotta-glazed mug with cards explaining the clay, glaze and handle') ?>" width="1600" height="1000" loading="lazy" decoding="async">
      </div>
    </div>
  </div>
</section>
<section class="case" id="concept-vena" data-cat="web" aria-labelledby="case-title-vena">
  <div class="wrap">
    <div class="case-head">
      <div>
        <h2 id="case-title-vena" lang="<?= tr('he', 'en') ?>"><?= tr('VENA · מטבחי שיש במידה', 'VENA · Made-to-measure marble kitchens') ?></h2>
        <div class="tags"><span class="tag acc">Scroll story · Configurator</span></div>
      </div>
      <div>
        <p class="desc"><?= tr('אטלייה לשיש טבעי: המצלמה נסוגה מהווריד אל האי, ובסוף מתכננים את האי שלכם במידה.', 'A natural-marble atelier: the camera pulls back from the vein to the island, then you plan your own island to measure.') ?></p>
        <div class="acts">
          <a class="btn btn-ink" href="<?= e(url('concepts/marble-kitchens-v4' . (tr('', 'en') === 'en' ? '?lang=en' : ''))) ?>" target="_blank" rel="noopener"><?= tr('לנסות את הדף', 'Try the page') ?><?= icon('external') ?></a>
          <a class="link" href="<?= e(lurl('services#websites')) ?>"><?= tr('לשירות בניית אתרים וחנויות', 'Websites and online stores') ?> <?= icon('arrow') ?></a>
        </div>
      </div>
    </div>
    <div class="stage stage-one">
      <div class="browser">
        <div class="bar"><i></i><i></i><i></i><u></u></div>
        <img src="<?= e(url('assets/img/projects/concepts/marble-kitchens-v4.webp')) ?>" alt="<?= tr('קונספט דף הנחיתה של VENA: אי מטבח משיש קלקטה עם ברז זהב, ולצדו המסך בטלפון', 'The VENA landing-page concept: a Calacatta marble kitchen island with a brass faucet, beside the phone screen') ?>" width="1600" height="1000" loading="lazy" decoding="async">
      </div>
    </div>
  </div>
</section>
<section class="case" id="concept-vena-v5" data-cat="web" aria-labelledby="case-title-vena-v5">
  <div class="wrap">
    <div class="case-head">
      <div>
        <h2 id="case-title-vena-v5" lang="<?= tr('he', 'en') ?>"><?= tr('VENA · שיש בצבע מלא', 'VENA · Marble in full colour') ?></h2>
        <div class="tags"><span class="tag acc">Scroll story · Colour sweep</span></div>
      </div>
      <div>
        <p class="desc"><?= tr('מטבחי שיש שמחליפים צבע תוך כדי גלילה: אמרלד, קובלט, טרקוטה, זעפרן וזהב — ובסוף מתכננים את האי במידה.', 'Marble kitchens that change colour as you scroll: emerald, cobalt, terracotta, saffron and gold, then plan your island to measure.') ?></p>
        <div class="acts">
          <a class="btn btn-ink" href="<?= e(url('concepts/marble-kitchens-v5' . (tr('', 'en') === 'en' ? '?lang=en' : ''))) ?>" target="_blank" rel="noopener"><?= tr('לנסות את הדף', 'Try the page') ?><?= icon('external') ?></a>
          <a class="link" href="<?= e(lurl('services#websites')) ?>"><?= tr('לשירות בניית אתרים וחנויות', 'Websites and online stores') ?> <?= icon('arrow') ?></a>
        </div>
      </div>
    </div>
    <div class="stage stage-one">
      <div class="browser">
        <div class="bar"><i></i><i></i><i></i><u></u></div>
        <img src="<?= e(url('assets/img/projects/concepts/marble-kitchens-v5.webp')) ?>" alt="<?= tr('קונספט דף הנחיתה של VENA: אי מטבח משיש אמרלד, ולצדו מסכים בכחול, אדום וזהב', 'The VENA landing-page concept: an emerald marble kitchen island, beside screens in blue, red and gold') ?>" width="1600" height="1000" loading="lazy" decoding="async">
      </div>
    </div>
  </div>
</section>
<?php require __DIR__ . '/includes/wa-demo.php'; ?>
<?php require __DIR__ . '/includes/reels-case.php'; ?>
<section class="auto-more" data-cat="automations" aria-labelledby="auto-more-title">
  <div class="wrap">
    <div class="auto-more-box">
      <div>
        <h2 id="auto-more-title"><?= tr('עוד אוטומציות, בסרטונים קצרים.', 'More automations, in short videos.') ?></h2>
        <p><?= tr('בוטים לוואטסאפ, רצפי מיילים ותוכן שמתפרסם לבד.', 'WhatsApp bots, email sequences and content that posts itself.') ?></p>
      </div>
      <a class="btn btn-ink" href="<?= lurl('automations') ?>"><?= tr('לכל האוטומציות', 'See all automations') ?><?= icon('arrow') ?></a>
    </div>
  </div>
</section>
</div>

<section class="next" style="padding-top:0">
  <div class="wrap">
    <div class="box">
      <div>
        <h2><?= tr('הפרויקט הבא<br><span>יכול להיות שלכם.</span>', 'Your project<br><span>could be next.</span>') ?></h2>
        <p><?= tr('חנות, אתר, אפליקציה, בוט, קידום אורגני או קמפיין ממומן? כל פרויקט כאן התחיל בהודעה אחת. ספרו לי מה אתם צריכים ואחזור עם הצעה.', 'An online store, a website, an app, a chatbot, SEO or a paid campaign? Every project here started with a single message. Tell me what you need and I’ll get back to you with a proposal.') ?></p>
      </div>
      <div class="ctas">
        <a class="btn btn-acc" href="<?= e(wa_link($site)) ?>" target="_blank" rel="noopener"><?= icon('whatsapp') ?><span><?= tr('דברו איתי בוואטסאפ', 'Chat on WhatsApp') ?></span></a>
        <a class="btn btn-ghost-d" href="<?= lurl('contact') ?>"><?= tr('לטופס יצירת קשר', 'Fill out the contact form') ?></a>
      </div>
    </div>
  </div>
</section>

<?php require __DIR__ . '/includes/footer.php'; ?>
