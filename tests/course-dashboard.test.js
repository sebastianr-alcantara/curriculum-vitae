const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createContext({ currentYear, useDefaultYears = false } = {}) {
    const nodes = Object.fromEntries([
        '#course-search', '#course-result-count', '#course-result-hours',
        '#course-chart', '#course-results', '#course-type', '#clear-course-subjects',
        '#course-year-timeline', '#experience-results'
    ].map(selector => [selector, {
        value: '', textContent: '', innerHTML: '', listeners: {},
        addEventListener(type, listener) { this.listeners[type] = listener; },
        querySelectorAll() { return []; }, querySelector() { return null; }, focus() {}
    }]));
    const globals = {
        document: {
            querySelector: selector => nodes[selector],
            addEventListener: () => {}
        }
    };
    if (currentYear !== undefined) {
        globals.Date = class extends Date {
            constructor(...args) {
                super(...(args.length ? args : [currentYear, 6, 1]));
            }
        };
    }
    const context = vm.createContext(globals);
    [path.join('recursos', 'datos', 'sral-informacion.js'), path.join('scripts', 'preferences.js'),
        path.join('scripts', 'dates.js'), path.join('scripts', 'dashboard.js'), 'index.js'].forEach(file => {
        vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
    });
    if (!useDefaultYears) {
        context.selectedCourseStartYear = '';
        context.selectedCourseEndYear = '';
    }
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

test('CAEG PostGIS course matches the issued certificate', () => {
    const { context } = createContext();
    const studies = context.information.education.flatMap(education => education.higher_education);
    const courses = studies.flatMap(study => study.courses);
    const course = courses.find(candidate => candidate.id === 12);

    assert.equal(course.name.spanish, "Experto en Administración de Geodatabases y Análisis Espacial con PostGIS");
    assert.equal(course.institution, "CAEG");
    assert.equal(course.start, "2026-09-01");
    assert.equal(course.end, "2026-09-30");
    assert.equal(course.date, "2026-10-01");
    assert.equal(course.hours, 100);
});

test('bars aggregate courses once per subject and exclude unknown hours', () => {
    const { context, nodes } = createContext();
    context.renderCourseDashboard();
    assert.match(nodes['#course-chart'].innerHTML, /GIS<\/button>[\s\S]*?width: 100%[\s\S]*?100 horas/);
    assert.match(nodes['#course-chart'].innerHTML, /Agua<\/button>[\s\S]*?width: 40%[\s\S]*?40 horas/);
    assert.equal((nodes['#course-chart'].innerHTML.match(/class="course-bar"/g) || []).length, 2);
    assert.equal(nodes['#course-result-hours'].textContent, '100 horas registradas · 1 sin horas indicadas');
    assert.match(nodes['#course-results'].innerHTML, /Sin horas/);
});

test('languages appear last while bar widths use the highest subject total', () => {
    const { context, nodes } = createContext();
    const courses = context.createSpanishCv([
        { subject: { spanish: ['Idiomas'], english: ['Languages'] }, hours: 200 },
        { subject: { spanish: ['GIS'], english: ['GIS'] }, hours: 100 },
        { subject: { spanish: ['Agua'], english: ['Water'] }, hours: 40 },
        { subject: { spanish: ['Sin horas'], english: ['No hours'] }, hours: null }
    ]);
    context.selectedCourseSubjects.add('Idiomas');
    context.renderCourseChart(courses);
    const plot = nodes['#course-chart'].innerHTML;
    assert.deepEqual(Array.from(plot.matchAll(/data-course-subject="([^"]+)"/g), match => match[1]),
        ['GIS', 'Agua', 'Sin horas', 'Idiomas']);
    assert.match(plot, /GIS<\/button>[\s\S]*?width: 50%[\s\S]*?100 horas/);
    assert.match(plot, /Agua<\/button>[\s\S]*?width: 20%[\s\S]*?40 horas/);
    assert.match(plot, /Idiomas<\/button>[\s\S]*?width: 100%[\s\S]*?200 horas/);
    assert.match(plot, /data-course-subject="Idiomas" aria-pressed="true"/);

    context.currentLanguage = 'en-GB';
    context.renderCourseChart(courses);
    assert.match(nodes['#course-chart'].innerHTML, /data-course-subject="Idiomas" aria-pressed="true">Languages<\/button>/);
    assert.match(nodes['#course-chart'].innerHTML, /Languages<\/button>[\s\S]*?width: 100%/);
});

test('default range uses the current year and all-years restores past and future courses', () => {
    for (const year of [2024, 2026]) {
        const { context, nodes } = createContext({ currentYear: year, useDefaultYears: true });
        const timeline = nodes['#course-year-timeline'];
        context.renderCourseYears();
        assert.match(timeline.innerHTML, new RegExp(`data-course-year="${year}" aria-pressed="true"`));
        const courses = context.cvInformation.education[0].higher_education[0].courses;
        [2021, year, year + 1].forEach(courseYear => courses.push(context.createSpanishCv({
            course_type: 'course', name: { spanish: `Curso ${courseYear}`, english: `Course ${courseYear}` },
            subject: { spanish: ['GIS'], english: ['GIS'] }, institution: 'Institute',
            date: `${courseYear}-06`, date_label: { spanish: 'Finalización', english: 'Completion' },
            hours: 20, hour_type: { spanish: 'lectivas', english: 'instructional' },
            duration: null, description: null
        })));
        const allButton = {
            getAttribute() { return ''; },
            setAttribute() {}
        };
        timeline.querySelectorAll = () => [allButton];
        context.initializeCourseDashboard();
        assert.equal(nodes['#course-result-count'].textContent, `4 cursos y diplomados · 2022–${year}`);
        assert.equal(nodes['#course-result-hours'].textContent, '120 horas registradas · 1 sin horas indicadas');
        assert.match(nodes['#course-results'].innerHTML, new RegExp(`Curso ${year}`));
        assert.doesNotMatch(nodes['#course-results'].innerHTML, /Curso 2021/);
        assert.doesNotMatch(nodes['#course-results'].innerHTML, new RegExp(`Curso ${year + 1}`));
        assert.match(timeline.innerHTML, /data-course-year="" aria-pressed="false">Todos/);
        assert.match(timeline.innerHTML, /data-course-year="2022" aria-pressed="true"/);

        context.currentLanguage = 'en-GB';
        context.renderCourseYears();
        context.renderCourseDashboard();
        assert.equal(nodes['#course-result-count'].textContent, `4 courses and diplomas · 2022–${year}`);
        assert.match(timeline.innerHTML, new RegExp(`data-course-year="${year}" aria-pressed="true"`));
        timeline.listeners.click({ target: { closest: () => allButton } });
        assert.equal(nodes['#course-result-count'].textContent, '6 courses and diplomas');
        assert.match(nodes['#course-results'].innerHTML, /Course 2021/);
        assert.match(nodes['#course-results'].innerHTML, new RegExp(`Course ${year + 1}`));
    }
});

test('subject, type and search filters update the chart and handle missing hours', () => {
    const { context, nodes } = createContext();
    context.selectedCourseSubjects.add('GIS');
    context.selectedCourseType = 'diploma';
    context.renderCourseDashboard();
    assert.match(nodes['#course-chart'].innerHTML, /GIS<\/button>[\s\S]*?60 horas/);
    assert.doesNotMatch(nodes['#course-chart'].innerHTML, /Agua/);
    assert.equal(nodes['#course-result-hours'].textContent, '60 horas registradas');

    context.selectedCourseType = '';
    nodes['#course-search'].value = 'No hours';
    context.renderCourseDashboard();
    assert.equal(nodes['#course-result-hours'].textContent, 'Horas no indicadas · 1 sin horas indicadas');
    assert.match(nodes['#course-chart'].innerHTML, /GIS<\/button>[\s\S]*?Sin horas registradas/);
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
    assert.match(nodes['#course-chart'].innerHTML, /Water<\/button>[\s\S]*?40 hours/);
    assert.match(context.formatExperienceDuration(365), /year/);
});

test('table displays only the recorded year for full and month-only dates', () => {
    const { context, nodes } = createContext();
    context.renderCourseDashboard();
    assert.match(nodes['#course-results'].innerHTML, /<td>2022<\/td>/);
    assert.match(nodes['#course-results'].innerHTML, /<td>2023<\/td>/);
    assert.doesNotMatch(nodes['#course-results'].innerHTML, /Finalización|2022-01-15|2023-02/);
    context.currentLanguage = 'en-GB';
    context.renderCourseDashboard();
    assert.match(nodes['#course-results'].innerHTML, /<td>2022<\/td>/);
    assert.doesNotMatch(nodes['#course-results'].innerHTML, /Completion/);
});

test('chart subject buttons match any selection without double-counting and combine with other filters', () => {
    const { context, nodes } = createContext();
    const courses = context.cvInformation.education[0].higher_education[0].courses;
    ['Agua', 'Ciencia'].forEach(subject => courses.push(context.createSpanishCv({
        course_type: 'course', name: { spanish: `Curso ${subject}`, english: `${subject} course` },
        subject: { spanish: [subject], english: [subject === 'Agua' ? 'Water' : 'Science'] }, institution: 'Institute',
        date: '2024-06', date_label: { spanish: 'Finalización', english: 'Completion' },
        hours: 25, hour_type: { spanish: 'lectivas', english: 'instructional' },
        duration: null, description: null
    })));
    const chart = nodes['#course-chart'];
    const buttons = ['GIS', 'Agua'].map(subject => ({
        getAttribute() { return subject; },
        focus() { this.focused = true; }
    }));
    chart.querySelectorAll = () => buttons;
    chart.querySelector = () => buttons[0];
    context.initializeCourseDashboard();
    assert.equal(nodes['#clear-course-subjects'].disabled, true);
    const clickSubject = subject => chart.listeners.click({
        target: { closest: () => buttons.find(button => button.getAttribute() === subject) }
    });

    clickSubject('GIS');
    clickSubject('Agua');
    assert.equal(nodes['#course-result-count'].textContent, '4 cursos y diplomados');
    assert.equal(nodes['#course-result-hours'].textContent, '125 horas registradas · 1 sin horas indicadas');
    assert.match(nodes['#course-results'].innerHTML, /Primer curso/);
    assert.match(nodes['#course-results'].innerHTML, /Segundo curso/);
    assert.match(nodes['#course-results'].innerHTML, /Curso Agua/);
    assert.match(nodes['#course-results'].innerHTML, /Sin horas/);
    assert.doesNotMatch(nodes['#course-results'].innerHTML, /Curso Ciencia/);
    assert.equal((nodes['#course-results'].innerHTML.match(/Primer curso/g) || []).length, 1);
    assert.match(chart.innerHTML, /data-course-subject="GIS" aria-pressed="true"/);
    assert.match(chart.innerHTML, /data-course-subject="Agua" aria-pressed="true"/);
    assert.match(chart.innerHTML, /GIS<\/button>[\s\S]*?100 horas/);
    assert.equal(nodes['#clear-course-subjects'].disabled, false);
    assert.equal(buttons[1].focused, true);

    context.selectedCourseStartYear = '2024';
    context.renderCourseDashboard();
    assert.equal(nodes['#course-result-count'].textContent, '1 curso o diplomado · 2024');
    assert.equal(nodes['#course-result-hours'].textContent, '25 horas registradas');
    assert.match(nodes['#course-results'].innerHTML, /Curso Agua/);
    context.selectedCourseType = 'diploma';
    context.renderCourseDashboard();
    assert.equal(nodes['#course-result-count'].textContent, '0 diplomados · 2024');
    context.selectedCourseStartYear = '';
    context.selectedCourseType = '';
    nodes['#course-search'].value = 'no matching course';
    context.renderCourseDashboard();
    assert.match(nodes['#course-results'].innerHTML, /No hay cursos ni diplomados/);
    assert.match(chart.innerHTML, /data-course-subject="Agua" aria-pressed="true"[^]*?Sin horas registradas/);
    context.currentLanguage = 'en-GB';
    context.renderCourseDashboard();
    assert.match(chart.innerHTML, /aria-pressed="true">Water<\/button>/);
    assert.equal(nodes['#course-result-count'].textContent, '0 courses and diplomas');

    nodes['#course-search'].value = 'Second';
    context.renderCourseDashboard();
    assert.equal(nodes['#course-result-count'].textContent, '1 course or diploma');
    assert.match(nodes['#course-results'].innerHTML, /Second course/);
    clickSubject('GIS');
    assert.equal(nodes['#course-result-count'].textContent, '0 courses and diplomas');
    nodes['#clear-course-subjects'].listeners.click();
    assert.equal(nodes['#course-result-count'].textContent, '1 course or diploma');
    assert.equal(nodes['#clear-course-subjects'].disabled, true);
});

test('subjects without recorded hours remain selectable', () => {
    const { context, nodes } = createContext();
    context.cvInformation.education[0].higher_education[0].courses.push(context.createSpanishCv({
        course_type: 'course', name: { spanish: 'Biología', english: 'Biology' },
        subject: { spanish: ['Ciencia'], english: ['Science'] }, institution: 'Institute',
        date: '2023-02', date_label: { spanish: 'Finalización', english: 'Completion' },
        hours: null, hour_type: null, duration: null, description: null
    }));
    context.initializeCourseDashboard();
    assert.match(nodes['#course-chart'].innerHTML, /data-course-subject="Ciencia" aria-pressed="false">Ciencia<\/button>[\s\S]*?Sin horas registradas/);
    const button = { getAttribute: () => 'Ciencia', focus() {} };
    nodes['#course-chart'].querySelectorAll = () => [button];
    nodes['#course-chart'].listeners.click({ target: { closest: () => button } });
    assert.equal(nodes['#course-result-count'].textContent, '1 curso o diplomado');
    assert.equal(nodes['#course-result-hours'].textContent, 'Horas no indicadas · 1 sin horas indicadas');
    assert.match(nodes['#course-results'].innerHTML, /Biología/);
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
    context.selectedCourseSubjects.add('GIS');
    nodes['#course-search'].value = 'Second';
    context.renderCourseDashboard();
    assert.equal(nodes['#course-result-count'].textContent, '1 diplomado · 2022');
    assert.equal(nodes['#course-result-hours'].textContent, '60 horas registradas');
    assert.match(nodes['#course-chart'].innerHTML, /60 horas/);
    assert.match(nodes['#course-results'].innerHTML, /Segundo curso/);

    clickYear('2023');
    assert.equal(nodes['#course-result-count'].textContent, '1 diplomado · 2022–2023');
    clickYear('2023');
    assert.match(nodes['#course-results'].innerHTML, /No hay cursos ni diplomados/);
    assert.match(nodes['#course-chart'].innerHTML, /Sin horas registradas/);
    assert.equal(nodes['#course-result-hours'].textContent, '0 horas registradas');
    clickYear('');
    assert.equal(nodes['#course-result-count'].textContent, '1 diplomado');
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
