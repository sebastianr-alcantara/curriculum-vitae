// Dates are formatted in UTC so month-only and calendar dates do not shift by timezone.
function formatEducationDate(date) {
    if (!date) {
        return '';
    }

    return new Intl.DateTimeFormat(currentLanguage === 'es' ? 'es-PE' : 'en-GB', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(new Date(date + 'T00:00:00Z'));
}

function formatExperienceDate(date) {
    return date ? formatEducationDate(date) : '';
}

function formatCourseDate(date) {
    return date.length === 7 ? formatEducationDate(date + '-01') : formatJourneyExperienceDate(date);
}

function formatCourseDateLabel(course) {
    var label = getCvField(course, 'date_label') + ': ' + formatCourseDate(course.date);
    if (course.start && course.end) {
        label += ' · ' + localize('Periodo', "Period") + ': ' + formatCourseDate(course.start) + ' — ' + formatCourseDate(course.end);
    }
    return label;
}

// Merge overlapping experience periods before calculating their total duration.
function calculateExperienceDays(experiences, asOfDate) {
    var today = asOfDate || new Date();
    var todayUTC = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    var dayInMilliseconds = 24 * 60 * 60 * 1000;
    var periods = experiences.map(function(experience) {
        var start = Date.parse(experience.start + 'T00:00:00Z');
        var end = Date.parse((experience.end || new Date(todayUTC).toISOString().slice(0, 10)) + 'T00:00:00Z');

        if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
            throw new Error('Invalid date range in professional experience: ' + experience.company);
        }

        return {
            start: start,
            end: Math.min(end, todayUTC)
        };
    }).filter(function(period) {
        return period.start <= todayUTC;
    }).sort(function(first, second) {
        return first.start - second.start;
    });

    var mergedPeriods = [];
    periods.forEach(function(period) {
        var previousPeriod = mergedPeriods[mergedPeriods.length - 1];
        if (previousPeriod && period.start <= previousPeriod.end + dayInMilliseconds) {
            previousPeriod.end = Math.max(previousPeriod.end, period.end);
        } else {
            mergedPeriods.push({ start: period.start, end: period.end });
        }
    });

    return mergedPeriods.reduce(function(days, period) {
        return days + Math.floor((period.end - period.start) / dayInMilliseconds) + 1;
    }, 0);
}

function calculateExperienceYears(experiences, asOfDate) {
    return Math.floor(calculateExperienceDays(experiences, asOfDate) / 365.2425);
}

function formatExperienceDuration(days) {
    if (!days) {
        return localize('Sin experiencia', "No experience");
    }

    var totalMonths = Math.round(days * 12 / 365.2425);
    if (!totalMonths) {
        return localize('Menos de 1 mes', "Less than 1 month");
    }

    var years = Math.floor(totalMonths / 12);
    var months = totalMonths % 12;
    return years + ' ' + localize(years === 1 ? 'año' : 'años', years === 1 ? 'year' : 'years')
        + localize(' y ', " and ") + months + ' ' + localize(months === 1 ? 'mes' : 'meses', months === 1 ? 'month' : 'months');
}

// Timeline durations use calendar months rather than a fixed number of days per month.
function getJourneyDuration(start, end) {
    var startDate = new Date(start);
    var endDate = new Date(end);
    var months = (endDate.getUTCFullYear() - startDate.getUTCFullYear()) * 12
        + endDate.getUTCMonth() - startDate.getUTCMonth();

    function dateAfterMonths(count) {
        var firstDay = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() + count, 1));
        var lastDay = new Date(Date.UTC(firstDay.getUTCFullYear(), firstDay.getUTCMonth() + 1, 0)).getUTCDate();
        return Date.UTC(firstDay.getUTCFullYear(), firstDay.getUTCMonth(), Math.min(startDate.getUTCDate(), lastDay));
    }

    if (dateAfterMonths(months) > end) {
        months--;
    }
    var years = Math.floor(months / 12);
    var remainingMonths = months % 12;
    var days = Math.round((end - dateAfterMonths(months)) / (24 * 60 * 60 * 1000));
    var parts = [];
    if (years) {
        parts.push({ value: years, unit: localize(years === 1 ? 'año' : 'años', years === 1 ? 'year' : 'years'), short: currentLanguage === 'es' ? 'a' : 'y' });
    }
    if (remainingMonths) {
        parts.push({ value: remainingMonths, unit: localize(remainingMonths === 1 ? 'mes' : 'meses', remainingMonths === 1 ? 'month' : 'months'), short: 'm' });
    }
    if (days || !parts.length) {
        parts.push({ value: days, unit: localize(days === 1 ? 'día' : 'días', days === 1 ? 'day' : 'days'), short: 'd' });
    }
    return {
        full: parts.map(function(part) { return part.value + ' ' + part.unit; }).join(' '),
        compact: parts.map(function(part) { return part.value + part.short; }).join(' '),
        shortest: parts[0].value + parts[0].short + (parts.length > 1 ? '+' : '')
    };
}

function formatJourneyExperienceDate(date, shortYear) {
    return new Intl.DateTimeFormat(currentLanguage === 'es' ? 'es-PE' : 'en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: shortYear ? '2-digit' : 'numeric',
        timeZone: 'UTC'
    }).format(new Date(date + 'T00:00:00Z'));
}

function formatJourneyDateLabel(entry) {
    if (entry.dateLabel) {
        return entry.dateLabel;
    }
    if (entry.type === 'experience') {
        return formatJourneyExperienceDate(entry.start) + ' — '
            + (entry.end ? formatJourneyExperienceDate(entry.end) : localize('Actualidad', "Present"));
    }
    if (entry.end) {
        return formatEducationDate(entry.start) + ' — ' + formatEducationDate(entry.end);
    }
    return formatEducationDate(entry.start);
}
