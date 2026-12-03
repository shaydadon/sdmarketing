<?php
// The article-to-reels automation built for this site (content/social/). Rendered on the projects page after Boardog.
$rc_v = 'assets/video/demos/' . $lang . '/';
$rc_p = 'assets/img/demos/' . $lang . '/';
?>
<section class="case" id="case-reels" data-cat="automations" aria-labelledby="case-reels-title">
  <div class="wrap">
    <div class="case-head">
      <div>
        <h2 id="case-reels-title"><?= tr('מאמר ← רילס', 'Article → Reels') ?></h2>
        <div class="tags"><span class="tag acc"><?= tr('אוטומציית תוכן לרשתות החברתיות', 'Social media content automation') ?></span></div>
      </div>
      <div>
        <p class="desc"><?= tr('אוטומציה שבניתי לאתר הזה: כל מאמר חדש הופך ל־2 רילס בעברית ובאנגלית, שמתפרסמים בפייסבוק, באינסטגרם ובלינקדאין.', 'An automation I built for this site: every new article becomes 2 reels in Hebrew and English, posted to Facebook, Instagram and LinkedIn.') ?></p>
        <?php case_details(
            tr('כל מאמר חדש צריך גם סרטונים לרשתות, בשתי שפות ובשלוש רשתות. לעשות את זה ידנית בכל פעם זו אותה עבודה שוב ושוב.', 'Every new article also needs videos for social media, in two languages and on three networks. Doing that by hand each time is the same work over and over.'),
            $is_en
                ? ['Spots a new article the moment it goes live', '2 scripts written from the article itself: its main points and its Q&A', 'Animated video with music, rendered in Hebrew and English', 'Posted to Facebook, Instagram and LinkedIn, with an approval step first']
                : ['זיהוי מאמר חדש ברגע שהוא עולה לאתר', '2 תסריטים מתוך המאמר עצמו: עיקרי הדברים ושאלות ותשובות', 'סרטון עם אנימציה ומוזיקה, בעברית ובאנגלית', 'פרסום בפייסבוק, באינסטגרם ובלינקדאין, עם שלב אישור לפני'],
            '<a class="btn btn-ink" href="' . e(wa_link($site, tr('היי, ראיתי באתר את האוטומציה שהופכת מאמרים לרילס ואשמח למשהו דומה', 'Hi, I saw the article-to-reels automation on your site and I’d like something similar'))) . '" target="_blank" rel="noopener">' . tr('לשיחה על אוטומציית תוכן', 'Ask me about content automation') . icon('external') . '</a>',
            ['automations', tr('לשירות אוטומציות שיווק', 'See marketing automation')]
        ); ?>
      </div>
    </div>

    <div class="stage rc-stage">
      <figure>
        <div class="dm-vid"><video width="540" height="960" muted loop playsinline preload="none" data-inview-video poster="<?= e(url($rc_p . '09-social-automation.webp')) ?>" aria-label="<?= tr('סרטון: השרשרת מהמאמר ועד הפרסום', 'Video: the chain from article to posts') ?>"><source src="<?= e(url($rc_v . '09-social-automation.mp4')) ?>" type="video/mp4"></video></div>
        <figcaption><?= tr('השרשרת: מהמאמר ועד הפרסום', 'The chain: from article to posts') ?></figcaption>
      </figure>
      <figure>
        <div class="dm-vid"><video width="540" height="960" muted loop playsinline preload="none" data-inview-video poster="<?= e(url($rc_p . 'reel-sample.webp')) ?>" aria-label="<?= tr('סרטון: רילס שהאוטומציה יצרה ממאמר באתר', 'Video: a reel the automation made from an article') ?>"><source src="<?= e(url($rc_v . 'reel-sample.mp4')) ?>" type="video/mp4"></video></div>
        <figcaption><?= tr('רילס שיצא ממאמר באתר', 'A reel made from one of the site’s articles') ?></figcaption>
      </figure>
    </div>
  </div>
</section>
