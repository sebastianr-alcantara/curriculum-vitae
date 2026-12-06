// Dashboard filter state and Leaflet map layers.
var summaryMap;
var departmentLayer;
var departamentosExperiencia = [];
var selectedDepartment = '';
var selectedCourseSubject = '';
var selectedCourseType = '';
var courseTypeOptions = [
    { id: 'course', label: 'Cursos', singular: ' curso', plural: ' cursos' },
    { id: 'diploma', label: 'Diplomados', singular: ' diplomado', plural: ' diplomados' }
];

function initializeMapSummary() {
    document.querySelector('.about-me').insertAdjacentHTML('beforeend', information.summary[0]);

    departamentosExperiencia = Array.from(new Set(information.experience.map(function(experience) {
        return experience.department;
    }).filter(Boolean)));

    summaryMap = L.map(
        'map-summary',
        {
            dragging: false,
            scrollWheelZoom: false,
            zoomControl: false,
            doubleClickZoom: false,
            keyboard: false,
            touchZoom: false,
            boxZoom: false,
            zoomSnap: 0.1,
            zoomDelta: 0.2
        }
    );

    departmentLayer = L.geoJSON(
        geojsonDepartamentos,
        {
            style: getDefaultStyle,
            onEachFeature: function(feature, layer) {
                var department = feature.properties.nombdep;
                layer.bindTooltip(department, { sticky: true });
                if (departamentosExperiencia.includes(department)) {
                    layer.on('click', function() {
                        setSelectedDepartment(selectedDepartment === department ? '' : department);
                    });
                    layer.on('mouseover', function() {
                        if (selectedDepartment !== department) {
                            this.setStyle({ weight: 2.5 });
                        }
                    });
                    layer.on('mouseout', function() {
                        this.setStyle(getDefaultStyle(feature));
                    });
                }
            }
        }
    ).addTo(summaryMap);

    requestAnimationFrame(fitSummaryMap);
};

function getExperienceLocation(experience) {
    return [
        experience.department,
        getList(experience.province).join(', ')
    ].filter(Boolean).join(' · ');
}

// Course hours retain their original type while the summary aggregates by subject.
function getCourses() {
    return information.education[0].higher_education.reduce(function(courses, studies) {
        return courses.concat(studies.courses);
    }, []);
}

function formatCourseDuration(course) {
    if (course.hours !== null) {
        if (!Number.isFinite(course.hours) || course.hours <= 0 || !course.hour_type) {
            throw new Error('Invalid course hours: ' + course.name);
        }
        if (currentLanguage === 'en-GB') {
            return course.hours + ' ' + translate(course.hour_type) + (course.hours === 1 ? ' hour' : ' hours');
        }
        return course.hours + (course.hours === 1 ? ' hora ' : ' horas ') + course.hour_type;
    }
    if (course.hour_type) {
        throw new Error('Missing course hours: ' + course.name);
    }
    return course.duration ? translate(course.duration) : '';
}

function renderCourseSummary(courses) {
    var subjects = new Map();
    var types = new Map();
    courseTypeOptions.forEach(function(type) {
        types.set(type.id, { count: 0, hours: 0, unreportedHours: 0 });
    });
    courses.forEach(function(course) {
        if (!course.subject) {
            throw new Error('Missing course subject: ' + course.name);
        }
        var type = types.get(course.course_type);
        if (!type) {
            throw new Error('Invalid course type: ' + course.name);
        }
        formatCourseDuration(course);
        type.count++;
        if (course.hours !== null) {
            type.hours += course.hours;
        } else {
            type.unreportedHours++;
        }
        if (!subjects.has(course.subject)) {
            subjects.set(course.subject, { hours: null });
        }
        var subject = subjects.get(course.subject);
        if (course.hours !== null) {
            subject.hours = (subject.hours === null ? 0 : subject.hours) + course.hours;
        }
    });

    var typeContainer = document.querySelector('#course-type-summary');
    typeContainer.innerHTML = courseTypeOptions.map(function(type) {
        var summary = types.get(type.id);
        var countLabel = summary.count + translate(summary.count === 1 ? type.singular : type.plural);
        var hoursLabel = summary.hours
            ? `<strong>${summary.hours}</strong> ${translate('horas registradas')}`
            : translate('Horas no indicadas');
        var unreportedLabel = summary.unreportedHours
            ? `<span class="course-type-unreported">${summary.unreportedHours} ${translate('sin horas indicadas')}</span>`
            : '';
        return `<button class="course-type" type="button" data-course-type="${type.id}" aria-pressed="${type.id === selectedCourseType}">
            <span class="course-type-name">${escapeHTML(translate(type.label))}</span>
            <span class="course-type-count">${escapeHTML(countLabel)}</span>
            <span class="course-type-hours">${hoursLabel}</span>
            ${unreportedLabel}
        </button>`;
    }).join('');

    var container = document.querySelector('#course-subject-summary');
    if (!subjects.size) {
        container.innerHTML = '<p class="course-summary-empty">' + translate('No hay cursos o diplomados disponibles.') + '</p>';
        return;
    }
    container.innerHTML = Array.from(subjects.entries()).sort(function(first, second) {
        return first[0].localeCompare(second[0], 'es');
    }).map(function(entry) {
        var hours = entry[1].hours;
        return `<button class="course-subject" type="button" data-course-subject="${escapeHTML(entry[0])}" aria-pressed="${entry[0] === selectedCourseSubject}">
            <span class="course-subject-name">${escapeHTML(translate(entry[0]))}</span>
            <span class="course-subject-hours">${hours === null ? translate('Horas no indicadas') : `<strong>${hours}</strong> ${translate(hours === 1 ? 'hora' : 'horas')}`}</span>
        </button>`;
    }).join('');
}

// Connect search, filters, and expandable result details.
function initializeExperienceDashboard() {
    var sectorSelect = document.querySelector('#experience-sector');
    var departmentSelect = document.querySelector('#experience-department');
    var searchInput = document.querySelector('#experience-search');
    var clearButton = document.querySelector('#clear-experience-filters');
    var sectors = Array.from(new Set(information.experience.map(function(experience) {
        return experience.sect;
    }).filter(Boolean))).sort();
    var departments = Array.from(new Set(information.experience.map(function(experience) {
        return experience.department;
    }).filter(Boolean))).sort();

    sectors.forEach(function(sector) {
        var option = document.createElement('option');
        option.value = sector;
        option.textContent = translate(sector);
        sectorSelect.appendChild(option);
    });

    departments.forEach(function(department) {
        var option = document.createElement('option');
        option.value = department;
        option.textContent = department;
        departmentSelect.appendChild(option);
    });

    searchInput.addEventListener('input', renderExperienceDashboard);
    sectorSelect.addEventListener('change', renderExperienceDashboard);
    departmentSelect.addEventListener('change', function() {
        setSelectedDepartment(departmentSelect.value);
    });
    clearButton.addEventListener('click', function() {
        searchInput.value = '';
        sectorSelect.value = '';
        setSelectedDepartment('');
        searchInput.focus();
    });

    renderExperienceDashboard();
}

function initializeCourseDashboard() {
    var searchInput = document.querySelector('#course-search');
    searchInput.addEventListener('input', renderCourseDashboard);
    var typeSummary = document.querySelector('#course-type-summary');
    typeSummary.addEventListener('click', function(event) {
        var button = event.target.closest('[data-course-type]');
        if (!button) {
            return;
        }
        var type = button.getAttribute('data-course-type');
        selectedCourseType = selectedCourseType === type ? '' : type;
        typeSummary.querySelectorAll('[data-course-type]').forEach(function(item) {
            item.setAttribute('aria-pressed', String(item.getAttribute('data-course-type') === selectedCourseType));
        });
        renderCourseDashboard();
    });
    var subjectSummary = document.querySelector('#course-subject-summary');
    renderCourseSummary(getCourses());
    subjectSummary.addEventListener('click', function(event) {
        var button = event.target.closest('[data-course-subject]');
        if (!button) {
            return;
        }
        var subject = button.getAttribute('data-course-subject');
        selectedCourseSubject = selectedCourseSubject === subject ? '' : subject;
        subjectSummary.querySelectorAll('[data-course-subject]').forEach(function(item) {
            item.setAttribute('aria-pressed', String(item.getAttribute('data-course-subject') === selectedCourseSubject));
        });
        renderCourseDashboard();
    });

    ['#experience-results', '#course-results'].forEach(function(selector) {
        document.querySelector(selector).addEventListener('click', function(event) {
            var trigger = event.target.closest('.dashboard-result-toggle');
            if (!trigger) {
                return;
            }
            var expanded = trigger.getAttribute('aria-expanded') === 'true';
            trigger.setAttribute('aria-expanded', String(!expanded));
            document.querySelector('#' + trigger.getAttribute('aria-controls')).hidden = expanded;
        });
    });
    renderCourseDashboard();
}

// Search both the original and translated labels before rendering results.
function renderExperienceDashboard() {
    var query = normalizeSearch(document.querySelector('#experience-search').value)
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    var selectedSector = document.querySelector('#experience-sector').value;
    var selectedArea = document.querySelector('#experience-department').value;
    var results = information.experience
        .filter(function(experience) {
            var searchFields = [
                experience.job,
                experience.company,
                experience.level,
                experience.sect,
                experience.department,
                getList(experience.province).join(' '),
                experience.summary,
                experience.mode,
                experience.end ? '' : 'Actualidad'
            ].concat(getList(experience.skills));
            var searchableText = normalizeSearch(searchFields.concat(searchFields.map(translateToEnglish)).join(' '));
            return (!selectedSector || experience.sect === selectedSector)
                && (!selectedArea || experience.department === selectedArea)
                && query.every(function(term) {
                    return searchableText.includes(term);
                });
        })
        .sort(function(first, second) {
            return new Date(second.start) - new Date(first.start);
        });
    var resultsContainer = document.querySelector('#experience-results');

    document.querySelector('#experience-result-count').textContent =
        results.length + translate(results.length === 1 ? ' experiencia' : ' experiencias');

    if (results.length === 0) {
        resultsContainer.innerHTML = '<p class="empty-results">' + translate('No hay experiencias que coincidan. Prueba otro término o limpia los filtros.') + '</p>';
        return;
    }

    resultsContainer.innerHTML = results.map(function(experience, index) {
        var detailId = 'experience-detail-' + index;
        var location = getExperienceLocation(experience) || translate('Ubicación no especificada');
        var skills = getList(experience.skills).map(function(skill) {
            return `<span class="skill-chip">${escapeHTML(translate(skill))}</span>`;
        }).join('');

        return `
            <article class="dashboard-result">
                <button class="dashboard-result-toggle" type="button" aria-expanded="false" aria-controls="${detailId}">
                    <span class="result-company">${escapeHTML(experience.company)}</span>
                    <span class="result-job">${escapeHTML(translate(experience.job))}</span>
                    <span class="result-meta">${formatEducationDate(experience.start)} — ${formatExperienceDate(experience.end) || translate('Actualidad')} · ${escapeHTML(location)}</span>
                    <span class="result-prompt">${translate('Ver detalles')} <span aria-hidden="true">+</span></span>
                </button>
                <div class="dashboard-result-details" id="${detailId}" hidden>
                    <p>${escapeHTML(translate(experience.summary || ''))}</p>
                    <div class="detail-chips">
                        ${[experience.sect, experience.mode].filter(Boolean).map(function(value) {
                            return `<span class="detail-chip">${escapeHTML(translate(value))}</span>`;
                        }).join('')}
                    </div>
                    <div class="skill-chips">${skills}</div>
                </div>
            </article>
        `;
    }).join('');
}

function renderCourseDashboard() {
    var query = normalizeSearch(document.querySelector('#course-search').value)
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    var courses = getCourses().filter(function(course) {
        var searchFields = [
            course.name, course.subject, course.institution, course.date_label, formatCourseDuration(course),
            course.hour_type, course.duration, course.description
        ].filter(Boolean);
        var searchableText = normalizeSearch(searchFields.concat(searchFields.map(translateToEnglish)).join(' '));
        return (!selectedCourseType || course.course_type === selectedCourseType)
            && (!selectedCourseSubject || course.subject === selectedCourseSubject)
            && query.every(function(term) {
            return searchableText.includes(term);
        });
    }).sort(function(first, second) {
        return second.date.localeCompare(first.date);
    });
    var resultsContainer = document.querySelector('#course-results');
    var countLabel = selectedCourseType === 'diploma'
        ? courses.length + translate(courses.length === 1 ? ' diplomado' : ' diplomados')
        : selectedCourseType === 'course'
            ? courses.length + translate(courses.length === 1 ? ' curso' : ' cursos')
            : courses.length + translate(' cursos y diplomados');
    document.querySelector('#course-result-count').textContent =
        countLabel + (selectedCourseSubject ? ' · ' + translate(selectedCourseSubject) : '');

    if (!courses.length) {
        resultsContainer.innerHTML = '<p class="empty-results">' + translate('No hay cursos ni diplomados que coincidan. Prueba otro término o cambia el tema seleccionado.') + '</p>';
        return;
    }

    resultsContainer.innerHTML = courses.map(function(course) {
        var detailId = 'course-detail-' + course.id;
        var courseLabel = course.course_type === 'diploma' ? 'Diplomado' : 'Curso';
        return `
            <article class="dashboard-result dashboard-result-course">
                <button class="dashboard-result-toggle" type="button" aria-expanded="false" aria-controls="${detailId}">
                    <span class="result-course-label"><span class="material-symbols-outlined" aria-hidden="true">school</span> ${translate(courseLabel)} · ${escapeHTML(translate(course.subject))}</span>
                    <span class="result-company">${escapeHTML(course.institution)}</span>
                    <span class="result-job">${escapeHTML(translate(course.name))}</span>
                    <span class="result-meta">${escapeHTML(formatCourseDateLabel(course))}</span>
                    <span class="result-prompt">${translate('Ver detalles')} <span aria-hidden="true">+</span></span>
                </button>
                <div class="dashboard-result-details" id="${detailId}" hidden>
                    <p>${escapeHTML(formatCourseDateLabel(course))}</p>
                    ${formatCourseDuration(course) ? `<p>${escapeHTML(formatCourseDuration(course))}</p>` : ''}
                    ${course.description ? `<p>${escapeHTML(translate(course.description))}</p>` : ''}
                </div>
            </article>
        `;
    }).join('');
}

// Keep the map selection and department filter synchronized.
function setSelectedDepartment(department) {
    selectedDepartment = department;
    document.querySelector('#experience-department').value = department;

    if (departmentLayer) {
        departmentLayer.eachLayer(function(layer) {
            layer.setStyle(getDefaultStyle(layer.feature));
        });
    }

    renderExperienceDashboard();
}

function fitSummaryMap() {
    if (!summaryMap || !departmentLayer) {
        return;
    }

    summaryMap.invalidateSize({ pan: false });
    summaryMap.fitBounds(departmentLayer.getBounds(), {
        padding: [18, 18],
        maxZoom: 5,
        animate: false
    });
}

function getDefaultStyle(feature) {
    var nombre = feature.properties.nombdep;
    var tieneExperiencia = departamentosExperiencia.includes(nombre);
    var isSelected = selectedDepartment === nombre;
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    return {
        color: isSelected ? (dark ? '#F3FAFC' : '#102A3A') : dark ? '#A7BFCA' : '#294653',
        weight: isSelected ? 3 : 1,
        fillColor: tieneExperiencia ? (dark ? '#83A9BB' : '#53758A') : (dark ? '#465C65' : '#DCE5E7'),
        fillOpacity: tieneExperiencia ? 1 : 0.55,
        className: tieneExperiencia ? '' : 'department-without-experience'
    };
}
