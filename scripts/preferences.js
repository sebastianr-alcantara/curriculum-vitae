// Language and theme state for the current page session.
var currentLanguage = 'es';
var staticTranslations = [];
var dataTranslations = new Map();
var cvSources = new WeakMap();

function createSpanishCv(value) {
    if (Array.isArray(value)) {
        return value.map(createSpanishCv);
    }
    if (value && typeof value === 'object') {
        if (Object.prototype.hasOwnProperty.call(value, 'spanish')) {
            if (!Object.prototype.hasOwnProperty.call(value, 'english')) {
                throw new Error('Missing English CV translation');
            }
            var spanish = Array.isArray(value.spanish) ? value.spanish : [value.spanish];
            var english = Array.isArray(value.english) ? value.english : [value.english];
            if (spanish.length !== english.length || spanish.some(function(item, index) {
                return typeof item !== 'string' || typeof english[index] !== 'string';
            })) {
                throw new Error('Invalid bilingual CV field');
            }
            spanish.forEach(function(item, index) {
                dataTranslations.set(item, english[index]);
            });
            return createSpanishCv(value.spanish);
        }
        var result = {};
        Object.keys(value).forEach(function(key) {
            result[key] = createSpanishCv(value[key]);
        });
        cvSources.set(result, value);
        return result;
    }
    return value;
}

var cvInformation = createSpanishCv(information);

function getCvField(item, key, language) {
    var source = cvSources.get(item);
    var field = source && source[key];
    if (field && typeof field === 'object' && Object.prototype.hasOwnProperty.call(field, 'spanish')) {
        return field[language || (currentLanguage === 'es' ? 'spanish' : 'english')];
    }
    return item[key];
}

function getProfessionalSummary() {
    var language = currentLanguage === 'es' ? 'spanish' : 'english';
    return information.summary.map(function(entry) {
        return entry[language].join('');
    }).join('');
}

function translate(text) {
    return currentLanguage === 'en-GB' ? translateToEnglish(text) : text;
}

function localize(spanish, english) {
    return currentLanguage === 'en-GB' ? english : spanish;
}

function translateToEnglish(text) {
    return dataTranslations.has(text) ? dataTranslations.get(text) : text;
}

// Preserve the original static text so language changes can be reversed.
function initializePreferences() {
    document.querySelectorAll('[data-english]').forEach(function(element) {
        staticTranslations.push({ node: element, spanish: element.textContent, english: element.getAttribute('data-english') });
    });
    document.querySelectorAll('[data-english-aria-label], [data-english-placeholder], [data-english-alt]').forEach(function(element) {
        ['aria-label', 'placeholder', 'alt'].forEach(function(attribute) {
            if (element.hasAttribute('data-english-' + attribute)) {
                staticTranslations.push({
                    node: element, attribute: attribute, spanish: element.getAttribute(attribute),
                    english: element.getAttribute('data-english-' + attribute)
                });
            }
        });
    });

    document.querySelector('#theme-toggle').addEventListener('click', function() {
        var dark = document.documentElement.getAttribute('data-theme') !== 'dark';
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
        if (departmentLayer) {
            departmentLayer.eachLayer(function(layer) {
                layer.setStyle(getDefaultStyle(layer.feature));
            });
        }
        updatePreferenceButtons();
    });
    document.querySelector('#language-toggle').addEventListener('click', function() {
        var expandedDetails = Array.from(document.querySelectorAll('.dashboard-result-toggle[aria-expanded="true"]'))
            .map(function(button) { return button.getAttribute('aria-controls'); });
        currentLanguage = currentLanguage === 'es' ? 'en-GB' : 'es';
        document.documentElement.lang = currentLanguage;
        staticTranslations.forEach(function(item) {
            var value = localize(item.spanish, item.english);
            if (item.attribute) {
                item.node.setAttribute(item.attribute, value);
            } else {
                item.node.textContent = value;
            }
        });
        document.querySelector('.about-me').innerHTML = getProfessionalSummary();
        renderAtsCv();
        document.querySelectorAll('#experience-sector option').forEach(function(option) {
            if (option.value) {
                option.textContent = translate(option.value);
            }
        });
        renderProfileHighlights();
        renderCourseFilterOptions();
        renderCourseYears();
        renderExperienceDashboard();
        renderCourseDashboard();
        expandedDetails.forEach(function(id) {
            var detail = document.getElementById(id);
            var button = document.querySelector('[aria-controls="' + id + '"]');
            if (detail && button) {
                detail.hidden = false;
                button.setAttribute('aria-expanded', 'true');
            }
        });
        renderJourneyTimeline();
        updatePreferenceButtons();
    });
    updatePreferenceButtons();
}

function updatePreferenceButtons() {
    var themeButton = document.querySelector('#theme-toggle');
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeButton.textContent = localize('Modo oscuro', "Dark mode");
    themeButton.setAttribute('aria-pressed', String(dark));
    var languageButton = document.querySelector('#language-toggle');
    languageButton.textContent = currentLanguage === 'es' ? 'English' : 'Español';
    languageButton.lang = currentLanguage === 'es' ? 'en-GB' : 'es';
}
