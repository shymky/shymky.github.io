document.addEventListener('DOMContentLoaded', () => {
    // Phone menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const gnav = document.getElementById('gnav');

    if (menuToggle && gnav) {
        menuToggle.addEventListener('click', () => {
            gnav.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }

    // Header menu: smooth scroll, and briefly "blue-screen" the chosen section
    const HIGHLIGHT_MS = 1800;
    const headerHeight = document.querySelector('.header').offsetHeight;
    let highlightTimer;

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            if (gnav) gnav.classList.remove('active');
            if (menuToggle) menuToggle.classList.remove('active');

            const targetSection = document.querySelector(link.getAttribute('href'));
            if (!targetSection) return;

            // only one blue section at a time
            document.querySelectorAll('.section.is-current').forEach(s => s.classList.remove('is-current'));
            clearTimeout(highlightTimer);
            if (targetSection.classList.contains('section')) {
                targetSection.classList.add('is-current');
                // the footer face smiles along while the section is blue
                document.dispatchEvent(new CustomEvent('section-highlight', { detail: { duration: HIGHLIGHT_MS } }));
                highlightTimer = setTimeout(() => targetSection.classList.remove('is-current'), HIGHLIGHT_MS);
            }

            window.scrollTo({
                top: targetSection.offsetTop - headerHeight + 10,
                behavior: 'smooth'
            });
        });
    });

    // Profile photo. Secret: the 5th hover (mouse) or 5th tap (touch) swaps in the glasses photo; the next one goes back
    const profileImages = document.querySelectorAll('.liquid-profile');
    const photoWrapper = document.querySelector('.mv-photo-final');

    if (photoWrapper && profileImages.length > 0) {
        let current = 0;
        let count = 0;
        const step = () => {
            if (current === 0) {
                count += 1;
                if (count < 5) return;
                count = 0;
            }
            profileImages[current].classList.remove('active');
            current = (current + 1) % profileImages.length;
            profileImages[current].classList.add('active');
        };
        photoWrapper.addEventListener('pointerenter', (e) => {
            if (e.pointerType === 'mouse') step();
        });
        photoWrapper.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse') step();
        });

        // no right-click menu (keeps "Save image" out of reach)
        photoWrapper.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    // ":(" faces: blink now and then, pull a funny face by themselves now and then,
    // and a click turns them into a random happy face
    const happyFaces = ['XD', ':D', ':p', ':P', ';)', '=D', 'B)', ':3', '^_^', '8)', ':)',
        // Japanese kaomoji (faces only, no words)
        '(ﾟ∀ﾟ)', '(・ω・)', '(￣▽￣)', '(*´ω｀*)', '(´-ω-)', '(・_・)', '(´・ω・)', '(ﾟдﾟ)'];
    // These never come up on click (no overlap with happyFaces).
    const funnyFaces = [':O', 'o_O', ';P', ':S', 'D:', '>:)', 'x_x', ':|', '=O', ':-/',
        // old-school Japanese internet (2channel) faces
        '(´∀｀)ﾓﾅｰ', 'm9(^Д^)', 'щ(ﾟДﾟщ)', '(　ﾟ∀ﾟ)o彡ﾟ', 'ﾍ(ﾟ∀ﾟﾍ)ｱﾋｬ', '(*´Д｀)ﾊｧﾊｧ'];
    const sadFace = '<span class="smile-eyes">:</span><span class="smile-mouth">(</span>';
    const pick = (faces) => faces[Math.floor(Math.random() * faces.length)];
    const between = (min, max) => min + Math.random() * (max - min);

    document.querySelectorAll('.bsod-smile').forEach(smile => {
        let backTimer;
        const isSad = () => smile.querySelector('.smile-eyes') !== null;

        // show `face` with a hop, then go back to ":(" after `duration` ms
        const smileFor = (face, duration) => {
            smile.textContent = face;
            smile.classList.remove('is-happy', 'is-blinking');
            void smile.offsetWidth; // restart the hop animation
            smile.classList.add('is-happy');

            clearTimeout(backTimer);
            backTimer = setTimeout(() => {
                smile.innerHTML = sadFace;
                smile.classList.remove('is-happy');
            }, duration);
        };

        smile.addEventListener('click', () => {
            let next;
            do {
                next = pick(happyFaces);
            } while (next === smile.textContent);
            smileFor(next, 3000);
        });

        // the footer face smiles while a section is "blue-screened" from the header menu
        if (smile.classList.contains('footer-smile')) {
            document.addEventListener('section-highlight', (e) => smileFor(':)', e.detail.duration));
        }

        // blink about twice every 30 seconds (not right after the page opens)
        const scheduleBlink = () => {
            setTimeout(() => {
                if (isSad()) {
                    smile.classList.add('is-blinking');
                    setTimeout(() => smile.classList.remove('is-blinking'), 140);
                }
                scheduleBlink();
            }, between(11000, 19000));
        };
        scheduleBlink();

        // now and then, pull a funny face for 2 seconds (no hop)
        const scheduleFunnyFace = () => {
            setTimeout(() => {
                if (isSad()) {
                    smile.textContent = pick(funnyFaces);
                    clearTimeout(backTimer);
                    backTimer = setTimeout(() => { smile.innerHTML = sadFace; }, 2000);
                }
                scheduleFunnyFace();
            }, between(60000, 150000));
        };
        scheduleFunnyFace();
    });
});

// Email addresses are kept out of the HTML (as user + domain) and put together here,
// so simple address-harvesting bots don't pick them up.
document.querySelectorAll('.js-mail').forEach(link => {
    const address = link.dataset.u + '\u0040' + link.dataset.d;
    link.href = 'mailto:' + address;
    if (link.hasAttribute('data-show')) link.textContent = address;
});
