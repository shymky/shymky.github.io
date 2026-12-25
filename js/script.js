document.addEventListener('DOMContentLoaded', () => {
    // 2. Mobile Menu Toggle
    const menuToggle = document.getElementById('menu-toggle');
    const gnav = document.getElementById('gnav');

    if (menuToggle && gnav) {
        menuToggle.addEventListener('click', () => {
            gnav.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
    }

    // 3. Smooth Scroll & Jump Highlight
    const navLinks = document.querySelectorAll('.nav-link');
    const headerHeight = document.querySelector('.header').offsetHeight;

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            if (gnav) gnav.classList.remove('active');
            const menuToggle = document.getElementById('menu-toggle');
            if (menuToggle) menuToggle.classList.remove('active');

            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                // Paint the chosen section blue (only one at a time)
                document.querySelectorAll('.section.is-current').forEach(s => s.classList.remove('is-current'));
                clearTimeout(window.__currentSectionTimer);
                if (targetSection.classList.contains('section')) {
                    targetSection.classList.add('is-current');
                    // the footer face smiles along while the section is blue
                    document.dispatchEvent(new CustomEvent('section-highlight', { detail: { duration: 1800 } }));
                    // Go back to normal after a while
                    window.__currentSectionTimer = setTimeout(() => {
                        targetSection.classList.remove('is-current');
                    }, 1800);
                }

                document.querySelectorAll('.section-title').forEach(title => {
                    title.classList.remove('jump-highlight');
                });
                window.scrollTo({
                    top: targetSection.offsetTop - headerHeight + 10,
                    behavior: 'smooth'
                });

                // Trigger visual feedback (Orange border)
                const targetTitle = targetSection.querySelector('.section-title');
                if (targetTitle) {
                    targetTitle.classList.add('jump-highlight');
                    setTimeout(() => {
                        targetTitle.classList.remove('jump-highlight');
                    }, 1500);
                }
            }
        });
    });

    // 4. Profile Image Toggle
    const profileImages = document.querySelectorAll('.liquid-profile');
    const photoWrapper = document.querySelector('.mv-photo-final');

    if (photoWrapper && profileImages.length > 0) {
        // Secret: the 5th hover (mouse) or 5th tap (touch) swaps in the glasses photo; the next one goes back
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

        // Disable right-click context menu
        photoWrapper.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            return false;
        });
    }

    // 5. ":(" blinks now and then; a click turns it into a random happy face
    const happyFaces = ['XD', ':D', ':p', ':P', ';)', '=D', 'B)', ':3', '^_^', '8)', ':)',
        // Japanese kaomoji (faces only, no words)
        '(ﾟ∀ﾟ)', '(・ω・)', '(￣▽￣)', '(*´ω｀*)', '(´-ω-)', '(・_・)', '(´・ω・)', '(ﾟдﾟ)'];
    const sadFace = '<span class="smile-eyes">:</span><span class="smile-mouth">(</span>';

    document.querySelectorAll('.bsod-smile').forEach(smile => {
        let backTimer;

        smile.addEventListener('click', () => {
            let next;
            do {
                next = happyFaces[Math.floor(Math.random() * happyFaces.length)];
            } while (next === smile.textContent);
            smile.textContent = next;
            smile.classList.remove('is-happy', 'is-blinking');
            void smile.offsetWidth; // restart the hop animation
            smile.classList.add('is-happy');

            clearTimeout(backTimer);
            backTimer = setTimeout(() => {
                smile.innerHTML = sadFace;
                smile.classList.remove('is-happy');
            }, 3000);
        });

        // the footer face smiles while a section is "blue-screened" from the header menu
        if (smile.classList.contains('footer-smile')) {
            document.addEventListener('section-highlight', (e) => {
                smile.textContent = ':)';
                smile.classList.remove('is-happy', 'is-blinking');
                void smile.offsetWidth;
                smile.classList.add('is-happy');
                clearTimeout(backTimer);
                backTimer = setTimeout(() => {
                    smile.innerHTML = sadFace;
                    smile.classList.remove('is-happy');
                }, e.detail.duration);
            });
        }

        const isSad = () => smile.querySelector('.smile-eyes') !== null;
        const between = (min, max) => min + Math.random() * (max - min);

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

        // now and then, pull a funny face by itself.
        // These never come up on click (no overlap with happyFaces).
        const funnyFaces = [':O', 'o_O', ';P', ':S', 'D:', '>:)', 'x_x', ':|', '=O', ':-/',
            // old-school Japanese internet (2channel) faces
            '(´∀｀)ﾓﾅｰ', 'm9(^Д^)', 'щ(ﾟДﾟщ)', '(　ﾟ∀ﾟ)o彡ﾟ', 'ﾍ(ﾟ∀ﾟﾍ)ｱﾋｬ', '(*´Д｀)ﾊｧﾊｧ'];
        const scheduleFunnyFace = () => {
            setTimeout(() => {
                if (isSad()) {
                    smile.textContent = funnyFaces[Math.floor(Math.random() * funnyFaces.length)];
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
