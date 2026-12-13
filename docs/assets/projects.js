// The home page's open-source cards: "Show info" (and the card's name and picture) link to the project's own page;
// with this script they open the project's panel instead, grown out of its card. The panels' content is static, in
// <template id="panel-<name>"> elements written by tools/repos.js. A modifier click or a middle click still opens the page.
(function () {
    var dialog = document.getElementById('project-pop');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    var content = dialog.querySelector('.pop-content');
    var closer = dialog.querySelector('.pop-close');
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

    function open(name, link) {
        var t = document.getElementById('panel-' + name);
        if (!t) return false;
        card = link.closest('.repo');
        opener = link;
        content.replaceChildren(t.content.cloneNode(true));
        dialog.setAttribute('aria-label', (content.querySelector('.pp-title') || {}).textContent || name);
        dialog.showModal();
        dialog.scrollTop = 0;
        closer.focus();
        if (!calm.matches && dialog.animate) {
            dialog.animate([{ transform: fromCard(), opacity: 0.4 }, { transform: 'none', opacity: 1 }],
                { duration: 340, easing: EASE });
            content.animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
        }
        return true;
    }

    function close() {
        if (!dialog.open || closing) return;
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
    // a click on the backdrop lands on the dialog itself, outside its content
    dialog.addEventListener('click', function (e) {
        if (e.target === dialog) close();
    });
    dialog.addEventListener('cancel', function (e) {
        e.preventDefault();
        close();
    });
})();
