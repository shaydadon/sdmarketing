<?php
require_once __DIR__ . '/includes/config.php';
$page_id    = 'demos';
$page_title = tr('ככה זה עובד: אוטומציות לעסקים בפעולה | SDmarketing', 'See It in Action: Business Automations, Running | SDmarketing');
$page_desc  = tr('סרטונים קצרים של אוטומציות שרצות לבד: בוטים לוואטסאפ, רצפי מיילים ותוכן שמתפרסם לבד. מתחת לכל סרטון, מה קורה מאחורי הקלעים.', 'Short videos of automations running on their own: WhatsApp bots, email sequences and content that posts itself, with what happens behind the scenes under each one.');
$og_image   = 'assets/img/demos/' . $lang . '/09-social-automation.webp';
require __DIR__ . '/includes/header.php';
require __DIR__ . '/includes/demos-data.php';
$vdir = 'assets/video/demos/' . $lang . '/';
$pdir = 'assets/img/demos/' . $lang . '/';
?>

<section class="hero dark">
  <div class="glow" style="top:-100px;left:-200px" aria-hidden="true"></div>
  <div class="wrap p-hero">
    <nav class="crumb" aria-label="<?= tr('מיקום בעמוד', 'Breadcrumb') ?>"><a href="<?= lurl('') ?>"><?= tr('בית', 'Home') ?></a> / <b><?= tr('ככה זה עובד', 'See it in action') ?></b></nav>
    <div class="row">
      <h1 id="page-title"><?= tr('ככה זה עובד<span>אוטומציות בפעולה.</span>', 'See it in action<span>Automations, running.</span>') ?></h1>
    </div>
    <div class="row" style="align-items:center;margin-top:36px">
      <p class="lead" style="margin:0;max-width:620px"><?= tr('תשעה תהליכים יומיומיים שרצים לבד: בוטים לוואטסאפ, רצפי מיילים ותוכן שמתפרסם לבד. מתחת לכל סרטון, מה קורה מאחורי הקלעים.', 'Nine everyday workflows that run on their own: WhatsApp bots, email sequences and content that posts itself. Under each video, what happens behind the scenes.') ?></p>
    </div>
    <nav class="dm-jump" aria-label="<?= tr('קפיצה לקבוצה', 'Jump to a group') ?>">
      <?php foreach ($demo_groups as $g): ?><a href="#<?= e($g['id']) ?>"><?= e($g['title']) ?> <small><?= count($g['items']) ?></small></a><?php endforeach; ?>
    </nav>
  </div>
</section>

<?php foreach ($demo_groups as $g): ?>
<section class="dm-group" id="<?= e($g['id']) ?>" aria-labelledby="dm-h-<?= e($g['id']) ?>">
  <div class="wrap">
    <div class="dm-head">
      <h2 id="dm-h-<?= e($g['id']) ?>"><?= e($g['title']) ?></h2>
      <p><?= e($g['lead']) ?></p>
    </div>
    <div class="dm-grid<?= count($g['items']) === 1 ? ' one' : '' ?>">
      <?php foreach ($g['items'] as $d): ?>
      <article class="dm-card" aria-labelledby="dm-t-<?= e($d['id']) ?>">
        <div class="dm-vid">
          <video width="540" height="960" muted loop playsinline preload="none" data-inview-video poster="<?= e(url($pdir . $d['id'] . '.webp')) ?>" aria-label="<?= e(tr('סרטון: ', 'Video: ') . strip_tags(html_entity_decode($d['title']))) ?>">
            <source src="<?= e(url($vdir . $d['id'] . '.mp4')) ?>" type="video/mp4">
          </video>
        </div>
        <div class="dm-body">
          <span class="eyebrow"><?= e($d['eyebrow']) ?></span>
          <h3 id="dm-t-<?= e($d['id']) ?>"><?= $d['title'] ?></h3>
          <p class="dm-sub"><?= e($d['sub']) ?></p>
          <h4><?= tr('מאחורי הקלעים', 'Behind the scenes') ?></h4>
          <ol class="dm-flow"><?php foreach ($d['flow'] as $f): ?><li><?= e($f) ?></li><?php endforeach; ?></ol>
          <div class="dm-acts">
            <a class="btn btn-ink" href="<?= e(wa_link($site, $d['wa'])) ?>" target="_blank" rel="noopener"><?= icon('whatsapp') ?><span><?= tr('רוצה כזה לעסק', 'I want this') ?></span></a>
            <?php if (!empty($d['more'])): ?><a class="link" href="<?= e(lurl($d['more'][0])) ?>"><?= e($d['more'][1]) ?> <?= icon('arrow') ?></a><?php endif; ?>
          </div>
        </div>
      </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>
<?php endforeach; ?>

<?php
$cta_title = tr("איזה תהליך אצלכם\nיכול לרוץ לבד?", "Which part of your business\ncould run on its own?");
$cta_text  = tr('ספרו לי בהודעה קצרה מה העסק עושה ואיפה הולך לכם הכי הרבה זמן. אחזור עם רעיון ראשון שאפשר להתחיל ממנו.', 'Tell me in a short message what your business does and where most of your time goes. I’ll get back to you with a first idea you can start from.');
require __DIR__ . '/includes/cta.php';
require __DIR__ . '/includes/footer.php';
