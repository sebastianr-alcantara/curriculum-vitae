// Language and theme state for the current page session.
var currentLanguage = 'es';
var staticTranslations = [];

function translate(text) {
    return currentLanguage === 'en-GB' ? translateToEnglish(text) : text;
}

function translateToEnglish(text) {
    return Object.prototype.hasOwnProperty.call(englishText, text) ? englishText[text] : text;
}

// Preserve the original static text so language changes can be reversed.
function initializePreferences() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        var node = walker.currentNode;
        if (node.parentElement.tagName !== 'SCRIPT' && node.nodeValue.trim()) {
            staticTranslations.push({ node: node, value: node.nodeValue });
        }
    }
    document.querySelectorAll('[aria-label], [placeholder], img[alt]').forEach(function(element) {
        ['aria-label', 'placeholder', 'alt'].forEach(function(attribute) {
            if (element.hasAttribute(attribute)) {
                staticTranslations.push({ node: element, attribute: attribute, value: element.getAttribute(attribute) });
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
            if (item.attribute) {
                item.node.setAttribute(item.attribute, translate(item.value));
            } else {
                var text = item.value.trim();
                item.node.nodeValue = item.value.replace(text, translate(text));
            }
        });
        document.querySelector('.about-me').innerHTML = currentLanguage === 'en-GB' ? englishSummary : information.summary[0];
        document.querySelectorAll('#experience-sector option').forEach(function(option) {
            option.textContent = translate(option.value || 'Todas las áreas');
        });
        renderProfileHighlights();
        renderCourseSummary(getCourses());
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
    themeButton.textContent = translate('Modo oscuro');
    themeButton.setAttribute('aria-pressed', String(dark));
    var languageButton = document.querySelector('#language-toggle');
    languageButton.textContent = currentLanguage === 'es' ? 'English' : 'Español';
    languageButton.lang = currentLanguage === 'es' ? 'en-GB' : 'es';
}
