/* ==========================================================================
   Case 071: The Farewell Dinner
   room.js: room exploration page (pages/room.html)

   Draws the clickable investigation points, runs the inspection panel, and
   keeps the page in step with the shared state in evidence.js
   (window.Investigation). This file never touches LocalStorage directly.

   Only the Dining Room is built. Other ?room= values show a "not yet open"
   message instead of a room.
   ========================================================================== */

(function () {
    'use strict';

    /* ----------------------------------------------------------------------
       Room data
       Hotspot boxes (cx, cy, w, h) use the same 800 x 500 units as the SVG
       in room.html, so the two can be compared directly.
       evidence: the Investigation catalogue id collected by this point.
       ---------------------------------------------------------------------- */
    var ROOMS = {
        dining: {
            id: 'dining',
            name: 'Dining Room',
            points: [
                {
                    id: 'dinner-table',
                    name: 'Dinner Table',
                    box: { cx: 400, cy: 250, w: 420, h: 160 },
                    layer: 2,
                    label: 'bottom',
                    description: 'A long table laid for a full dinner party. The candles have burned low and most plates are barely touched. The place at the left head is different: no goblet, only a ring stain and a spill beside the plate.',
                    action: 'Examine the table',
                    findings: 'Every other setting is undisturbed: napkins folded, cutlery squared to the plate. Whatever happened at this table happened at the left head, and it happened before anyone cleared a thing.'
                },
                {
                    id: 'victims-chair',
                    name: 'Victim\u2019s Chair',
                    box: { cx: 136, cy: 254, w: 66, h: 74 },
                    layer: 4,
                    label: 'top',
                    description: 'The chair at the left head of the table, shoved back and turned at an angle. It stands well away from the table, as if it was pushed back in a hurry.',
                    action: 'Examine the chair',
                    findings: 'Its legs have left two short gouges in the floorboards, so it was thrown back with force rather than slid back politely. Nothing is tucked into the cushion or beneath the seat.'
                },
                {
                    id: 'broken-glass',
                    name: 'Broken Glass',
                    box: { cx: 150, cy: 350, w: 70, h: 54 },
                    layer: 4,
                    label: 'bottom',
                    evidence: 'broken-glass',
                    description: 'Curved shards of crystal glitter on the floorboards beside the chair, scattered in a fan. A faint, sticky stain has spread beneath them.',
                    action: 'Collect glass fragments',
                    findings: 'The shards fan outward from the left head of the table, consistent with the goblet falling from the victim\u2019s place. The largest piece still holds a dark, tacky residue. Collected, bagged and tagged.'
                },
                {
                    id: 'fireplace',
                    name: 'Fireplace / Mantel',
                    box: { cx: 400, cy: 56, w: 240, h: 72 },
                    layer: 3,
                    label: 'bottom',
                    evidence: 'torn-letter',
                    description: 'The fire has burned down to embers. Brass candlesticks and a small clock stand on the mantel. Among the ashes in the grate, a scrap of paper has survived the flames.',
                    action: 'Retrieve the paper',
                    findings: 'Someone tried to burn this and did not wait to see it finish. The page is handwritten, scorched along one edge and torn across the top.'
                },
                {
                    id: 'side-cabinet',
                    name: 'Side Cabinet',
                    box: { cx: 740, cy: 246, w: 78, h: 184 },
                    layer: 3,
                    label: 'bottom',
                    labelAlign: 'end',
                    evidence: 'fingerprint',
                    description: 'A dark wood cabinet against the right wall. A tray holds a crystal decanter and two clean glasses. The decanter is nearly full, but its neck is smudged.',
                    action: 'Dust for prints',
                    findings: 'Dusting powder brings up a clear partial print on the neck of the decanter, placed as if someone lifted it by the neck to pour. The print has been lifted and logged.'
                },
                {
                    id: 'floor-area',
                    name: 'Floor Area',
                    box: { cx: 400, cy: 437, w: 580, h: 90 },
                    layer: 1,
                    label: 'top',
                    description: 'Bare boards between the table and the hallway door. The floor has been walked on: scuffs and scrapes overlap in a rough path toward the door.',
                    action: 'Examine the floor',
                    findings: 'The scuffs run from the table toward the hallway door and overlap each other. More than one person crossed this floor after the glass fell. Nothing here names anyone yet.'
                }
            ]
        }
    };

    /* Areas the map links to that are not built yet */
    var PLANNED_AREAS = { kitchen: 'Kitchen', hallway: 'Hallway', study: 'Study' };

    var STAGE_W = 800;
    var STAGE_H = 500;

    /* ----------------------------------------------------------------------
       State
       ---------------------------------------------------------------------- */
    var room = null;
    var els = {};
    var activePoint = null;
    var returnFocus = null;
    var shownEvidence = null;   // ids already drawn in the log, to animate only new ones

    document.addEventListener('DOMContentLoaded', init);

    /* ----------------------------------------------------------------------
       Small helpers
       ---------------------------------------------------------------------- */
    function $(id) {
        return document.getElementById(id);
    }

    function make(tag, className, text) {
        var node = document.createElement(tag);
        if (className) { node.className = className; }
        if (text !== undefined) { node.textContent = text; }
        return node;
    }

    function pct(value, total) {
        return (value / total * 100).toFixed(3) + '%';
    }

    function pad(number) {
        return number < 10 ? '0' + number : String(number);
    }

    function isDone(point) {
        return Investigation.isInspected(room.id, point.id) ||
               Boolean(point.evidence && Investigation.has(point.evidence));
    }

    function doneLabel(point) {
        return point.evidence ? 'Evidence collected' : 'Investigated';
    }

    function stateLabel(point) {
        return isDone(point) ? doneLabel(point) : 'Not yet inspected';
    }

    /* ----------------------------------------------------------------------
       Start-up
       ---------------------------------------------------------------------- */
    function init() {
        els = {
            roomView: $('room-view'),
            unavailable: $('room-unavailable'),
            stagePoints: $('stage-points'),
            pointsList: $('points-list'),
            statInspected: $('stat-inspected'),
            statEvidence: $('stat-evidence'),
            evidenceLog: $('evidence-log'),
            evidenceEmpty: $('evidence-empty'),
            notice: $('storage-notice'),
            modal: $('inspect-modal'),
            panel: $('inspect-panel'),
            kicker: $('inspect-kicker'),
            badge: $('inspect-badge'),
            title: $('inspect-title'),
            desc: $('inspect-desc'),
            findings: $('inspect-findings'),
            findingsText: $('inspect-findings-text'),
            record: $('inspect-record'),
            recordNumber: $('inspect-record-number'),
            recordTitle: $('inspect-record-title'),
            recordDetail: $('inspect-record-detail'),
            action: $('inspect-action'),
            dismiss: $('inspect-dismiss'),
            close: $('inspect-close'),
            status: $('inspect-status')
        };

        var requested = (new URLSearchParams(window.location.search).get('room') || 'dining').toLowerCase();

        if (!Object.prototype.hasOwnProperty.call(ROOMS, requested)) {
            showUnavailable(requested);
            return;
        }

        if (!window.Investigation) {
            console.error('evidence.js did not load, so the shared investigation state is unavailable.');
            showUnavailable('', 'The investigation state could not be loaded. Check that js/evidence.js is present, then reload the page.');
            return;
        }

        room = ROOMS[requested];

        Investigation.markVisited(room.id);

        buildPoints();
        bindModal();
        Investigation.subscribe(render);
        render();
    }

    function showUnavailable(requested, customMessage) {
        var name = Object.prototype.hasOwnProperty.call(PLANNED_AREAS, requested)
            ? PLANNED_AREAS[requested]
            : '';

        els.roomView.classList.add('hidden');
        els.unavailable.classList.remove('hidden');

        $('room-title').textContent = name || 'Unknown Area';
        $('room-subtitle').textContent = 'Not yet open';
        $('room-tagline').textContent = 'Start with the primary crime scene.';
        $('route-current').textContent = name || 'Unknown Area';
        $('unavailable-title').textContent = name ? name + ' is not open yet' : 'Nothing to show here';
        $('unavailable-text').textContent = customMessage ||
            (name
                ? 'This area has not been opened for investigation yet. The evidence is strongest in the Dining Room.'
                : 'That area is not part of the case file. The Dining Room is the place to begin.');

        document.title = (name || 'Unknown Area') + ': Case 071, The Farewell Dinner';
    }

    /* ----------------------------------------------------------------------
       Building the scene (runs once)
       ---------------------------------------------------------------------- */
    function buildPoints() {

        room.points.forEach(function (point, index) {
            var number = index + 1;

            /* Hotspot over the illustration */
            var hotspot = make('button', 'hotspot');
            hotspot.type = 'button';
            hotspot.setAttribute('data-point', point.id);
            hotspot.setAttribute('aria-haspopup', 'dialog');
            hotspot.style.setProperty('--cx', pct(point.box.cx, STAGE_W));
            hotspot.style.setProperty('--cy', pct(point.box.cy, STAGE_H));
            hotspot.style.setProperty('--w', pct(point.box.w, STAGE_W));
            hotspot.style.setProperty('--h', pct(point.box.h, STAGE_H));
            hotspot.style.setProperty('--layer', point.layer);
            if (point.label === 'top') { hotspot.classList.add('hotspot--label-top'); }
            if (point.labelAlign === 'end') { hotspot.classList.add('hotspot--label-end'); }

            hotspot.appendChild(make('span', 'hotspot__pin', String(number)));
            hotspot.appendChild(make('span', 'hotspot__label', point.name));
            hotspot.querySelector('.hotspot__pin').setAttribute('aria-hidden', 'true');
            hotspot.querySelector('.hotspot__label').setAttribute('aria-hidden', 'true');
            els.stagePoints.appendChild(hotspot);

            /* Matching entry in the list under the scene */
            var item = make('li');
            var button = make('button', 'point');
            button.type = 'button';
            button.setAttribute('data-point', point.id);
            button.setAttribute('aria-haspopup', 'dialog');

            var no = make('span', 'point__no', String(number));
            no.setAttribute('aria-hidden', 'true');

            var text = make('span', 'point__text');
            text.appendChild(make('span', 'point__name', point.name));
            text.appendChild(make('span', 'point__state', ''));

            button.appendChild(no);
            button.appendChild(text);
            item.appendChild(button);
            els.pointsList.appendChild(item);
        });

        /* One handler each for the scene and the list */
        [els.stagePoints, els.pointsList].forEach(function (container) {
            container.addEventListener('click', function (event) {
                var trigger = event.target.closest('[data-point]');
                if (trigger && container.contains(trigger)) {
                    openPoint(trigger.getAttribute('data-point'), trigger);
                }
            });
        });
    }

    /* ----------------------------------------------------------------------
       Rendering (runs on load and whenever shared state changes)
       ---------------------------------------------------------------------- */
    function render() {
        var doneCount = 0;

        room.points.forEach(function (point, index) {
            var done = isDone(point);
            if (done) { doneCount += 1; }

            document.querySelectorAll('[data-point="' + point.id + '"]').forEach(function (node) {
                node.classList.toggle('is-done', done);
            });

            var hotspot = els.stagePoints.querySelector('[data-point="' + point.id + '"]');
            hotspot.setAttribute('aria-label',
                point.name + '. Point ' + (index + 1) + ' of ' + room.points.length + '. ' +
                stateLabel(point) + '.');
            hotspot.querySelector('.hotspot__pin').textContent = done ? '\u2713' : String(index + 1);

            var listItem = els.pointsList.querySelector('[data-point="' + point.id + '"]');
            listItem.querySelector('.point__no').textContent = done ? '\u2713' : String(index + 1);
            listItem.querySelector('.point__state').textContent = stateLabel(point);
            listItem.setAttribute('aria-label', point.name + '. ' + stateLabel(point) + '.');

            /* Fade collected evidence out of the illustration */
            if (point.evidence) {
                var art = document.querySelector('[data-art="' + point.evidence + '"]');
                if (art) { art.classList.toggle('is-collected', Investigation.has(point.evidence)); }
            }
        });

        els.statInspected.textContent = doneCount + ' / ' + room.points.length;
        els.statEvidence.textContent = Investigation.count();
        els.notice.classList.toggle('hidden', Investigation.isPersistent());

        renderEvidenceLog();

        if (activePoint) { renderModal(); }
    }

    function renderEvidenceLog() {
        var items = Investigation.list();
        var firstDraw = shownEvidence === null;

        els.evidenceLog.textContent = '';
        els.evidenceEmpty.classList.toggle('hidden', items.length > 0);

        items.forEach(function (item) {
            var card = make('li', 'evidence-card');
            if (!firstDraw && shownEvidence.indexOf(item.id) === -1) { card.classList.add('is-new'); }
            card.appendChild(make('span', 'evidence-card__number', 'Evidence #' + pad(item.no)));
            card.appendChild(make('span', 'evidence-card__title', item.name));
            card.appendChild(make('span', 'evidence-card__meta', item.location));
            els.evidenceLog.appendChild(card);
        });

        shownEvidence = items.map(function (item) { return item.id; });
    }

    /* ----------------------------------------------------------------------
       Inspection panel
       ---------------------------------------------------------------------- */
    function findPoint(id) {
        for (var i = 0; i < room.points.length; i += 1) {
            if (room.points[i].id === id) { return room.points[i]; }
        }
        return null;
    }

    function setBackgroundInert(inert) {
        document.querySelectorAll('.navbar, .scene__main').forEach(function (node) {
            if (inert) { node.setAttribute('inert', ''); } else { node.removeAttribute('inert'); }
        });
    }

    function openPoint(id, trigger) {
        var point = findPoint(id);
        if (!point) { return; }

        activePoint = point;
        returnFocus = trigger || document.activeElement;
        els.status.textContent = '';

        renderModal();

        els.modal.classList.remove('hidden');
        document.body.classList.add('is-modal-open');
        setBackgroundInert(true);
        els.panel.scrollTop = 0;
        els.panel.focus();
    }

    function closeModal() {
        if (!activePoint) { return; }

        activePoint = null;
        els.modal.classList.add('hidden');
        document.body.classList.remove('is-modal-open');
        setBackgroundInert(false);

        if (returnFocus && document.contains(returnFocus)) { returnFocus.focus(); }
        returnFocus = null;
    }

    function renderModal() {
        var point = activePoint;
        var index = room.points.indexOf(point);
        var done = isDone(point);

        els.kicker.textContent = 'Point ' + pad(index + 1);
        els.title.textContent = point.name;
        els.desc.textContent = point.description;

        els.badge.textContent = stateLabel(point);
        els.badge.classList.toggle('status--confirmed', done);
        els.badge.classList.toggle('status--new', !done);

        els.findings.classList.toggle('hidden', !done);
        els.findingsText.textContent = done ? point.findings : '';

        var item = point.evidence && Investigation.has(point.evidence)
            ? Investigation.getCatalogItem(point.evidence)
            : null;

        els.record.classList.toggle('hidden', !item);
        if (item) {
            els.recordNumber.textContent = 'Evidence #' + pad(item.no) + ' \u00B7 ' + item.category;
            els.recordTitle.textContent = item.name;
            els.recordDetail.textContent = item.detail;
        }

        els.action.disabled = done;
        els.action.textContent = done
            ? '\u2713 ' + (point.evidence ? 'Collected' : 'Examined')
            : point.action;
    }

    function performAction() {
        var point = activePoint;
        if (!point || isDone(point)) { return; }

        var result = Investigation.inspectPoint(room.id, point.id, point.evidence || null);

        /* subscribe() has already re-rendered; now say what happened */
        var message;
        if (point.evidence) {
            var name = Investigation.getCatalogItem(point.evidence).name;
            message = result.evidence && result.evidence.added
                ? name + ' added to your evidence log.'
                : name + ' was already in your evidence log.';
        } else {
            message = result.newlyInspected
                ? point.name + ' marked as investigated.'
                : point.name + ' was already investigated.';
        }

        els.status.textContent = message;
        els.dismiss.focus();   // the action button is now disabled, so move focus to a live control
    }

    function bindModal() {
        els.action.addEventListener('click', performAction);
        els.dismiss.addEventListener('click', closeModal);
        els.close.addEventListener('click', closeModal);

        /* Click on the dark backdrop (not the panel) closes */
        els.modal.addEventListener('click', function (event) {
            if (event.target === els.modal) { closeModal(); }
        });

        document.addEventListener('keydown', function (event) {
            if (!activePoint) { return; }

            if (event.key === 'Escape') {
                event.preventDefault();
                closeModal();
                return;
            }

            if (event.key === 'Tab') { trapFocus(event); }
        });
    }

    /* Keeps Tab and Shift+Tab inside the open panel */
    function trapFocus(event) {
        var focusable = Array.prototype.slice.call(
            els.panel.querySelectorAll('button:not([disabled])')
        );

        if (focusable.length === 0) {
            event.preventDefault();
            els.panel.focus();
            return;
        }

        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        var current = document.activeElement;

        if (event.shiftKey && (current === first || current === els.panel)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && current === last) {
            event.preventDefault();
            first.focus();
        }
    }

})();