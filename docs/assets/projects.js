// The home page's open-source cards: "Show info" (and the card's name and picture) link to the project's own page;
// with this script they open the project's panel instead, grown out of its card. The panels' content is static, in
// <template id="panel-<name>"> elements written by tools/repos.js. A modifier click or a middle click still opens the page.
// In the panel, the arrow buttons, the arrow keys and a sideways swipe move to the previous or next project, in the
// cards' order, wrapping around.
(function () {
    var dialog = document.getElementById('project-pop');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    var scroller = dialog.querySelector('.pop-scroll');
    var content = dialog.querySelector('.pop-content');
    var closer = dialog.querySelector('.pop-close');
    var prev = dialog.querySelector('.pop-prev');
    var next = dialog.querySelector('.pop-next');
    var names = Array.prototype.map.call(document.querySelectorAll('.repo-info[data-project]'), function (a) {
        return a.getAttribute('data-project');
    }).filter(function (n) {
        return document.getElementById('panel-' + n);
    });
    var current = null;
    var card = null;
    var opener = null;
    var closing = false;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var EASE = 'cubic-bezier(.2,.8,.2,1)';

    /** The transform that puts the dialog over the card, so it can grow from there and shrink back. */
    function fromCard() {
        var a = card.getBoundingClientRect();
        var b = dialog.getBoundingClientRect();
        return 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' +
            a.width / b.width + ',' + a.height / b.height + ')';
    }

    function titleOf(name) {
        var t = document.getElementById('panel-' + name);
        var h = t && t.content.querySelector('.pp-title');
        return h ? h.textContent : name;
    }

    function neighbour(step) {
        return names[(names.indexOf(current) + step + names.length) % names.length];
    }

    /** Fills the panel with a project's content and points the arrows at its neighbours. */
    function show(name) {
        current = name;
        content.replaceChildren(document.getElementById('panel-' + name).content.cloneNode(true));
        dialog.setAttribute('aria-label', titleOf(name));
        scroller.scrollTop = 0;
        var many = names.length > 1 && names.indexOf(name) !== -1;
        prev.hidden = next.hidden = !many;
        if (many) {
            prev.setAttribute('aria-label', 'Previous project: ' + titleOf(neighbour(-1)));
            next.setAttribute('aria-label', 'Next project: ' + titleOf(neighbour(1)));
            prev.title = prev.getAttribute('aria-label');
            next.title = next.getAttribute('aria-label');
        }
    }

    function open(name, link) {
        if (!document.getElementById('panel-' + name)) return false;
        card = link.closest('.repo');
        opener = link;
        show(name);
        dialog.showModal();
        closer.focus();
        if (!calm.matches && dialog.animate) {
            dialog.animate([{ transform: fromCard(), opacity: 0.4 }, { transform: 'none', opacity: 1 }],
                { duration: 340, easing: EASE });
            content.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
        }
        return true;
    }

    /** Moves to the previous (-1) or next (1) project; closing goes back to that project's card. */
    function go(step) {
        if (!dialog.open || closing || prev.hidden) return;
        var name = neighbour(step);
        var info = document.querySelector('.repo-info[data-project="' + name + '"]');
        card = info.closest('.repo');
        opener = info;
        var lost = content.contains(document.activeElement);
        show(name);
        if (lost) closer.focus();
        if (!calm.matches && content.animate) {
            content.animate([{ transform: 'translateX(' + step * 56 + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
                { duration: 260, easing: EASE });
        }
    }

    function close() {
        if (!dialog.open || closing) return;
        // after moving through the projects, the card to shrink back to may be off screen
        card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        var done = function () {
            closing = false;
            dialog.close();
            if (opener) opener.focus();
        };
        if (calm.matches || !dialog.animate) return done();
        closing = true;
        content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
        dialog.animate([{ transform: 'none', opacity: 1 }, { transform: fromCard(), opacity: 0.2 }],
            { duration: 260, easing: EASE, fill: 'forwards' }).finished.then(function () {
            done();
            dialog.getAnimations().concat(content.getAnimations()).forEach(function (a) { a.cancel(); });
        });
    }

    document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a[data-project]');
        if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (open(link.getAttribute('data-project'), link)) e.preventDefault();
    });
    closer.addEventListener('click', close);
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    // a click on the backdrop lands on the dialog itself, as does one on the dialog's own padding (the arrows' bar)
    dialog.addEventListener('click', function (e) {
        if (e.target !== dialog) return;
        var r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    });
    dialog.addEventListener('cancel', function (e) {
        e.preventDefault();
        close();
    });
    dialog.addEventListener('keydown', function (e) {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            go(e.key === 'ArrowLeft' ? -1 : 1);
        }
    });

    // a mostly sideways swipe: left for the next project, right for the previous one
    var touch = null;
    scroller.addEventListener('touchstart', function (e) {
        touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null;
    }, { passive: true });
    scroller.addEventListener('touchend', function (e) {
        if (!touch || e.touches.length) return;
        var dx = e.changedTouches[0].clientX - touch.x;
        var dy = e.changedTouches[0].clientY - touch.y;
        var quick = Date.now() - touch.t < 800;
        touch = null;
        if (quick && Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    scroller.addEventListener('touchcancel', function () { touch = null; }, { passive: true });
})();
