<?php
// Cookie notice + analytics (GA4, Microsoft Clarity). Output only when an ID is set in includes/config.php.
// Nothing loads until the visitor accepts; the choice is kept in localStorage and can be changed
// from the "Cookie settings" link in the footer. Clicks on WhatsApp, phone and email links and
// contact-form submissions are sent as events (assets/js/consent.js).
if (empty($GLOBALS['analytics_on'])) return;
$cfg = ['ga4' => $site['ga4_id'], 'clarity' => $site['clarity_id']];
?>
<div class="ck" role="region" aria-label="<?= tr('הודעת עוגיות', 'Cookie notice') ?>" data-consent hidden>
  <p><?= tr('האתר משתמש בכלי הסטטיסטיקה <bdi>Google Analytics</bdi> ו-<bdi>Microsoft Clarity</bdi> כדי להבין איך משתמשים בו ולשפר אותו. הם נטענים רק אם תאשרו.', 'This site uses analytics tools (Google Analytics and Microsoft Clarity) to understand how it’s used and improve it. They load only if you accept.') ?> <a href="<?= lurl('privacy#cookies') ?>"><?= tr('מדיניות הפרטיות', 'Privacy policy') ?></a></p>
  <div class="ck-acts">
    <button type="button" class="btn ck-yes" data-consent-yes><?= tr('מאשר/ת', 'Accept') ?></button>
    <button type="button" class="btn ck-no" data-consent-no><?= tr('לא, תודה', 'No thanks') ?></button>
  </div>
</div>
<script>window.SD_ANALYTICS = <?= json_encode($cfg) ?>;</script>
<script src="<?= url('assets/js/consent.js?v=1') ?>" defer></script>
