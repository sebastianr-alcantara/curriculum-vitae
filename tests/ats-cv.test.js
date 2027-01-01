const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function renderCv(language) {
    const elements = new Map();
    const optionIds = ['contact', 'summary', 'experience', 'education', 'courses', 'skills', 'certifications', 'languages', 'achievements'];
    const options = optionIds.map(id => ({
        checked: true,
        getAttribute() { return 'ats-section-' + id; },
        addEventListener(type, handler) { this[type] = handler; }
    }));
    function element() {
        return {
            children: [],
            get textContent() { return this.value || ''; },
            set textContent(value) { this.value = value; this.children = []; },
            innerHTML: '',
            addEventListener(type, handler) { this[type] = handler; },
            appendChild(child) { this.children.push(child); }
        };
    }
    const document = {
        documentElement: {},
        querySelector(selector) {
            if (selector === '[aria-controls="ats-section-skills"]') return options[5];
            if (!elements.has(selector)) elements.set(selector, element());
            return elements.get(selector);
        },
        querySelectorAll(selector) {
            if (selector === '.ats-options input') return options;
            return (elements.get('#ats-experience') || element()).children
                .flatMap(entry => entry.children.filter(child => child.className === 'ats-role-skills'));
        },
        getElementById(id) { return this.querySelector('#' + id); },
        createElement: element
    };
    class FixedDate extends Date {
        constructor(...args) {
            super(...(args.length ? args : ['2027-01-01T12:00:00Z']));
        }
    }
    let printed = false;
    const window = {
        print() { printed = true; }
    };
    const context = vm.createContext({ document, window, URL, URLSearchParams, Date: FixedDate, Intl });
    ['recursos/datos/sral-informacion.js', 'scripts/preferences.js', 'scripts/dates.js', 'scripts/ats.js'].forEach(file => {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
    });
    context.currentLanguage = language;
    context.initializeAts();
    return { context, elements, options, wasPrinted: () => printed };
}

test('renders a Spanish CV from all professional entries and marks future courses', () => {
    const { elements, wasPrinted } = renderCv('es');
    assert.equal(elements.get('#ats-experience').children.length, 7);
    assert.equal(elements.get('#ats-experience').children[0].children[0].textContent, 'Analista GIS');
    assert.equal(elements.get('#ats-courses').children.length, 12);
    assert.match(elements.get('#ats-courses').children[0].children[2].textContent, /prevista/);
    assert.equal(elements.get('#ats-education').children.length, 2);
    assert.ok(elements.get('#ats-skills').children.length > 0);
    assert.ok(elements.get('#ats-certifications').children.length > 0);
    assert.ok(elements.get('#ats-languages').children.length > 0);
    assert.ok(elements.get('#ats-achievements').children.length > 0);
    elements.get('#ats-print').click();
    assert.equal(wasPrinted(), true);
});

test('section choices hide the selected content and survive rerendering', () => {
    const { context, elements, options } = renderCv('es');
    assert.ok(options.every(option => option.checked));
    options[0].checked = false;
    options[0].change();
    options[5].checked = false;
    options[5].change();
    assert.equal(elements.get('#ats-section-contact').hidden, true);
    assert.equal(elements.get('#ats-section-skills').hidden, true);
    assert.equal(elements.get('#ats-section-experience').hidden, false);
    assert.equal(elements.get('#ats-experience').children[0].children[4].hidden, true);
    context.currentLanguage = 'en-GB';
    context.renderAtsCv();
    assert.equal(elements.get('#ats-section-skills').hidden, true);
    assert.equal(elements.get('#ats-experience').children[0].children[4].hidden, true);
    options[5].checked = true;
    options[5].change();
    assert.equal(elements.get('#ats-section-skills').hidden, false);
    assert.equal(elements.get('#ats-experience').children[0].children[4].hidden, false);
});

test('rerenders the CV in English without duplicating entries', () => {
    const { context, elements } = renderCv('es');
    context.currentLanguage = 'en-GB';
    context.renderAtsCv();
    assert.equal(elements.get('#ats-experience').children.length, 7);
    assert.equal(elements.get('#ats-courses').children.length, 12);
    assert.equal(elements.get('#ats-experience').children[0].children[0].textContent, 'GIS Analyst');
    assert.match(elements.get('#ats-courses').children[0].children[2].textContent, /expected/);
    assert.doesNotMatch(elements.get('#ats-courses').children[1].children[2].textContent, /expected/);
    assert.equal(elements.get('#ats-education').children.length, 2);
});

test('journey renders existing education without a postgraduate record', () => {
    const context = vm.createContext({ document: { addEventListener() {} }, Date, Intl });
    ['recursos/datos/sral-informacion.js', 'scripts/preferences.js', 'scripts/dates.js',
        'scripts/dashboard.js', 'scripts/timeline.js', 'index.js'].forEach(file => {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
    });
    const entries = context.buildJourneyEntries();
    assert.ok(entries.some(entry => entry.title === 'Ingeniería Geográfica'));
    assert.ok(entries.some(entry => entry.title === 'Movilidad académica'));
    assert.ok(!entries.some(entry => entry.planned));
});

test('footer navigation activates and deactivates the ATS section', () => {
    function item(id) {
        return {
            id,
            attributes: {},
            setAttribute(name, value) { this.attributes[name] = value; }
        };
    }
    const buttons = ['summary', 'journey', 'ats'].map(name => item('btn-' + name));
    const sections = ['summary', 'journey', 'ats'].map(name => item('sec-' + name));
    const classes = new Set();
    const document = {
        body: { classList: { toggle(name, active) { active ? classes.add(name) : classes.delete(name); } } },
        querySelectorAll(selector) { return selector === '.footer button' ? buttons : sections; },
        addEventListener() {}
    };
    const context = vm.createContext({ document, summaryMap: null });
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'index.js'), 'utf8'), context);
    context.changeSectionView('btn-ats', 'sec-ats');
    assert.equal(buttons[2].attributes['aria-pressed'], 'true');
    assert.equal(sections[2].attributes['aria-hidden'], 'false');
    assert.equal(sections[0].attributes['aria-hidden'], 'true');
    assert.equal(classes.has('ats-active'), true);
    context.changeSectionView('btn-journey', 'sec-journey');
    assert.equal(sections[2].attributes['aria-hidden'], 'true');
    assert.equal(buttons[1].attributes['aria-pressed'], 'true');
    assert.equal(classes.has('ats-active'), false);
});
