/* Motion-powered polish: hero intro, scroll reveals, parallax and hover. */
(function () {
  'use strict';

  var Motion = window.Motion;
  if (!Motion) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var animate = Motion.animate;
  var inView = Motion.inView;
  var scroll = Motion.scroll;
  var stagger = Motion.stagger;
  var EASE_OUT = [0.22, 1, 0.36, 1];
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hiddenBases = [];

  var belowFold = function (el) {
    var rect = el.getBoundingClientRect();
    if (window.innerHeight < 240) return false;
    return rect.height > 8 && rect.top > window.innerHeight * 0.92;
  };

  var isNested = function (el) {
    return hiddenBases.some(function (base) {
      return base !== el && base.contains(el);
    });
  };

  var onceInView = function (el, options, run) {
    var stop = function () {};
    stop = inView(el, function () {
      run();
      stop();
    }, options);
  };

  var clearStyles = function (el) {
    el.style.opacity = '';
    el.style.transform = '';
    el.style.willChange = '';
  };

  var restoreAll = function () {
    hiddenBases.forEach(function (base) {
      clearStyles(base);
      base.querySelectorAll('*').forEach(clearStyles);
    });
    hiddenBases = [];
  };

  /* ---------------------------------------------------------------- */
  /* Hero intro                                                       */
  /* ---------------------------------------------------------------- */
  function setupHero() {
    var heroCopy = document.querySelector('.hero .hero-copy');
    if (!heroCopy) return;

    var h1 = heroCopy.querySelector('h1');
    var words = [];

    if (h1) {
      Array.prototype.slice.call(h1.childNodes).forEach(function (node) {
        if (node.nodeType !== Node.TEXT_NODE) return;
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
            return;
          }
          var word = document.createElement('span');
          word.style.display = 'inline-block';
          word.style.whiteSpace = 'pre';
          word.textContent = part;
          frag.appendChild(word);
          words.push(word);
        });
        node.parentNode.replaceChild(frag, node);
      });
      var grad = h1.querySelector('.grad-text');
      if (grad) {
        grad.style.display = 'inline-block';
        words.push(grad);
      }
    }

    var sequence = [
      [heroCopy.querySelector('.eyebrow'), 0.05],
      [heroCopy.querySelector('.hero-sub'), 0.4],
      [heroCopy.querySelector('.hero-search'), 0.5],
      [heroCopy.querySelector('.hero-ctas'), 0.6],
      [heroCopy.querySelector('.hero-trust'), 0.68],
    ];

    if (words.length) {
      animate(words, { opacity: [0, 1], y: [26, 0] }, { delay: stagger(0.055, { startDelay: 0.12 }), duration: 0.7, ease: EASE_OUT });
    }

    sequence.forEach(function (pair) {
      var el = pair[0];
      if (!el) return;
      animate(el, { opacity: [0, 1], y: [16, 0] }, { delay: pair[1], duration: 0.55, ease: EASE_OUT });
    });

    document.querySelectorAll('.hero .float-card').forEach(function (card, index) {
      animate(card, { opacity: [0, 1] }, { delay: 0.35 + index * 0.08, duration: 0.6, ease: 'easeOut' });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Scroll reveals                                                   */
  /* ---------------------------------------------------------------- */
  function revealSingle(el) {
    if (!el || isNested(el) || !belowFold(el)) return;
    el.style.opacity = '0';
    el.style.transform = 'translate3d(0, 22px, 0)';
    el.style.willChange = 'opacity, transform';
    hiddenBases.push(el);
    onceInView(el, { amount: 0.2, margin: '0px 0px -8% 0px' }, function () {
      animate(el, { opacity: [0, 1], y: [22, 0] }, {
        duration: 0.6,
        ease: EASE_OUT,
        onComplete: function () {
          window.setTimeout(function () {
            clearStyles(el);
          }, 80);
        },
      });
    });
  }

  function revealGroup(container, selector, step) {
    if (!container || isNested(container) || !belowFold(container)) return;
    var kids = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (kid) {
      return kid.getBoundingClientRect().height > 4;
    });
    if (!kids.length) return;
    kids.forEach(function (kid) {
      kid.style.opacity = '0';
      kid.style.transform = 'translate3d(0, 26px, 0)';
      kid.style.willChange = 'opacity, transform';
    });
    hiddenBases.push(container);
    onceInView(container, { amount: 0.15, margin: '0px 0px -6% 0px' }, function () {
      var stride = step || 0.055;
      animate(kids, { opacity: [0, 1], y: [26, 0] }, {
        delay: stagger(stride),
        duration: 0.62,
        ease: EASE_OUT,
      });
      var totalMs = ((kids.length - 1) * stride + 0.62 + 0.2) * 1000;
      var settle = function () {
        kids.forEach(clearStyles);
      };
      window.setTimeout(settle, totalMs);
      window.setTimeout(settle, totalMs + 450);
    });
  }

  function setupReveals() {
    var groups = [
      ['.content-section', ':scope > *', 0.07],
      ['.tool-grid', ':scope > *', 0.05],
      ['.category-grid', ':scope > *', 0.05],
      ['.feature-grid', ':scope > *', 0.05],
      ['.related-grid', ':scope > *', 0.05],
      ['.steps', '.step', 0.06],
      ['.benefit-list', '.benefit-item', 0.06],
      ['.limit-list', ':scope > li', 0.05],
      ['.use-case-list', ':scope > li', 0.05],
      ['.faq-list', '.faq', 0.05],
    ];

    groups.forEach(function (entry) {
      document.querySelectorAll(entry[0]).forEach(function (container) {
        revealGroup(container, entry[1], entry[2]);
      });
    });

    ['.section-head', '.cta-band', '.page-hero', '.static-hero', '.tool-hero', '.tools-filter', '.tool-workspace', '.legal-content'].forEach(function (selector) {
      document.querySelectorAll(selector).forEach(revealSingle);
    });

    var faqAnswers = document.querySelectorAll('.faq');
    faqAnswers.forEach(function (details) {
      details.addEventListener('toggle', function () {
        if (!details.open) return;
        var answer = details.querySelector('.faq-answer');
        if (answer) animate(answer, { opacity: [0, 1], y: [-4, 0] }, { duration: 0.25, ease: 'easeOut' });
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Parallax (scroll-linked)                                         */
  /* ---------------------------------------------------------------- */
  function setupParallax() {
    var main = document.querySelector('main');
    var bgGrid = document.querySelector('.bg-grid');
    var hero = document.querySelector('.hero');
    var heroCopy = hero && hero.querySelector('.hero-copy');

    if (main && bgGrid) {
      scroll(animate(bgGrid, { y: [0, 120] }, { ease: 'linear' }), {
        target: main,
        offset: ['start start', 'end start'],
      });
    }

    if (hero && heroCopy) {
      scroll(animate(heroCopy, { y: [0, 64], opacity: [1, 0.5] }, { ease: 'linear' }), {
        target: hero,
        offset: ['start start', 'end start'],
      });
    }
  }

  /* ---------------------------------------------------------------- */
  /* Hover polish                                                     */
  /* ---------------------------------------------------------------- */
  function setupHover() {
    if (!finePointer) return;

    document.querySelectorAll('.tool-card').forEach(function (card) {
      var frame = 0;
      card.addEventListener('pointermove', function (event) {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = 0;
          var rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var px = (event.clientX - rect.left) / rect.width - 0.5;
          var py = (event.clientY - rect.top) / rect.height - 0.5;
          animate(card, {
            transformPerspective: 800,
            rotateX: py * -4,
            rotateY: px * 5,
            y: -4,
            scale: 1.01,
          }, { duration: 0.28, ease: 'easeOut' });
        });
      });
      card.addEventListener('pointerleave', function () {
        animate(card, { transformPerspective: 800, rotateX: 0, rotateY: 0, y: 0, scale: 1 }, {
          type: 'spring',
          stiffness: 280,
          damping: 24,
        });
      });
    });

    document.querySelectorAll('main .btn-primary').forEach(function (button) {
      button.addEventListener('pointermove', function (event) {
        var rect = button.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        animate(button, { x: px * 4, y: py * 4 - 1 }, { duration: 0.2, ease: 'easeOut' });
      });
      button.addEventListener('pointerleave', function () {
        animate(button, { x: 0, y: 0 }, { type: 'spring', stiffness: 320, damping: 22 });
      });
    });
  }

  try {
    setupHero();
    setupReveals();
    setupParallax();
    setupHover();
  } catch (error) {
    restoreAll();
    if (window.console && console.warn) console.warn('Motion enhancements skipped:', error);
  }
})();
