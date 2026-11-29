/**
 * ═══════════════════════════════════════════════════════════════
 *  THE GHOST PERFUMES — Dynamic Store Settings Loader
 *  Loads admin-customized content (images, text, contact) from
 *  Firebase RTDB and applies them to all storefront pages.
 * ═══════════════════════════════════════════════════════════════
 */
(function() {
    'use strict';

    var RTDB_URL = 'https://perfume-37ca2-default-rtdb.asia-southeast1.firebasedatabase.app';

    function loadStoreSettings() {
        var settings = null;

        // 1. Instant load from localStorage cache
        try {
            settings = JSON.parse(localStorage.getItem('ghost_store_settings'));
        } catch(e) {}
        if (settings) applySettings(settings);

        // 2. Realtime listener via Firebase RTDB SDK
        try {
            if (typeof GhostFirebase !== 'undefined' && GhostFirebase.rtdb) {
                GhostFirebase.rtdb.ref('settings').on('value', function(snapshot) {
                    var val = snapshot.val();
                    if (val && typeof val === 'object') {
                        applySettings(val);
                        localStorage.setItem('ghost_store_settings', JSON.stringify(val));
                    }
                });
            }
        } catch(_) {}

        // 3. Direct REST fetch to RTDB (always works on Vercel)
        Promise.all([
            fetch(RTDB_URL + '/settings.json').then(function(r) { return r.json(); }).catch(function() { return null; }),
            fetch(RTDB_URL + '/storeSettings.json').then(function(r) { return r.json(); }).catch(function() { return null; })
        ]).then(function(results) {
            var s1 = results[0];
            var s2 = results[1];
            // Prefer whichever has valid craftImage
            var data = (s1 && s1.craftImage) ? s1 : (s2 || s1);
            if (data && typeof data === 'object') {
                applySettings(data);
                localStorage.setItem('ghost_store_settings', JSON.stringify(data));
            }
        }).catch(function(err) {
            console.warn('[StoreSettings] RTDB fetch notice:', err);
        });
    }

    function applySettings(s) {
        if (!s) return;
        var page = window.location.pathname.toLowerCase();

        // ── HOMEPAGE (index.html) ──
        if (page === '/' || page.includes('index.html') || page.endsWith('/')) {
            // Hero section
            setTextContent('.hero-tagline', s.heroTagline);
            setTextContent('.hero-title', s.heroTitle);
            setTextContent('.hero-description', s.heroDescription);

            // Craft / About section
            setImgSrc('#craft-main-image', s.craftImage);
            setTextContent('#craft-badge-title', s.craftBadgeTitle);
            setTextContent('#craft-badge-subtitle', s.craftBadgeSubtitle);
            setTextContent('#craft-subtitle', s.craftSubtitle);
            setTextContent('#craft-heading', s.craftHeading);
            setTextContent('#craft-text1', s.craftText1);
            setTextContent('#craft-text2', s.craftText2);
            setTextContent('#craft-stat1-val', s.craftStat1Val);
            setTextContent('#craft-stat1-label', s.craftStat1Label);
            setTextContent('#craft-stat2-val', s.craftStat2Val);
            setTextContent('#craft-stat2-label', s.craftStat2Label);
            setTextContent('#craft-stat3-val', s.craftStat3Val);
            setTextContent('#craft-stat3-label', s.craftStat3Label);

            // Category cards
            setBgImage('#cat-bg-men', s.categoryMenImage);
            setTextContent('#cat-title-men', s.categoryMenTitle);
            setTextContent('#cat-subtitle-men', s.categoryMenSubtitle);

            setBgImage('#cat-bg-women', s.categoryWomenImage);
            setTextContent('#cat-title-women', s.categoryWomenTitle);
            setTextContent('#cat-subtitle-women', s.categoryWomenSubtitle);

            setBgImage('#cat-bg-unisex', s.categoryUnisexImage);
            setTextContent('#cat-title-unisex', s.categoryUnisexTitle);
            setTextContent('#cat-subtitle-unisex', s.categoryUnisexSubtitle);
        }

        // ── ABOUT PAGE (about.html) ──
        if (page.includes('about')) {
            setImgSrc('#about-lab-image', s.aboutImage);
            setTextContent('#about-section-subtitle', s.aboutSubtitle);
            setTextContent('#about-section-heading', s.aboutHeading);
            setTextContent('#about-story-p1', s.aboutStory1);
            setTextContent('#about-story-p2', s.aboutStory2);

            setTextContent('#about-pillar1-title', s.pillar1Title);
            setTextContent('#about-pillar1-text', s.pillar1Text);
            setTextContent('#about-pillar2-title', s.pillar2Title);
            setTextContent('#about-pillar2-text', s.pillar2Text);
            setTextContent('#about-pillar3-title', s.pillar3Title);
            setTextContent('#about-pillar3-text', s.pillar3Text);
        }

        // ── CONTACT / CONCIERGE PAGE (contact.html) ──
        if (page.includes('contact')) {
            setTextContent('#contact-address-text', s.contactAddress);

            var p1 = document.querySelector('#contact-phone-1');
            if (p1 && s.contactPhone1) {
                p1.textContent = s.contactPhone1;
                p1.href = 'tel:' + s.contactPhone1.replace(/\s+/g, '');
            }
            var p2 = document.querySelector('#contact-phone-2');
            if (p2 && s.contactPhone2) {
                p2.textContent = s.contactPhone2;
                p2.href = 'tel:' + s.contactPhone2.replace(/\s+/g, '');
            }

            var em = document.querySelector('#contact-email-link');
            if (em && s.contactEmail) {
                em.textContent = s.contactEmail;
                em.href = 'mailto:' + s.contactEmail;
            }

            var insta = document.querySelector('#contact-insta-link');
            if (insta) {
                if (s.contactInstagram) insta.textContent = s.contactInstagram;
                if (s.contactInstagramUrl) insta.href = s.contactInstagramUrl;
            }

            setTextContent('#contact-hours-text', s.contactHours);
        }

        // ── GLOBAL FOOTER ADDRESS / PHONE SYNC (on any page) ──
        if (s.contactAddress || s.contactEmail || s.contactPhone1) {
            document.querySelectorAll('.footer-newsletter').forEach(function(el) {
                var pList = el.querySelectorAll('p');
                if (pList.length >= 3) {
                    if (s.contactAddress) pList[0].innerHTML = s.contactAddress.replace(/,/g, ',<br>');
                    if (s.contactEmail) pList[1].innerHTML = '<i class="fas fa-envelope"></i> ' + s.contactEmail;
                    if (s.contactPhone1) {
                        var phoneStr = s.contactPhone1;
                        if (s.contactPhone2) phoneStr += ' / ' + s.contactPhone2;
                        pList[2].innerHTML = '<i class="fas fa-phone"></i> ' + phoneStr;
                    }
                }
            });
        }
    }

    // Helper: Set text content
    function setTextContent(selector, value) {
        if (!value) return;
        var el = document.querySelector(selector);
        if (el) el.textContent = value;
    }

    // Helper: Set image src
    function setImgSrc(selector, value) {
        if (!value) return;
        var el = document.querySelector(selector);
        if (el) el.src = value;
    }

    // Helper: Set background image on div
    function setBgImage(selector, value) {
        if (!value) return;
        var el = document.querySelector(selector);
        if (el) el.style.backgroundImage = "url('" + value + "')";
    }

    // Expose globally
    window.GhostStoreSettings = {
        load: loadStoreSettings,
        apply: applySettings
    };

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadStoreSettings);
    } else {
        loadStoreSettings();
    }
})();
