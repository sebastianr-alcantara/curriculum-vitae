const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createContext() {
    const nodes = Object.fromEntries([
        '#course-search', '#course-result-count', '#course-result-hours',
        '#course-chart', '#course-results', '#course-type', '#course-subject',
        '#course-year-timeline', '#experience-results'
    ].map(selector => [selector, {
        value: '', textContent: '', innerHTML: '', listeners: {},
        addEventListener(type, listener) { this.listeners[type] = listener; }
    }]));
    const context = vm.createContext({
        document: {
            querySelector: selector => nodes[selector],
            addEventListener: () => {}
        }
    });
    [path.join('recursos', 'datos', 'sral-informacion.js'), path.join('scripts', 'preferences.js'),
        path.join('scripts', 'dates.js'), path.join('scripts', 'dashboard.js'), 'index.js'].forEach(file => {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
    });
    context.cvInformation.education[0].higher_education = [{
        courses: context.createSpanishCv([
            {
                id: 1, course_type: 'course', name: { spanish: 'Primer curso', english: 'First course' },
                subject: { spanish: ['GIS', 'Agua'], english: ['GIS', 'Water'] }, institution: 'Institute',
                date: '2022-01-15', date_label: { spanish: 'Finalización', english: 'Completion' },
                hours: 40, hour_type: { spanish: 'lectivas', english: 'instructional' },
                duration: null, description: null
            },
            {
                id: 2, course_type: 'diploma', name: { spanish: 'Segundo curso', english: 'Second course' },
                subject: { spanish: ['GIS'], english: ['GIS'] }, institution: 'Institute',
                date: '2022-01-15', date_label: { spanish: 'Finalización', english: 'Completion' },
                hours: 60, hour_type: { spanish: 'lectivas', english: 'instructional' },
                duration: null, description: null
            },
            {
                id: 3, course_type: 'course', name: { spanish: 'Sin horas', english: 'No hours' },
                subject: { spanish: ['GIS'], english: ['GIS'] }, institution: 'Institute',
                date: '2023-02', date_label: { spanish: 'Finalización', english: 'Completion' },
                hours: null, hour_type: null, duration: null, description: null
            }
        ])
    }];
    return { context, nodes };
}

test('all course and diploma subjects are matching bilingual arrays', () => {
    const { context } = createContext();
    const studies = context.information.education.flatMap(education => education.higher_education);
    const courses = studies.flatMap(study => study.courses);
    assert.ok(courses.length > 0);
    courses.forEach(course => {
        assert.ok(Array.isArray(course.subject.spanish), course.name.spanish);
        assert.ok(Array.isArray(course.subject.english), course.name.spanish);
        assert.ok(course.subject.spanish.length > 0, course.name.spanish);
        assert.equal(course.subject.spanish.length, course.subject.english.length, course.name.spanish);
    });
});

test('bars aggregate courses once per subject and exclude unknown hours', () => {
    const { context, nodes } = createContext();
    context.renderCourseDashboard();
    assert.match(nodes['#course-chart'].innerHTML, /GIS<\/span>[\s\S]*?width: 100%[\s\S]*?100 horas/);
    assert.match(nodes['#course-chart'].innerHTML, /Agua<\/span>[\s\S]*?width: 40%[\s\S]*?40 horas/);
    assert.equal((nodes['#course-chart'].innerHTML.match(/class="course-bar"/g) || []).length, 2);
    assert.equal(nodes['#course-result-hours'].textContent, '100 horas registradas · 1 sin horas indicadas');
    assert.match(nodes['#course-results'].innerHTML, /Sin horas/);
});

test('subject, type and search filters update the chart and handle missing hours', () => {
    const { context, nodes } = createContext();
    context.selectedCourseSubject = 'GIS';
    context.selectedCourseType = 'diploma';
    context.renderCourseDashboard();
    assert.match(nodes['#course-chart'].innerHTML, /GIS<\/span>[\s\S]*?60 horas/);
    assert.doesNotMatch(nodes['#course-chart'].innerHTML, /Agua/);
    assert.equal(nodes['#course-result-hours'].textContent, '60 horas registradas');

    context.selectedCourseType = '';
    nodes['#course-search'].value = 'No hours';
    context.renderCourseDashboard();
    assert.equal(nodes['#course-result-hours'].textContent, 'Horas no indicadas · 1 sin horas indicadas');
    assert.match(nodes['#course-chart'].innerHTML, /No hay horas registradas/);
});

test('each bilingual field uses its own English value', () => {
    const { context } = createContext();
    const fields = context.createSpanishCv([
        { name: { spanish: 'Igual', english: 'First translation' } },
        { name: { spanish: 'Igual', english: 'Second translation' } }
    ]);
    context.currentLanguage = 'en-GB';
    assert.equal(context.getCvField(fields[0], 'name'), 'First translation');
    assert.equal(context.getCvField(fields[1], 'name'), 'Second translation');
    assert.match(context.getProfessionalSummary(), /Qualified Geographic Engineer/);
});

test('English UI labels and durations do not depend on a translation dictionary', () => {
    const { context, nodes } = createContext();
    context.currentLanguage = 'en-GB';
    context.renderCourseDashboard();
    assert.equal(nodes['#course-result-count'].textContent, '3 courses and diplomas');
    assert.equal(nodes['#course-result-hours'].textContent, '100 recorded hours · 1 without stated hours');
    assert.match(nodes['#course-chart'].innerHTML, /Water<\/span>[\s\S]*?40 hours/);
    assert.match(context.formatExperienceDuration(365), /year/);
});

test('year timeline combines with other filters and resets to all years', () => {
    const { context, nodes } = createContext();
    const timeline = nodes['#course-year-timeline'];
    const buttons = ['', '2022', '2023'].map(year => ({
        attributes: { 'data-course-year': year },
        getAttribute(name) { return this.attributes[name]; },
        setAttribute(name, value) { this.attributes[name] = value; }
    }));
    timeline.querySelectorAll = () => buttons;
    context.initializeCourseDashboard();
    assert.match(timeline.innerHTML, /data-course-year="" aria-pressed="true">Todos/);
    assert.match(timeline.innerHTML, /data-course-year="2022"/);
    assert.match(timeline.innerHTML, /data-course-year="2023"/);

    const clickYear = year => timeline.listeners.click({
        target: { closest: () => buttons.find(button => button.getAttribute('data-course-year') === year) }
    });
    clickYear('2022');
    assert.equal(buttons[1].getAttribute('aria-pressed'), 'true');
    assert.equal(buttons[0].getAttribute('aria-pressed'), 'false');
    assert.equal(nodes['#course-result-count'].textContent, '2 cursos y diplomados · 2022');
    assert.equal(nodes['#course-result-hours'].textContent, '100 horas registradas');
    assert.doesNotMatch(nodes['#course-results'].innerHTML, /Sin horas/);

    context.selectedCourseType = 'diploma';
    context.selectedCourseSubject = 'GIS';
    nodes['#course-search'].value = 'Second';
    context.renderCourseDashboard();
    assert.equal(nodes['#course-result-count'].textContent, '1 diplomado · 2022 · GIS');
    assert.equal(nodes['#course-result-hours'].textContent, '60 horas registradas');
    assert.match(nodes['#course-chart'].innerHTML, /60 horas/);
    assert.match(nodes['#course-results'].innerHTML, /Segundo curso/);

    clickYear('2023');
    assert.equal(nodes['#course-result-count'].textContent, '1 diplomado · 2022–2023 · GIS');
    clickYear('2023');
    assert.match(nodes['#course-results'].innerHTML, /No hay cursos ni diplomados/);
    assert.match(nodes['#course-chart'].innerHTML, /No hay horas registradas/);
    assert.equal(nodes['#course-result-hours'].textContent, '0 horas registradas');
    clickYear('');
    assert.equal(nodes['#course-result-count'].textContent, '1 diplomado · GIS');
    assert.equal(buttons[0].getAttribute('aria-pressed'), 'true');
});

test('month-only course dates filter by year and selection survives language changes', () => {
    const { context, nodes } = createContext();
    context.selectedCourseStartYear = '2023';
    context.renderCourseDashboard();
    assert.match(nodes['#course-results'].innerHTML, /Sin horas/);
    assert.equal(nodes['#course-result-hours'].textContent, 'Horas no indicadas · 1 sin horas indicadas');

    context.currentLanguage = 'en-GB';
    context.renderCourseYears();
    context.renderCourseDashboard();
    assert.match(nodes['#course-year-timeline'].innerHTML, /data-course-year="" aria-pressed="false">All years/);
    assert.match(nodes['#course-year-timeline'].innerHTML, /data-course-year="2023" aria-pressed="true"/);
    assert.equal(nodes['#course-result-count'].textContent, '1 course or diploma · 2023');
    assert.equal(nodes['#course-result-hours'].textContent, 'Hours not specified · 1 without stated hours');
    assert.match(nodes['#course-results'].innerHTML, /No hours/);
});

test('year ranges include both endpoints and intermediate years in either selection order', () => {
    const { context, nodes } = createContext();
    const courses = context.cvInformation.education[0].higher_education[0].courses;
    [2024, 2025].forEach(year => courses.push(context.createSpanishCv({
        course_type: 'course', name: { spanish: `Curso ${year}`, english: `Course ${year}` },
        subject: { spanish: ['GIS'], english: ['GIS'] }, institution: 'Institute',
        date: `${year}-06`, date_label: { spanish: 'Finalización', english: 'Completion' },
        hours: 20, hour_type: { spanish: 'lectivas', english: 'instructional' },
        duration: null, description: null
    })));
    const timeline = nodes['#course-year-timeline'];
    const buttons = ['', '2022', '2023', '2024', '2025'].map(year => ({
        attributes: { 'data-course-year': year },
        getAttribute(name) { return this.attributes[name]; },
        setAttribute(name, value) { this.attributes[name] = value; }
    }));
    timeline.querySelectorAll = () => buttons;
    context.initializeCourseDashboard();
    const clickYear = year => timeline.listeners.click({
        target: { closest: () => buttons.find(button => button.getAttribute('data-course-year') === year) }
    });

    clickYear('2024');
    assert.equal(nodes['#course-result-count'].textContent, '1 curso o diplomado · 2024');
    clickYear('2022');
    assert.equal(nodes['#course-result-count'].textContent, '4 cursos y diplomados · 2022–2024');
    assert.equal(nodes['#course-result-hours'].textContent, '120 horas registradas · 1 sin horas indicadas');
    assert.match(nodes['#course-results'].innerHTML, /Sin horas/);
    assert.match(nodes['#course-results'].innerHTML, /Curso 2024/);
    assert.doesNotMatch(nodes['#course-results'].innerHTML, /Curso 2025/);
    assert.match(nodes['#course-chart'].innerHTML, /120 horas/);
    assert.deepEqual(buttons.map(button => button.getAttribute('aria-pressed')), ['false', 'true', 'true', 'true', 'false']);

    context.currentLanguage = 'en-GB';
    context.renderCourseYears();
    context.renderCourseDashboard();
    assert.match(timeline.innerHTML, /data-course-year="2023" aria-pressed="true"/);
    assert.equal(nodes['#course-result-count'].textContent, '4 courses and diplomas · 2022–2024');

    clickYear('2025');
    assert.equal(nodes['#course-result-count'].textContent, '1 course or diploma · 2025');
    clickYear('2025');
    assert.equal(nodes['#course-result-count'].textContent, '1 course or diploma · 2025');
    clickYear('2022');
    assert.equal(nodes['#course-result-count'].textContent, '2 courses and diplomas · 2022');
    clickYear('2024');
    assert.equal(nodes['#course-result-count'].textContent, '4 courses and diplomas · 2022–2024');
    clickYear('');
    assert.equal(nodes['#course-result-count'].textContent, '5 courses and diplomas');
    assert.deepEqual(buttons.map(button => button.getAttribute('aria-pressed')), ['true', 'false', 'false', 'false', 'false']);
});

test('year timeline rejects invalid course dates', () => {
    const { context } = createContext();
    assert.throws(() => context.getCourseYear({ date: '2022-02-30', name: 'Invalid' }), /Invalid course date/);
    assert.throws(() => context.getCourseYear({ date: null, name: 'Missing' }), /Invalid course date/);
});
