// Shared rendering and search utilities used by the dashboard and timeline.
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        }[character];
    });
}

function renderProfileHighlights() {
    var today = new Date();
    var experienceYears = calculateExperienceYears(cvInformation.experience, today);
    var yearsLabel = document.querySelector('#experience-years');
    cvInformation.experience.forEach(function(experience) {
        if (experience.institution_type !== 'public' && experience.institution_type !== 'private') {
            throw new Error('Invalid institution type in professional experience: ' + experience.company);
        }
    });

    yearsLabel.textContent = experienceYears + '+';
    ['public', 'private'].forEach(function(type) {
        var experiences = cvInformation.experience.filter(function(experience) {
            return experience.institution_type === type;
        });
        document.querySelector('#' + type + '-experience-duration').textContent =
            formatExperienceDuration(calculateExperienceDays(experiences, today));
    });
}

function normalizeSearch(value) {
    return value
        .toLocaleLowerCase('es')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function getList(value) {
    if (Array.isArray(value)) {
        return value.filter(Boolean);
    }

    return value ? [value] : [];
}

// Keep navigation state and section accessibility in sync.
function changeSectionView(buttonIDSelected, sectionIDSelected) {
    document.body.classList.toggle('ats-active', sectionIDSelected === 'sec-ats');
    // Activamos y desactivamos los botones
    const buttons = document.querySelectorAll('.footer button');
    buttons.forEach(btn => {
        if (btn.id === buttonIDSelected) {
            btn.setAttribute('state', 'activated');
            btn.setAttribute('aria-pressed', 'true');
        } else {
            btn.setAttribute('state', 'deactivated');
            btn.setAttribute('aria-pressed', 'false');
        }
    });
    // Activamos y desactivamos las secciones
    const sections = document.querySelectorAll('main .section');
    sections.forEach(sect => {
        if (sect.id === sectionIDSelected) {
            sect.setAttribute('state', 'activated');
            sect.setAttribute('aria-hidden', 'false');
            sect.scrollTop = 0;
        } else {
            sect.setAttribute('state', 'deactivated');
            sect.setAttribute('aria-hidden', 'true');
        }
    });
    if (sectionIDSelected === 'sec-summary' && summaryMap) {
        requestAnimationFrame(fitSummaryMap);
    }
}

// Initialize the static-page components after their DOM elements exist.
document.addEventListener('DOMContentLoaded', () => {
    initializePreferences();
    initializeAts();
    const headerToggle = document.querySelector('.header-toggle');
    headerToggle.addEventListener('click', function() {
        const expanded = headerToggle.getAttribute('aria-expanded') === 'true';
        headerToggle.setAttribute('aria-expanded', String(!expanded));
        if (document.querySelector('#sec-summary').getAttribute('state') === 'activated') {
            requestAnimationFrame(fitSummaryMap);
        }
    });
    const photoDialog = document.querySelector('#profile-photo-dialog');
    document.querySelector('.profile').addEventListener('click', function() {
        photoDialog.showModal();
    });
    photoDialog.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            event.preventDefault();
            photoDialog.close();
        }
    });
    initializeMapSummary();
    renderProfileHighlights();
    initializeExperienceDashboard();
    initializeCourseDashboard();
    initializeJourneyContexts();
    renderJourneyTimeline();
    window.addEventListener('resize', function() {
        requestAnimationFrame(fitSummaryMap);
    });

    const buttons = document.querySelectorAll('.footer button');
    changeSectionView('btn-summary', 'sec-summary');
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const sectionID = button.id.replace('btn', 'sec');
            changeSectionView(button.id, sectionID)
        });
    });
});
