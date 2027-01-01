function initializeAts() {
    renderAtsCv();
    document.querySelectorAll('.ats-options input').forEach(function(input) {
        input.addEventListener('change', updateAtsSelection);
    });
    document.querySelector('#ats-print').addEventListener('click', function() {
        window.print();
    });
}

function updateAtsSelection() {
    document.querySelectorAll('.ats-options input').forEach(function(input) {
        document.getElementById(input.getAttribute('aria-controls')).hidden = !input.checked;
    });
    var showSkills = document.querySelector('[aria-controls="ats-section-skills"]').checked;
    document.querySelectorAll('.ats-role-skills').forEach(function(skills) {
        skills.hidden = !showSkills;
    });
}

function addAtsEntry(container, heading, lines) {
    var entry = document.createElement('article');
    entry.className = 'ats-entry';
    var title = document.createElement('h3');
    title.textContent = heading;
    entry.appendChild(title);
    lines.filter(Boolean).forEach(function(line) {
        var paragraph = document.createElement('p');
        paragraph.textContent = line;
        entry.appendChild(paragraph);
    });
    container.appendChild(entry);
    return entry;
}

function renderAtsCv() {
    var experienceContainer = document.querySelector('#ats-experience');
    var educationContainer = document.querySelector('#ats-education');
    var courseContainer = document.querySelector('#ats-courses');
    var skillsContainer = document.querySelector('#ats-skills');
    var certificationsContainer = document.querySelector('#ats-certifications');
    var languagesContainer = document.querySelector('#ats-languages');
    var achievementsContainer = document.querySelector('#ats-achievements');
    document.querySelector('#ats-summary').innerHTML = getProfessionalSummary();
    [experienceContainer, educationContainer, courseContainer, skillsContainer,
        certificationsContainer, languagesContainer, achievementsContainer].forEach(function(container) {
        container.textContent = '';
    });

    cvInformation.experience.slice().sort(function(first, second) {
        return second.start.localeCompare(first.start);
    }).forEach(function(experience) {
        var entry = addAtsEntry(experienceContainer, getCvField(experience, 'job'), [
            experience.company + ' | ' + experience.department,
            formatExperienceDate(experience.start) + ' - ' + (experience.end
                ? formatExperienceDate(experience.end) : localize('Actualidad', 'Present')),
            getCvField(experience, 'summary')
        ]);
        var skills = document.createElement('p');
        skills.className = 'ats-role-skills';
        skills.textContent = localize('Competencias: ', 'Skills: ') + getCvField(experience, 'skills').join(', ');
        entry.appendChild(skills);
    });

    var now = new Date();
    var today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    cvInformation.education.forEach(function(education) {
        education.higher_education.forEach(function(studies) {
            var undergraduate = studies.undergraduated;
            addAtsEntry(educationContainer, getCvField(undergraduate, 'career'), [
                undergraduate.university,
                formatEducationDate(undergraduate.start) + ' - ' + formatEducationDate(undergraduate.end),
                localize('Título profesional: ', 'Professional qualification: ') + formatEducationDate(undergraduate.title)
            ]);
            undergraduate.academic_mobility.forEach(function(mobility) {
                addAtsEntry(educationContainer, localize('Movilidad académica', 'Academic exchange'), [
                    mobility.institution,
                    formatEducationDate(mobility.start) + ' - ' + formatEducationDate(mobility.end),
                    getCvField(mobility, 'subjects').join(', ')
                ]);
            });
            var postgraduate = studies.postgraduated;
            if (postgraduate) {
                addAtsEntry(educationContainer, getCvField(postgraduate, 'level') + ' - ' + getCvField(postgraduate, 'specialization'), [
                    postgraduate.university,
                    getCvField(postgraduate, 'state')
                ]);
            }
            studies.courses.slice().sort(function(first, second) {
                return second.date.localeCompare(first.date);
            }).forEach(function(course) {
                var expected = course.date > today.slice(0, course.date.length);
                var duration = course.hours
                    ? course.hours + ' ' + localize('horas', 'hours')
                    : (course.duration ? getCvField(course, 'duration') : '');
                addAtsEntry(courseContainer, getCvField(course, 'name'), [
                    course.institution,
                    getCvField(course, 'date_label') + (expected ? localize(' (prevista)', ' (expected)') : '') + ': ' + formatCourseDate(course.date),
                    duration
                ]);
            });
        });
    });

    cvInformation.competencies.technical.forEach(function(competency) {
        addAtsEntry(skillsContainer, getCvField(competency, 'category'), [
            getCvField(competency, 'skills').join(', ')
        ]);
    });
    addAtsEntry(skillsContainer, localize('Competencias interpersonales', 'Interpersonal skills'), [
        getCvField(cvInformation.competencies, 'soft').join('; ')
    ]);
    cvInformation.certifications.forEach(function(certification) {
        addAtsEntry(certificationsContainer, getCvField(certification, 'name'), [
            certification.institution,
            formatEducationDate(certification.date)
        ]);
    });
    cvInformation.languages.forEach(function(language) {
        addAtsEntry(languagesContainer, getCvField(language, 'language'), [
            getCvField(language, 'level'),
            language.institution
        ]);
    });
    cvInformation.achievements.forEach(function(achievement) {
        addAtsEntry(achievementsContainer, getCvField(achievement, 'title'), [
            achievement.institution,
            getCvField(achievement, 'category'),
            String(achievement.year)
        ]);
    });
    updateAtsSelection();
}
