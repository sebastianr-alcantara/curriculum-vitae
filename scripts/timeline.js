// Context selection is retained when the timeline is rebuilt for language changes.
var journeyResizeObserver;
var journeyPhoneCentered = false;
var journeyPhoneZoom = 1;
var journeyPhoneMaxWidth = 0;
var journeyPinch = null;
var selectedJourneyContext = null;
var journeyContextTrigger = null;

// Scale the entire phone timeline around the gesture's midpoint.
function updateJourneyPhoneZoom(scale, midpoint) {
    var content = document.querySelector('.journey-content');
    if (!window.matchMedia('(max-width: 600px)').matches || !content.clientWidth || !journeyPhoneMaxWidth) {
        return;
    }
    var timeline = document.querySelector('.journey-timeline');
    var before = timeline.getBoundingClientRect();
    var oldScale = journeyPhoneZoom;
    var minimum = Math.min(1, content.clientWidth / journeyPhoneMaxWidth);
    journeyPhoneZoom = Math.max(minimum, Math.min(2, scale));
    var value = String(journeyPhoneZoom);
    if (timeline.style.getPropertyValue('--journey-phone-zoom') !== value) {
        timeline.style.setProperty('--journey-phone-zoom', value);
        if (midpoint && before.width) {
            var x = (midpoint.x - before.left) / oldScale;
            var y = (midpoint.y - before.top) / oldScale;
            var after = timeline.getBoundingClientRect();
            content.scrollLeft += after.left + x * journeyPhoneZoom - midpoint.x;
            content.scrollTop += after.top + y * journeyPhoneZoom - midpoint.y;
        }
    }
    positionJourneyContextPanel(false);
}

function renderJourneyContextPanel() {
    var panel = document.querySelector('#journey-context-detail');
    var content = panel.querySelector('.journey-context-content');
    panel.hidden = !selectedJourneyContext;
    document.querySelectorAll('.timeline-band-button').forEach(function(button) {
        button.setAttribute('aria-expanded', String(Boolean(selectedJourneyContext)
            && button.dataset.contextKey === selectedJourneyContext.key));
    });
    if (!selectedJourneyContext) {
        content.replaceChildren();
        return;
    }

    if (selectedJourneyContext.type === 'covid') {
        content.innerHTML = `
            <span class="journey-context-date">${escapeHTML(formatCourseDate('2020-03-16'))} — ${escapeHTML(formatCourseDate('2020-06-30'))}</span>
            <h3 id="journey-context-title">${escapeHTML(localize('COVID-19 en el Perú', "COVID-19 in Peru"))}</h3>
            <p>${escapeHTML(localize('Del 16 de marzo al 30 de junio de 2020, el Perú aplicó restricciones iniciales, incluido el aislamiento social obligatorio a nivel nacional. Desde julio se estableció una nueva convivencia social, con restricciones que continuaron para algunos departamentos y grupos. La pandemia y el estado de emergencia no terminaron en junio.', "From 16 March to 30 June 2020, Peru imposed initial restrictions, including nationwide compulsory isolation. From July, a new social framework took effect, with restrictions continuing for some departments and groups. The pandemic and the state of emergency did not end in June."))}</p>
            <p class="journey-context-sources">
                <a href="https://www.gob.pe/institucion/pcm/normas-legales/460472-044-2020-pcm" target="_blank" rel="noopener noreferrer">${escapeHTML(localize('Decreto inicial', "Initial decree"))}</a>
                <a href="https://www.gob.pe/institucion/pcm/normas-legales/738529-116-2020-pcm" target="_blank" rel="noopener noreferrer">${escapeHTML(localize('Medidas desde julio', "Measures from July"))}</a>
            </p>
        `;
        return;
    }

    var period = selectedJourneyContext.period;
    var periodLabel = formatCourseDate(period.start)
        + (period.start === period.end ? '' : ' — ' + formatCourseDate(period.end));
    content.innerHTML = `
        <span class="journey-context-date">${escapeHTML(periodLabel)}</span>
        <h3 id="journey-context-title">${escapeHTML(localize('Lluvias intensas · FEN', "Intense rainfall · El Niño"))}</h3>
        <p>${escapeHTML(getCvField(period, 'description'))}</p>
        <p>${escapeHTML(localize('Ejemplos de lluvias observadas durante El Niño costero; no representan una lista completa ni lluvia continua. La altura mínima de las bandas facilita su visualización; consulta las fechas indicadas.', "Examples of observed rainfall during coastal El Niño; these are not a complete list and do not imply continuous rainfall. Bands have a minimum visual height; refer to the dates shown."))}</p>
        <p><a href="${escapeHTML(period.source)}" target="_blank" rel="noopener noreferrer">${escapeHTML(localize('Fuente oficial', "Official source"))}</a></p>
    `;
}

// Keep the popover anchored to its band without covering the sticky legend.
function positionJourneyContextPanel(scrollIntoView) {
    var panel = document.querySelector('#journey-context-detail');
    if (panel.hidden || !selectedJourneyContext) {
        return;
    }
    var trigger = Array.from(document.querySelectorAll('.timeline-band-button')).find(function(button) {
        return button.dataset.contextKey === selectedJourneyContext.key;
    });
    if (!trigger) {
        return;
    }
    journeyContextTrigger = trigger;
    var timeline = document.querySelector('.journey-timeline');
    var content = document.querySelector('.journey-content');
    if (window.matchMedia('(max-width: 600px)').matches) {
        panel.style.left = (content.scrollLeft + 8) + 'px';
        panel.style.width = Math.max(0, content.clientWidth - 16) + 'px';
    } else {
        panel.style.left = '';
        panel.style.width = '';
    }
    var contentRect = content.getBoundingClientRect();
    var visibleTop = Math.max(contentRect.top, document.querySelector('.journey-legend').getBoundingClientRect().bottom) + 8;
    var visibleBottom = contentRect.bottom - 8;
    panel.style.maxHeight = 'min(23rem, 65vh, ' + Math.max(0, visibleBottom - visibleTop) + 'px)';
    var triggerRect = trigger.getBoundingClientRect();
    var timelineRect = timeline.getBoundingClientRect();
    var timelineTop = timelineRect.top - contentRect.top + content.scrollTop;
    var anchor = triggerRect.top - contentRect.top + content.scrollTop + triggerRect.height / 2;
    panel.style.top = Math.max(timelineTop, Math.min(anchor - 20, timelineTop + timelineRect.height - panel.offsetHeight)) + 'px';
    if (scrollIntoView) {
        var panelRect = panel.getBoundingClientRect();
        if (panelRect.top < visibleTop || panelRect.height > visibleBottom - visibleTop) {
            content.scrollTop += panelRect.top - visibleTop;
        } else if (panelRect.bottom > visibleBottom) {
            content.scrollTop += panelRect.bottom - visibleBottom;
        }
    }
}

function selectJourneyContext(context, trigger) {
    selectedJourneyContext = selectedJourneyContext && selectedJourneyContext.key === context.key ? null : context;
    journeyContextTrigger = trigger;
    renderJourneyContextPanel();
    if (selectedJourneyContext) {
        positionJourneyContextPanel(true);
        document.querySelector('#journey-context-detail').focus({ preventScroll: true });
    }
}

function initializeJourneyContexts() {
    var content = document.querySelector('.journey-content');
    content.addEventListener('scroll', function() {
        positionJourneyContextPanel(false);
    });
    content.addEventListener('touchstart', function(event) {
        if (!window.matchMedia('(max-width: 600px)').matches || event.touches.length !== 2
            || !event.target.closest('.journey-timeline')) {
            return;
        }
        var first = event.touches[0];
        var second = event.touches[1];
        var distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
        if (distance > 0) {
            journeyPinch = { distance: distance, scale: journeyPhoneZoom };
            event.preventDefault();
        }
    }, { passive: false });
    content.addEventListener('touchmove', function(event) {
        if (!journeyPinch) {
            return;
        }
        event.preventDefault();
        if (event.touches.length !== 2) {
            return;
        }
        var first = event.touches[0];
        var second = event.touches[1];
        var distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
        updateJourneyPhoneZoom(journeyPinch.scale * distance / journeyPinch.distance, {
            x: (first.clientX + second.clientX) / 2,
            y: (first.clientY + second.clientY) / 2
        });
    }, { passive: false });
    function endJourneyPinch(event) {
        if (!event.touches.length) {
            journeyPinch = null;
        }
    }
    content.addEventListener('touchend', endJourneyPinch);
    content.addEventListener('touchcancel', function() {
        journeyPinch = null;
    });
    content.addEventListener('keydown', function(event) {
        if (event.target !== content || !window.matchMedia('(max-width: 600px)').matches
            || !['+', '=', '-'].includes(event.key)) {
            return;
        }
        event.preventDefault();
        var rect = content.getBoundingClientRect();
        updateJourneyPhoneZoom(journeyPhoneZoom * (event.key === '-' ? 1 / 1.25 : 1.25), {
            x: rect.left + content.clientWidth / 2,
            y: rect.top + content.clientHeight / 2
        });
    });
    document.querySelectorAll('#show-covid-context, #show-el-nino-context').forEach(function(control) {
        control.addEventListener('click', function() {
            control.setAttribute('aria-pressed', String(control.getAttribute('aria-pressed') !== 'true'));
            if (selectedJourneyContext && control.getAttribute('aria-pressed') === 'false'
                && ((control.id === 'show-covid-context' && selectedJourneyContext.type === 'covid')
                    || (control.id === 'show-el-nino-context' && selectedJourneyContext.type === 'el-nino'))) {
                selectedJourneyContext = null;
            }
            renderJourneyTimeline();
        });
    });
    document.querySelector('.journey-context-close').addEventListener('click', function() {
        var key = selectedJourneyContext && selectedJourneyContext.key;
        selectedJourneyContext = null;
        renderJourneyContextPanel();
        if (journeyContextTrigger && !journeyContextTrigger.isConnected) {
            journeyContextTrigger = Array.from(document.querySelectorAll('.timeline-band-button')).find(function(button) {
                return button.dataset.contextKey === key;
            });
        }
        if (journeyContextTrigger && journeyContextTrigger.isConnected) {
            journeyContextTrigger.focus();
        }
    });
    document.querySelector('#journey-context-detail').addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            document.querySelector('.journey-context-close').click();
        }
    });
}

// Normalize education, achievements, courses, and experience for one timeline.
function buildJourneyEntries() {
    var entries = [];
    var educationData = cvInformation.education[0];

    educationData.school_education.forEach(function(study) {
        entries.push({
            type: 'education',
            start: study.start,
            end: study.end,
            title: getCvField(study, 'level'),
            level: getCvField(study, 'level'),
            organization: study.institution,
            description: localize('Formación escolar finalizada.', 'Completed school education.'),
            tags: [getCvField(study, 'state')]
        });
    });

    educationData.higher_education.forEach(function(studies) {
        var undergraduate = studies.undergraduated;
        var postgraduate = studies.postgraduated;

        entries.push({
            type: 'education',
            start: undergraduate.start,
            end: undergraduate.end,
            title: getCvField(undergraduate, 'career'),
            career: getCvField(undergraduate, 'career'),
            level: getCvField(undergraduate, 'level'),
            organization: undergraduate.university,
            description: currentLanguage === 'es' ? 'Formación universitaria en ' + undergraduate.career + '.'
                : 'University education in ' + getCvField(undergraduate, 'career') + '.',
            tags: [getCvField(undergraduate, 'state')].filter(Boolean)
        });

        if (undergraduate.admission) {
            entries.push({
                type: 'education',
                milestone: true,
                academic: true,
                start: undergraduate.admission,
                dateLabel: formatJourneyExperienceDate(undergraduate.admission),
                title: localize('Ingreso a la universidad', 'University admission'),
                organization: undergraduate.university,
                description: currentLanguage === 'es' ? 'Ingreso a ' + undergraduate.career + ' tras aprobar el examen de admisión.'
                    : 'Admitted to ' + getCvField(undergraduate, 'career') + ' after passing the entrance examination.',
                tags: []
            });
        }

        if (undergraduate.bachelor) {
            entries.push({
                type: 'education',
                milestone: true,
                academic: true,
                start: undergraduate.bachelor,
                title: localize('Grado de bachiller', "Bachelor's degree"),
                organization: undergraduate.university,
                description: currentLanguage === 'es' ? 'Grado de bachiller en ' + undergraduate.career + '.'
                    : "Bachelor's degree in " + getCvField(undergraduate, 'career') + '.',
                tags: []
            });
        }

        if (undergraduate.title) {
            entries.push({
                type: 'education',
                milestone: true,
                academic: true,
                start: undergraduate.title,
                title: localize('Título profesional', 'Professional qualification'),
                organization: undergraduate.university,
                description: currentLanguage === 'es'
                    ? 'Título profesional de ' + undergraduate.career + '.' + (undergraduate.thesys ? ' Tesis: ' + undergraduate.thesys + '.' : '')
                    : 'Professional qualification in ' + getCvField(undergraduate, 'career') + '.'
                        + (undergraduate.thesys ? ' Thesis: ' + getCvField(undergraduate, 'thesys') + '.' : ''),
                tags: [getCvField(undergraduate, 'career')]
            });
        }

        if (postgraduate) {
            entries.push({
                type: 'education',
                start: postgraduate.start,
                title: getCvField(postgraduate, 'level') + ' · ' + getCvField(postgraduate, 'specialization'),
                career: getCvField(postgraduate, 'specialization'),
                level: getCvField(postgraduate, 'level'),
                organization: postgraduate.university,
                description: getCvField(postgraduate, 'state'),
                planned: !postgraduate.start,
                tags: [localize('Próximo paso', 'Next step')]
            });
        }
        undergraduate.academic_mobility.forEach(function(mobility) {
            entries.push({
                type: 'education',
                milestone: true,
                academic: true,
                start: mobility.start,
                end: mobility.end,
                title: localize('Movilidad académica', 'Academic exchange'),
                career: localize('Movilidad académica', 'Academic exchange'),
                organization: mobility.institution,
                description: localize('Asignaturas aprobadas durante la movilidad académica.', 'Subjects passed during the academic exchange.'),
                tags: getCvField(mobility, 'subjects')
            });
        });
    });

    getCourses().forEach(function(course) {
        entries.push({
            type: 'education',
            course: true,
            diploma: course.course_type === 'diploma',
            start: course.date.length === 7 ? course.date + '-01' : course.date,
            title: getCvField(course, 'name'),
            organization: course.institution,
            dateLabel: formatCourseDateLabel(course),
            description: getCvField(course, 'description') || '',
            tags: getList(getCvField(course, 'subject')).concat(formatCourseDuration(course)).filter(Boolean)
        });
    });

    cvInformation.certifications.forEach(function(certification) {
        entries.push({
            type: 'education',
            milestone: true,
            start: certification.date,
            dateLabel: formatJourneyExperienceDate(certification.date),
            title: getCvField(certification, 'name'),
            organization: certification.institution,
            description: getCvField(certification, 'type'),
            tags: []
        });
    });

    cvInformation.achievements.forEach(function(achievement) {
        entries.push({
            type: 'education',
            milestone: true,
            start: achievement.date,
            dateLabel: formatJourneyExperienceDate(achievement.date),
            title: getCvField(achievement, 'title'),
            organization: achievement.institution,
            description: getCvField(achievement, 'category'),
            tags: []
        });
    });

    cvInformation.experience.forEach(function(experience) {
        entries.push({
            type: 'experience',
            start: experience.start,
            end: experience.end,
            title: getCvField(experience, 'job'),
            organization: experience.company,
            institutionType: experience.institution_type,
            sector: experience.sect,
            description: getCvField(experience, 'summary'),
            tags: [getCvField(experience, 'sect'), experience.department].filter(Boolean)
                .concat(getList(getCvField(experience, 'skills')).slice(0, 4)),
            extraSkillCount: Math.max(getList(experience.skills).length - 4, 0)
        });
    });

    var currentDate = Date.now();
    return entries.sort(function(first, second) {
        var firstDate = getJourneySortDate(first, currentDate);
        var secondDate = getJourneySortDate(second, currentDate);
        return secondDate - firstDate;
    });
}

function getJourneySortDate(entry, currentDate) {
    if (entry.planned) {
        return -Infinity;
    }

    if (entry.type === 'experience') {
        var startTimestamp = entry.start ? Date.parse(entry.start + 'T00:00:00Z') : -Infinity;
        if (!Number.isFinite(startTimestamp)) {
            return -Infinity;
        }

        return entry.end ? startTimestamp : Math.max(currentDate, startTimestamp);
    }

    var date = entry.end || entry.start;
    var timestamp = date ? Date.parse(date + 'T00:00:00Z') : -Infinity;
    return Number.isFinite(timestamp) ? timestamp : -Infinity;
}

function getJourneySectorIcon(sector) {
    var icons = {
        'Áreas Naturales Protegidas': 'park',
        'Drenaje Pluvial': 'rainy',
        'Telecomunicaciones': 'cell_tower',
        'Saneamiento de Agua y Desagüe': 'water_drop',
        'Inmobiliario': 'apartment'
    };
    return icons[sector] || 'work';
}

// Compact labels according to the actual card width without changing their accessible names.
function fitJourneyText(context, element, text) {
    var width = element.clientWidth;
    if (!width) {
        return;
    }
    context.font = getComputedStyle(element).font;
    var words = text.split(/\s+/);
    var label = '';
    words.some(function(word) {
        var next = label ? label + ' ' + word : word;
        if (context.measureText(next).width > width) {
            return true;
        }
        label = next;
        return false;
    });
    var initials = words.map(function(word) {
        return /^[\p{L}\p{N}]/u.test(word) ? word.charAt(0).toLocaleUpperCase('es') : '';
    }).join('');
    if (!label) {
        label = context.measureText(initials).width <= width ? initials : '';
    }
    element.textContent = label || '…';
}

function fitJourneyCardLabels(list, entries) {
    var canvas = document.createElement('canvas');
    var context = canvas.getContext('2d');
    list.querySelectorAll('.timeline-card').forEach(function(button) {
        var item = entries[Number(button.getAttribute('data-journey-index'))];
        var primary = button.querySelector('.timeline-card-label');
        var institution = button.querySelector('.timeline-card-institution');
        var meta = button.querySelector('.timeline-card-meta');
        var dates = button.querySelector('.timeline-card-dates');
        var metaWidth = meta.clientWidth;
        if (!metaWidth) {
            return;
        }

        var primaryText = item.entry.type === 'experience' || item.entry.milestone || item.entry.course
            ? item.entry.title : item.entry.career || item.entry.level;
        context.font = getComputedStyle(meta).font;
        var date = item.entry.milestone || item.entry.course ? item.entry.start : item.entry.end;
        var labels = item.entry.type === 'experience'
            ? [item.duration.full, item.duration.compact, item.duration.shortest]
            : item.entry.career && item.entry.end
                ? [formatJourneyDateLabel(item.entry), item.entry.start.slice(0, 4) + ' — ' + item.entry.end.slice(0, 4)]
                : date ? [formatEducationDate(date), date.slice(0, 4)] : [localize('En curso', "In progress")];
        meta.textContent = institution && !button.closest('.timeline-event-compact') && item.entry.career && item.entry.end
            ? labels[0]
            : labels.find(function(text) {
                return context.measureText(text).width <= metaWidth;
            }) || '…';
        if (dates && dates.clientWidth) {
            var startDate = dates.querySelector('.timeline-card-start');
            var endDate = dates.querySelector('.timeline-card-end');
            context.font = getComputedStyle(startDate).font;
            var startLabels = [formatJourneyExperienceDate(item.entry.start), formatJourneyExperienceDate(item.entry.start, true)];
            var endLabels = item.entry.end
                ? [formatJourneyExperienceDate(item.entry.end), formatJourneyExperienceDate(item.entry.end, true)]
                : [localize('Actualidad', "Present")];
            startDate.textContent = startLabels.find(function(text) {
                return context.measureText(text).width <= dates.clientWidth;
            }) || item.entry.start.slice(0, 4);
            endDate.textContent = endLabels.find(function(text) {
                return context.measureText(text).width <= dates.clientWidth;
            }) || (item.entry.end ? item.entry.end.slice(0, 4) : localize('Hoy', "Today"));
            if (item.height < 60
                && context.measureText(startDate.textContent).width + context.measureText(endDate.textContent).width + 5 > dates.clientWidth) {
                var compactStart = startLabels[startLabels.length - 1];
                var compactEnd = endLabels[endLabels.length - 1];
                if (context.measureText(compactStart).width + context.measureText(compactEnd).width + 5 <= dates.clientWidth) {
                    startDate.textContent = compactStart;
                    endDate.textContent = compactEnd;
                }
            }
            if (context.measureText(startDate.textContent + ' — ' + endDate.textContent).width + 5 <= dates.clientWidth) {
                startDate.textContent += ' —';
            } else if (context.measureText(startDate.textContent + ' - ' + endDate.textContent).width + 5 <= dates.clientWidth) {
                startDate.textContent += ' -';
            }
        }
        if (institution && !button.closest('.timeline-event-compact')) {
            primary.textContent = primaryText;
            institution.textContent = item.entry.organization;
            if (button.scrollHeight <= button.clientHeight) {
                return;
            }
        }
        fitJourneyText(context, primary, primaryText);
        if (institution) {
            fitJourneyText(context, institution, item.entry.organization);
        }
    });
}

// Lay out dated bands and cards against a shared, descending time axis.
function renderJourneyTimeline() {
    var timeline = document.querySelector('.journey-timeline');
    var axis = timeline.querySelector('.timeline-axis');
    var list = timeline.querySelector('.timeline-events');
    var detail = document.querySelector('#journey-detail');
    var today = new Date();
    var todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    var axisStart = Date.UTC(2017, 0, 1);
    var entries = buildJourneyEntries().filter(function(entry) {
        return !entry.planned;
    }).map(function(entry) {
        var start = Date.parse(entry.start + 'T00:00:00Z');
        var end = entry.end ? Date.parse(entry.end + 'T00:00:00Z')
            : entry.type === 'experience' ? Math.max(todayUTC, start) : start;
        if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
            throw new Error('Invalid date range in journey: ' + entry.title);
        }
        if (entry.milestone) {
            end = start;
        }
        if (entry.type === 'experience' && entry.institutionType !== 'public' && entry.institutionType !== 'private') {
            throw new Error('Invalid institution type in journey: ' + entry.organization);
        }

        return {
            entry: entry,
            start: Math.max(start, axisStart),
            end: Math.min(end, todayUTC),
            duration: entry.type === 'experience' ? getJourneyDuration(start, end) : null
        };
    }).filter(function(item) {
        return item.start <= item.end;
    });
    var latest = todayUTC;
    var pixelsPerMillisecond = 160 / (365.2425 * 24 * 60 * 60 * 1000);
    var axisHeight = (latest - axisStart) * pixelsPerMillisecond;
    var axisPadding = 40;
    var minimumCardHeight = 48;
    var groups = { experience: [], academic: [], academicMilestone: [], course: [], milestone: [] };
    var axisWidth = parseFloat(getComputedStyle(axis).width);
    var rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    var milestoneRadius = 1.75 * rootFontSize / 2;

    timeline.style.height = (axisHeight + axisPadding * 2) + 'px';
    axis.style.top = axisPadding + 'px';
    axis.style.height = axisHeight + 'px';
    axis.innerHTML = '<span class="timeline-axis-tooltip" hidden></span>';

    // The painted bands sit above cards; separate hit targets remain below them.
    var covidBand = timeline.querySelector('.timeline-covid-band');
    var covidStart = Math.max(Date.UTC(2020, 2, 16), axisStart);
    var covidEnd = Math.min(Date.UTC(2020, 6, 1), latest);
    covidBand.hidden = document.querySelector('#show-covid-context').getAttribute('aria-pressed') !== 'true' || covidEnd <= covidStart;
    if (!covidBand.hidden) {
        covidBand.style.top = (axisPadding + (latest - covidEnd) * pixelsPerMillisecond) + 'px';
        covidBand.style.height = ((covidEnd - covidStart) * pixelsPerMillisecond) + 'px';
    }
    var covidButton = timeline.querySelector('#timeline-covid-trigger');
    covidButton.hidden = covidBand.hidden;
    covidButton.style.top = covidBand.style.top;
    covidButton.style.height = covidBand.style.height;
    covidButton.dataset.contextKey = 'covid';
    covidButton.setAttribute('aria-label', localize('Ver detalles', "View details") + ': ' + localize('COVID-19 en el Perú', "COVID-19 in Peru"));
    covidButton.title = covidButton.getAttribute('aria-label');
    covidButton.onclick = function() {
        selectJourneyContext({ key: 'covid', type: 'covid' }, covidButton);
    };

    var elNinoContext = timeline.querySelector('#timeline-el-nino-context');
    elNinoContext.hidden = document.querySelector('#show-el-nino-context').getAttribute('aria-pressed') !== 'true';
    elNinoContext.replaceChildren();
    cvInformation.el_nino_rainfall.forEach(function(period) {
        var dates = [period.start, period.end].map(function(dateText) {
            var date = Date.parse(dateText + 'T00:00:00Z');
            if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText) || !Number.isFinite(date)
                || new Date(date).toISOString().slice(0, 10) !== dateText) {
                throw new Error('Invalid El Niño rainfall date: ' + dateText);
            }
            return date;
        });
        if (dates[1] < dates[0]) {
            throw new Error('Invalid El Niño rainfall period: ' + period.start + ' - ' + period.end);
        }
        var periodStart = dates[0];
        var periodEnd = dates[1] + 24 * 60 * 60 * 1000;
        var start = Math.max(periodStart, axisStart);
        var end = Math.min(periodEnd, latest + 24 * 60 * 60 * 1000);
        if (end <= start) {
            return;
        }
        var periodLabel = formatCourseDate(period.start)
            + (period.start === period.end ? '' : ' — ' + formatCourseDate(period.end));
        var band = document.createElement('div');
        band.className = 'timeline-el-nino-band';
        var actualHeight = (end - start) * pixelsPerMillisecond;
        var visualHeight = Math.max(actualHeight, 24);
        band.style.top = (axisPadding + (latest - end) * pixelsPerMillisecond - (visualHeight - actualHeight) / 2) + 'px';
        band.style.height = visualHeight + 'px';
        var context = { key: 'el-nino-' + period.start, type: 'el-nino', period: period };
        var bandButton = document.createElement('button');
        bandButton.type = 'button';
        bandButton.className = 'timeline-band-button';
        bandButton.style.top = band.style.top;
        bandButton.style.height = band.style.height;
        bandButton.dataset.contextKey = context.key;
        bandButton.setAttribute('aria-controls', 'journey-context-detail');
        bandButton.setAttribute('aria-label', localize('Ver detalles', "View details") + ': ' + localize('Lluvias intensas · FEN', "Intense rainfall · El Niño") + ', ' + periodLabel);
        bandButton.title = bandButton.getAttribute('aria-label');
        bandButton.addEventListener('click', function() {
            selectJourneyContext(context, bandButton);
        });
        elNinoContext.appendChild(bandButton);
        var label = document.createElement('span');
        label.textContent = localize('Lluvias intensas · FEN', "Intense rainfall · El Niño");
        band.appendChild(label);
        elNinoContext.appendChild(band);
    });
    renderJourneyContextPanel();
    positionJourneyContextPanel(false);

    for (var year = new Date(axisStart).getUTCFullYear(); year <= new Date(latest).getUTCFullYear(); year++) {
        var tick = document.createElement('span');
        tick.className = 'timeline-year';
        tick.style.top = ((latest - Date.UTC(year, 0, 1)) * pixelsPerMillisecond) + 'px';
        tick.textContent = year;
        axis.appendChild(tick);
    }

    // Assign lanes independently within each timeline section.
    entries.sort(function(first, second) {
        var firstEnd = first.end + (first.entry.milestone ? milestoneRadius / pixelsPerMillisecond : 0);
        var secondEnd = second.end + (second.entry.milestone ? milestoneRadius / pixelsPerMillisecond : 0);
        return secondEnd - firstEnd || second.start - first.start;
    }).forEach(function(item) {
        item.top = axisPadding + (latest - item.end) * pixelsPerMillisecond;
        item.height = item.entry.milestone ? milestoneRadius * 2
            : Math.max((item.end - item.start) * pixelsPerMillisecond, minimumCardHeight);
        item.layoutTop = item.top - (item.entry.milestone ? milestoneRadius : 0);
        var groupKey = item.entry.type === 'experience' ? 'experience'
            : item.entry.course ? 'course'
            : item.entry.milestone ? (item.entry.academic ? 'academicMilestone' : 'milestone') : 'academic';
        var typeGroups = groups[groupKey];
        var layoutEnd = item.entry.milestone ? item.end + milestoneRadius / pixelsPerMillisecond : item.end;
        var layoutStart = item.entry.milestone ? item.start - milestoneRadius / pixelsPerMillisecond
            : item.entry.type === 'education'
                ? Math.min(item.start, item.end - minimumCardHeight / pixelsPerMillisecond) : item.start;
        var group = typeGroups[typeGroups.length - 1];
        if (!group || layoutEnd < group.start) {
            group = { lanes: [], items: [], start: layoutStart };
            typeGroups.push(group);
        }
        var lane = group.lanes.findIndex(function(start) {
            return layoutEnd < start;
        });
        if (lane === -1) {
            lane = group.lanes.length;
        }
        group.lanes[lane] = layoutStart;
        group.start = Math.min(group.start, layoutStart);
        group.items.push(item);
        item.lane = lane;
    });

    Object.keys(groups).forEach(function(type) {
        groups[type].forEach(function(group, groupIndex, typeGroups) {
            var nextGroup = typeGroups[groupIndex + 1];
            group.items.forEach(function(item, index) {
                // A minimum-height card must not cover the next non-overlapping period.
                var nextInLane = group.items.slice(index + 1).find(function(next) {
                    return next.lane === item.lane;
                });
                var nextTop = nextInLane ? nextInLane.layoutTop : Infinity;
                if (nextGroup) {
                    nextTop = Math.min(nextTop, nextGroup.items[0].layoutTop);
                }
                if (!item.entry.milestone) {
                    item.height = Math.min(item.height, nextTop - item.top);
                }
                if (item.entry.type === 'education' && !item.entry.end && !item.entry.milestone) {
                    // Trim small marker overlaps so adjacent dates can use the full column.
                    var nearby = group.items.find(function(other) {
                        var gap = other.top - item.top;
                        return gap >= minimumCardHeight - 8 && gap < item.height;
                    });
                    if (nearby) {
                        item.height = nearby.top - item.top;
                    }
                }
                item.lanes = group.lanes.length;
                item.laneStart = item.lane;
                item.laneEnd = item.lane + 1;
            });
            // Expand into neighboring lanes only when no overlapping card occupies them.
            group.items.forEach(function(item) {
                var overlapping = group.items.filter(function(other) {
                    return other !== item && item.layoutTop < other.layoutTop + other.height
                        && other.layoutTop < item.layoutTop + item.height;
                });
                while (item.laneStart > 0 && !overlapping.some(function(other) {
                    return other.laneStart < item.laneStart && other.laneEnd >= item.laneStart;
                })) {
                    item.laneStart--;
                }
                while (item.laneEnd < item.lanes && !overlapping.some(function(other) {
                    return other.laneStart <= item.laneEnd && other.laneEnd > item.laneEnd;
                })) {
                    item.laneEnd++;
                }
            });
        });
    });

    // Reserve a readable width per lane on phones without changing the time scale.
    var maxLanes = Math.max(1, ...entries.map(function(item) {
        return item.entry.type === 'experience' ? item.lanes
            : item.entry.course || !item.entry.milestone || item.entry.academic ? item.lanes * 2 : 1;
    }));
    journeyPhoneMaxWidth = axisWidth + 4 * rootFontSize + maxLanes * 2 * 164;
    timeline.style.setProperty('--journey-phone-width', journeyPhoneMaxWidth + 'px');

    list.innerHTML = entries.map(function(item, index) {
        var entry = item.entry;
        var dateLabel = formatJourneyDateLabel(entry);
        var durationLabel = item.duration ? item.duration.full : localize('Hito', "Milestone");
        var institutionLabel = entry.institutionType === 'public' ? localize('Sector Público', "Public sector")
            : entry.institutionType === 'private' ? localize('Sector Privado', "Private sector") : '';
        var primaryLabel = entry.type === 'experience' || entry.milestone || entry.course ? entry.title : entry.career || entry.level;
        var metaLabel = entry.type === 'experience' ? durationLabel
            : entry.milestone || entry.course ? formatEducationDate(entry.start)
            : entry.career && entry.end ? dateLabel
            : entry.end ? formatEducationDate(entry.end) : localize('En curso', "In progress");
        var sectorLabel = entry.sector ? 'Sector: ' + translate(entry.sector) : '';
        var icon = entry.type === 'experience' ? getJourneySectorIcon(entry.sector)
            : entry.milestone ? 'workspace_premium' : entry.course ? 'school' : '';
        var typeLabel = entry.diploma ? localize('Diplomado', 'Diploma') : entry.course ? localize('Curso', 'Course')
            : entry.milestone ? localize('Hito', 'Milestone') : entry.type === 'education' ? localize('Educación', 'Education') : localize('Experiencia', 'Experience');
        return `
            <li class="timeline-event timeline-event-${entry.type}${entry.institutionType ? ' timeline-event-' + entry.institutionType : ''}${entry.milestone ? ' timeline-event-milestone' : ''}${entry.academic ? ' timeline-event-academic' : ''}${entry.course ? ' timeline-event-course' : ''}${entry.diploma ? ' timeline-event-diploma' : ''}${item.height < 52 ? ' timeline-event-compact' : ''}${item.height < 36 ? ' timeline-event-short' : ''}${item.height < 18 ? ' timeline-event-tiny' : ''}"
                style="--event-top: ${item.top}px; --event-height: ${item.height}px; --lane: ${item.laneStart}; --lane-span: ${item.laneEnd - item.laneStart}; --lanes: ${item.lanes}">
                <button class="timeline-card" type="button" data-journey-index="${index}"
                    aria-label="${escapeHTML([typeLabel + ': ' + primaryLabel, entry.organization, institutionLabel, sectorLabel, dateLabel, item.duration ? durationLabel : ''].filter(Boolean).join(', '))}"
                    title="${escapeHTML([primaryLabel, entry.organization, institutionLabel, sectorLabel, dateLabel, item.duration ? durationLabel : ''].filter(Boolean).join(' · '))}">
                    <span class="timeline-card-heading">
                        ${icon ? `<span class="material-symbols-outlined timeline-card-icon" aria-hidden="true">${escapeHTML(icon)}</span>` : ''}
                        <span class="timeline-card-label">${escapeHTML(primaryLabel)}</span>
                    </span>
                    ${entry.type === 'education' && !entry.milestone && !entry.course ? `<span class="timeline-card-institution">${escapeHTML(entry.organization)}</span>` : ''}
                    <span class="timeline-card-meta">${escapeHTML(metaLabel)}</span>
                    ${entry.type === 'experience' ? `
                        <span class="timeline-card-dates" aria-hidden="true">
                            <span class="timeline-card-start">${escapeHTML(formatJourneyExperienceDate(entry.start))} —</span>
                            <span class="timeline-card-end">${escapeHTML(entry.end ? formatJourneyExperienceDate(entry.end) : localize('Actualidad', "Present"))}</span>
                        </span>
                    ` : ''}
                </button>
            </li>
        `;
    }).join('');

    updateJourneyPhoneZoom(journeyPhoneZoom);
    if (journeyResizeObserver) {
        journeyResizeObserver.disconnect();
    }
    journeyResizeObserver = new ResizeObserver(function() {
        var content = document.querySelector('.journey-content');
        if (!window.matchMedia('(max-width: 600px)').matches) {
            journeyPhoneCentered = false;
        } else {
            updateJourneyPhoneZoom(journeyPhoneZoom);
            if (!journeyPhoneCentered && content.clientWidth) {
                content.scrollLeft = (content.scrollWidth - content.clientWidth) / 2;
                journeyPhoneCentered = true;
            }
        }
        fitJourneyCardLabels(list, entries);
        positionJourneyContextPanel(false);
    });
    journeyResizeObserver.observe(timeline);
    journeyResizeObserver.observe(document.querySelector('.journey-content'));
    journeyResizeObserver.observe(document.querySelector('.journey-legend'));
    list.querySelectorAll('.timeline-card').forEach(function(button) {
        journeyResizeObserver.observe(button);
    });

    list.onclick = function(event) {
        var button = event.target.closest('[data-journey-index]');
        if (!button) {
            return;
        }
        var item = entries[Number(button.getAttribute('data-journey-index'))];
        var entry = item.entry;
        var tags = (entry.tags || []).map(function(tag) {
            return `<span class="timeline-tag">${escapeHTML(tag)}</span>`;
        });
        if (entry.extraSkillCount) {
            tags.push(`<span class="timeline-tag">+${entry.extraSkillCount} ${localize('habilidades', "skills")}</span>`);
        }

        detail.querySelector('.journey-detail-content').innerHTML = `
            <span class="timeline-date">${escapeHTML(formatJourneyDateLabel(entry))}</span>
            ${item.duration ? `<span class="timeline-date">${localize('Duración', "Duration")}: ${escapeHTML(item.duration.full)}</span>` : ''}
            ${entry.type === 'education' ? `<span class="timeline-type timeline-type-education">${entry.diploma ? localize('Diplomado', 'Diploma') : entry.course ? localize('Curso', 'Course') : entry.milestone ? localize('Hito', 'Milestone') : localize('Educación', 'Education')}</span>` : ''}
            ${entry.institutionType ? `<span class="timeline-type timeline-type-${entry.institutionType}">${entry.institutionType === 'public' ? localize('Sector Público', 'Public sector') : localize('Sector Privado', 'Private sector')}</span>` : ''}
            <h3 id="journey-detail-title">${escapeHTML(entry.title)}</h3>
            <p class="timeline-organization">${escapeHTML(entry.organization)}</p>
            <p class="timeline-description">${escapeHTML(entry.description || '')}</p>
            <div class="timeline-tags">${tags.join('')}</div>
        `;
        detail.showModal();
    };
    detail.onkeydown = function(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            detail.close();
        }
    };

    axis.onpointermove = function(event) {
        var axisRect = axis.getBoundingClientRect();
        var offset = Math.max(0, Math.min(axisHeight, (event.clientY - axisRect.top) * axisHeight / axisRect.height));
        var date = new Date(latest - offset / pixelsPerMillisecond);
        var tooltip = axis.querySelector('.timeline-axis-tooltip');
        tooltip.textContent = new Intl.DateTimeFormat(currentLanguage === 'es' ? 'es-PE' : 'en-GB', {
            month: 'long', year: 'numeric', timeZone: 'UTC'
        }).format(date);
        tooltip.style.top = offset + 'px';
        tooltip.hidden = false;
    };
    axis.onpointerleave = function() {
        axis.querySelector('.timeline-axis-tooltip').hidden = true;
    };
}
