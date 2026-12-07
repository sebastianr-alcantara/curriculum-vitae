// Dashboard filter state and Leaflet map layers.
var summaryMap;
var departmentLayer;
var departamentosExperiencia = [];
var selectedDepartment = '';
var selectedCourseSubjects = new Set();
var selectedCourseType = '';
var selectedCourseStartYear = '2022';
var selectedCourseEndYear = String(new Date().getFullYear());

function initializeMapSummary() {
    document.querySelector('.about-me').insertAdjacentHTML('beforeend', getProfessionalSummary());

    departamentosExperiencia = Array.from(new Set(cvInformation.experience.map(function(experience) {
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
    return cvInformation.education[0].higher_education.reduce(function(courses, studies) {
        return courses.concat(studies.courses);
    }, []);
}

function getCourseYear(course) {
    var date = course.date;
    if (typeof date !== 'string' || !/^\d{4}-\d{2}(?:-\d{2})?$/.test(date)) {
        throw new Error('Invalid course date: ' + course.name);
    }
    var fullDate = date.length === 7 ? date + '-01' : date;
    var parsed = new Date(fullDate + 'T00:00:00Z');
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== fullDate) {
        throw new Error('Invalid course date: ' + course.name);
    }
    return date.slice(0, 4);
}

function renderCourseYears() {
    var years = Array.from(new Set(getCourses().map(getCourseYear).concat(['2022', String(new Date().getFullYear())]))).sort();
    var timeline = document.querySelector('#course-year-timeline');
    timeline.innerHTML = `<button type="button" class="course-year" data-course-year="" aria-pressed="${isCourseYearSelected('')}">${escapeHTML(localize('Todos', 'All years'))}</button>` +
        years.map(function(year) {
            return `<button type="button" class="course-year" data-course-year="${year}" aria-pressed="${isCourseYearSelected(year)}">${year}</button>`;
        }).join('');
}

function isCourseYearSelected(year) {
    if (!year) {
        return !selectedCourseStartYear;
    }
    return !!selectedCourseStartYear && year >= selectedCourseStartYear && year <= (selectedCourseEndYear || selectedCourseStartYear);
}

function formatCourseDuration(course) {
    if (course.hours !== null) {
        if (!Number.isFinite(course.hours) || course.hours <= 0 || !course.hour_type) {
            throw new Error('Invalid course hours: ' + course.name);
        }
        if (currentLanguage === 'en-GB') {
            return course.hours + ' ' + getCvField(course, 'hour_type') + (course.hours === 1 ? ' hour' : ' hours');
        }
        return course.hours + (course.hours === 1 ? ' hora ' : ' horas ') + course.hour_type;
    }
    if (course.hour_type) {
        throw new Error('Missing course hours: ' + course.name);
    }
    return course.duration ? getCvField(course, 'duration') : '';
}

function validateCourseData() {
    getCourses().forEach(function(course) {
        var courseSubjects = getList(course.subject);
        if (!courseSubjects.length) {
            throw new Error('Missing course subject: ' + course.name);
        }
        if (course.course_type !== 'course' && course.course_type !== 'diploma') {
            throw new Error('Invalid course type: ' + course.name);
        }
        formatCourseDuration(course);
    });
}

function renderCourseFilterOptions() {
    var typeSelect = document.querySelector('#course-type');
    typeSelect.innerHTML = [
        { value: '', label: localize('Todos los tipos', 'All types') },
        { value: 'course', label: localize('Cursos', 'Courses') },
        { value: 'diploma', label: localize('Diplomados', 'Diplomas') }
    ].map(function(option) {
        return `<option value="${option.value}">${escapeHTML(option.label)}</option>`;
    }).join('');
    typeSelect.value = selectedCourseType;
}

// Connect search, filters, and expandable result details.
function initializeExperienceDashboard() {
    var sectorSelect = document.querySelector('#experience-sector');
    var departmentSelect = document.querySelector('#experience-department');
    var searchInput = document.querySelector('#experience-search');
    var clearButton = document.querySelector('#clear-experience-filters');
    var sectors = Array.from(new Set(cvInformation.experience.map(function(experience) {
        return experience.sect;
    }).filter(Boolean))).sort();
    var departments = Array.from(new Set(cvInformation.experience.map(function(experience) {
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
    validateCourseData();
    renderCourseFilterOptions();
    renderCourseYears();
    var yearTimeline = document.querySelector('#course-year-timeline');
    yearTimeline.addEventListener('click', function(event) {
        var button = event.target.closest('[data-course-year]');
        if (!button) {
            return;
        }
        var year = button.getAttribute('data-course-year');
        if (!year) {
            selectedCourseStartYear = '';
            selectedCourseEndYear = '';
        } else if (!selectedCourseStartYear || selectedCourseEndYear) {
            selectedCourseStartYear = year;
            selectedCourseEndYear = '';
        } else if (year < selectedCourseStartYear) {
            selectedCourseEndYear = selectedCourseStartYear;
            selectedCourseStartYear = year;
        } else {
            selectedCourseEndYear = year;
        }
        yearTimeline.querySelectorAll('[data-course-year]').forEach(function(item) {
            item.setAttribute('aria-pressed', String(isCourseYearSelected(item.getAttribute('data-course-year'))));
        });
        renderCourseDashboard();
    });
    document.querySelector('#course-type').addEventListener('change', function(event) {
        selectedCourseType = event.target.value;
        renderCourseDashboard();
    });
    var chart = document.querySelector('#course-chart');
    chart.addEventListener('click', function(event) {
        var button = event.target.closest('[data-course-subject]');
        if (!button) {
            return;
        }
        var subject = button.getAttribute('data-course-subject');
        if (selectedCourseSubjects.has(subject)) {
            selectedCourseSubjects.delete(subject);
        } else {
            selectedCourseSubjects.add(subject);
        }
        renderCourseDashboard();
        var focusedSubject = Array.from(chart.querySelectorAll('[data-course-subject]')).find(function(item) {
            return item.getAttribute('data-course-subject') === subject;
        });
        (focusedSubject || chart.querySelector('[data-course-subject]') || searchInput).focus();
    });
    document.querySelector('#clear-course-subjects').addEventListener('click', function() {
        selectedCourseSubjects.clear();
        renderCourseDashboard();
        var firstSubject = chart.querySelector('[data-course-subject]');
        (firstSubject || searchInput).focus();
    });

    document.querySelector('#experience-results').addEventListener('click', function(event) {
        var trigger = event.target.closest('.dashboard-result-toggle');
        if (!trigger) {
            return;
        }
        var expanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', String(!expanded));
        document.querySelector('#' + trigger.getAttribute('aria-controls')).hidden = expanded;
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
    var results = cvInformation.experience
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
            var englishFields = ['job', 'level', 'sect', 'summary', 'mode', 'skills'].reduce(function(values, field) {
                return values.concat(getList(getCvField(experience, field, 'english')));
            }, []);
            var searchableText = normalizeSearch(searchFields.concat(englishFields).join(' '));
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
        results.length + localize(results.length === 1 ? ' experiencia' : ' experiencias', results.length === 1 ? ' experience' : ' experiences');

    if (results.length === 0) {
        resultsContainer.innerHTML = '<p class="empty-results">' + localize('No hay experiencias que coincidan. Prueba otro término o limpia los filtros.', "No matching experience. Try another term or clear the filters.") + '</p>';
        return;
    }

    resultsContainer.innerHTML = results.map(function(experience, index) {
        var detailId = 'experience-detail-' + index;
        var location = getExperienceLocation(experience) || localize('Ubicación no especificada', "Location not specified");
        var skills = getList(getCvField(experience, 'skills')).map(function(skill) {
            return `<span class="skill-chip">${escapeHTML(skill)}</span>`;
        }).join('');

        return `
            <article class="dashboard-result">
                <button class="dashboard-result-toggle" type="button" aria-expanded="false" aria-controls="${detailId}">
                    <span class="result-job">${escapeHTML(getCvField(experience, 'job'))}</span>
                    <span class="result-company">${escapeHTML(experience.company)}</span>
                    <span class="result-meta"><span class="result-meta-item"><span class="material-symbols-outlined" aria-hidden="true">calendar_month</span>${formatEducationDate(experience.start)} — ${formatExperienceDate(experience.end) || localize('Actualidad', "Present")}</span><span class="result-meta-item"><span class="material-symbols-outlined" aria-hidden="true">location_on</span>${escapeHTML(location)}</span></span>
                    <span class="result-prompt">${localize('Ver detalles', "View details")} <span class="material-symbols-outlined result-expand-icon" aria-hidden="true">expand_more</span></span>
                </button>
                <div class="dashboard-result-details" id="${detailId}" hidden>
                    <p>${escapeHTML(getCvField(experience, 'summary') || '')}</p>
                    <div class="detail-chips">
                        ${[getCvField(experience, 'sect'), getCvField(experience, 'mode')].filter(Boolean).map(function(value) {
                            return `<span class="detail-chip">${escapeHTML(value)}</span>`;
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
    var chartCourses = getCourses().filter(function(course) {
        var searchFields = [
            course.name, course.institution, course.date_label, formatCourseDuration(course),
            course.hour_type, course.duration, course.description
        ].concat(getList(course.subject)).filter(Boolean);
        var englishFields = ['name', 'subject', 'date_label', 'hour_type', 'duration', 'description'].reduce(function(values, field) {
            return values.concat(getList(getCvField(course, field, 'english')));
        }, []);
        var searchableText = normalizeSearch(searchFields.concat(englishFields).join(' '));
        return (!selectedCourseType || course.course_type === selectedCourseType)
            && (!selectedCourseStartYear || isCourseYearSelected(getCourseYear(course)))
            && query.every(function(term) {
            return searchableText.includes(term);
        });
    }).sort(function(first, second) {
        return second.date.localeCompare(first.date);
    });
    var courses = chartCourses.filter(function(course) {
        return !selectedCourseSubjects.size || getList(course.subject).some(function(subject) {
            return selectedCourseSubjects.has(subject);
        });
    });
    var resultsContainer = document.querySelector('#course-results');
    var countLabel = selectedCourseType === 'diploma'
        ? courses.length + localize(courses.length === 1 ? ' diplomado' : ' diplomados', courses.length === 1 ? ' diploma' : ' diplomas')
        : selectedCourseType === 'course'
            ? courses.length + localize(courses.length === 1 ? ' curso' : ' cursos', courses.length === 1 ? ' course' : ' courses')
            : courses.length + localize(courses.length === 1 ? ' curso o diplomado' : ' cursos y diplomados', courses.length === 1 ? ' course or diploma' : ' courses and diplomas');
    document.querySelector('#course-result-count').textContent =
        countLabel + (selectedCourseStartYear ? ' · ' + selectedCourseStartYear +
            (selectedCourseEndYear && selectedCourseEndYear !== selectedCourseStartYear ? '–' + selectedCourseEndYear : '') : '');
    var recordedCourses = courses.filter(function(course) { return course.hours !== null; });
    var totalHours = recordedCourses.reduce(function(total, course) { return total + course.hours; }, 0);
    var missingHours = courses.length - recordedCourses.length;
    document.querySelector('#course-result-hours').textContent =
        (courses.length && !recordedCourses.length ? localize('Horas no indicadas', "Hours not specified")
            : totalHours + ' ' + localize('horas registradas', "recorded hours"))
        + (missingHours ? ' · ' + missingHours + ' ' + localize('sin horas indicadas', "without stated hours") : '');

    document.querySelector('#clear-course-subjects').disabled = !selectedCourseSubjects.size;
    renderCourseChart(chartCourses);
    if (!courses.length) {
        resultsContainer.innerHTML = `<tr><td colspan="5">${escapeHTML(localize('No hay cursos ni diplomados que coincidan. Prueba otro término o cambia los filtros.', 'No matching courses or diplomas. Try another term or change the filters.'))}</td></tr>`;
        return;
    }
    resultsContainer.innerHTML = courses.map(function(course) {
        var courseLabel = course.course_type === 'diploma' ? localize('Diplomado', 'Diploma') : localize('Curso', 'Course');
        var duration = formatCourseDuration(course);
        if (course.hours === null) {
            duration = [duration, localize('Horas no indicadas', "Hours not specified")].filter(Boolean).join(' · ');
        }
        return `<tr>
            <th scope="row">${escapeHTML(getCvField(course, 'name'))}<br><span>${escapeHTML(courseLabel)}</span>${course.description ? `<br><span>${escapeHTML(getCvField(course, 'description'))}</span>` : ''}</th>
            <td>${getList(getCvField(course, 'subject')).map(escapeHTML).join(', ')}</td>
            <td>${escapeHTML(course.institution)}</td>
            <td>${getCourseYear(course)}</td>
            <td>${escapeHTML(duration)}</td>
        </tr>`;
    }).join('');
}

// Courses with multiple subjects contribute their full hours to each subject.
function renderCourseChart(courses) {
    var plot = document.querySelector('#course-chart');
    var totals = new Map();
    courses.forEach(function(course) {
        Array.from(new Set(getList(course.subject))).forEach(function(subject) {
            if (!totals.has(subject)) {
                totals.set(subject, null);
            }
            if (course.hours !== null) {
                totals.set(subject, (totals.get(subject) || 0) + course.hours);
            }
        });
    });
    selectedCourseSubjects.forEach(function(subject) {
        if (!totals.has(subject)) {
            totals.set(subject, null);
        }
    });
    if (!totals.size) {
        plot.innerHTML = `<p>${escapeHTML(localize('No hay horas registradas para mostrar en el gráfico.', "There are no recorded hours to display on the chart."))}</p>`;
        return;
    }

    var entries = Array.from(totals.entries()).sort(function(first, second) {
        if (first[0] === 'Idiomas') {
            return second[0] === 'Idiomas' ? 0 : 1;
        }
        if (second[0] === 'Idiomas') {
            return -1;
        }
        return second[1] - first[1] || first[0].localeCompare(second[0], 'es');
    });
    var maxHours = entries.reduce(function(max, entry) { return Math.max(max, entry[1] || 0); }, 0);
    plot.innerHTML = `<ul class="course-bars" aria-label="${escapeHTML(localize('Horas acumuladas por tema', 'Cumulative hours by subject'))}">` +
        entries.map(function(entry) {
            return `<li class="course-bar">
                <button type="button" class="course-bar-label" data-course-subject="${escapeHTML(entry[0])}" aria-pressed="${selectedCourseSubjects.has(entry[0])}">${escapeHTML(translate(entry[0]))}</button>
                <span class="course-bar-track" aria-hidden="true"><span class="course-bar-fill" style="width: ${entry[1] === null ? 0 : entry[1] / maxHours * 100}%"></span></span>
                <strong class="course-bar-value">${entry[1] === null ? escapeHTML(localize('Sin horas registradas', 'No recorded hours')) : entry[1] + ' ' + escapeHTML(localize(entry[1] === 1 ? 'hora' : 'horas', entry[1] === 1 ? 'hour' : 'hours'))}</strong>
            </li>`;
        }).join('') + '</ul>';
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
