
// CV data used by the summary, filters, and chronological timeline.
var information = {
    summary: [
        `<p><strong>Ingeniero Geógrafo titulado</strong> con más de 4 años de experiencia en Sistemas de Información Geográfica (GIS) aplicados a servicios y proyectos de drenaje pluvial, catastro y desarrollo inmobiliario.
        <br>Experiencia en Sistemas de Información Geográfica, levantamiento topográfico mediante drones (RPAS), análisis de datos, automatización y desarrollo de soluciones web. Capacidad para desempeñarme en actividades de campo y gabinete, con comunicación efectiva y coordinación de equipos de trabajo orientados al cumplimiento de objetivos y resultados.</p>`
    ],

    // Examples of observed intense rainfall during coastal El Niño conditions.
    el_nino_rainfall: [
        {
            start: '2017-03-03',
            end: '2017-03-03',
            description: 'Piura: la estación Partidor registró 258,5 mm de lluvia en un día durante El Niño costero.',
            source: 'https://www.gob.pe/institucion/senamhi/noticias/126319-condiciones-climaticas-para-el-otono-2017'
        },
        {
            start: '2023-03-05',
            end: '2023-03-15',
            description: 'Entre Tumbes e Ica, el ciclón Yaku favoreció el ingreso de humedad y lluvias intensas en un contexto de vigilancia de El Niño costero.',
            source: 'https://www.gob.pe/es/i/4112500'
        },
        {
            start: '2026-10-25',
            end: '2026-10-25',
            description: 'Tumbes: lluvias intensas asociadas a El Niño y colapsos del alcantarillado reportados en la ciudad.',
            source: 'https://www.gob.pe/institucion/vivienda/noticias/1463100-ministerio-de-vivienda-refuerza-atencion-en-tumbes-ante-las-lluvias-intensas-por-el-fenomeno-el-nino'
        }
    ],

    // Education includes undergraduate study, mobility, courses, and postgraduate study.
    education: [
        {
            school_education: [
                {
                    id: 1,
                    state: 'Finalizado',
                    level: 'Primaria',
                    institution: 'Manuel Scorza Tello',
                    start: '2003-03-01',
                    end: '2003-12-15'
                },
                {
                    id: 2,
                    state: 'Finalizado',
                    level: 'Primaria',
                    institution: 'Miguel Grau Seminario 6032',
                    start: '2004-03-01',
                    end: '2008-12-15'
                },
                {
                    id: 3,
                    state: 'Finalizado',
                    level: 'Secundaria',
                    institution: 'Peru Birf - República del Ecuador',
                    start: '2009-03-01',
                    end: '2013-12-15'
                }
            ],

            higher_education: [
                {
                    undergraduated: {
                        id: 1,
                        state: 'Finalizado',
                        level: 'Superior',
                        university: 'Universidad Nacional Mayor de San Marcos',
                        career: 'Ingeniería Geográfica',
                        admission: '2017-03-18',
                        start: '2017-03-27',
                        end: '2022-02-09',
                        bachelor: '2022-06-22',
                        title: '2025-11-28',
                        thesys: 'Determinación de Lomas Costeras mediante Agrupamiento de Bandas Espectrales',
                        academic_mobility: [
                            {
                                institution: "Universidad Distrital Francisco José de Caldas",
                                start: "2020-09-28",
                                end: "2021-03-06",
                                subjects: ["Análisis y Gestión del Riesgo", "Sistemas de Información Geográfica", "Cartografía Digital Avanzada"]
                            }
                        ]
                    },

                    courses: [
                        {
                            id: 1,
                            course_type: "course",
                            name: "Power BI Avanzado",
                            subject: "Análisis de datos",
                            institution: "IDAT Educación Continua",
                            start: "2025-07-01",
                            end: "2025-08-12",
                            date: "2025-08-12",
                            date_label: "Finalización",
                            hours: 32,
                            hour_type: "académicas",
                            duration: null,
                            description: null
                        },
                        {
                            id: 2,
                            course_type: "course",
                            name: "Advanced Level of English",
                            subject: "Idiomas",
                            institution: "Centro de Idiomas UNMSM",
                            start: "2022-11",
                            end: "2025-04",
                            date: "2025-04",
                            date_label: "Finalización",
                            hours: 320,
                            hour_type: "pedagógicas",
                            duration: null,
                            description: null
                        },
                        {
                            id: 3,
                            course_type: "diploma",
                            name: "Diplomado en Alta Especialización en Acondicionamiento Territorial y Planificación Urbana",
                            subject: "Desarrollo Urbano y Ordenamiento Territorial",
                            institution: "INDESA",
                            start: "2024-08-20",
                            end: "2024-09-24",
                            date: "2024-09-24",
                            date_label: "Finalización",
                            hours: 300,
                            hour_type: "académicas",
                            duration: null,
                            description: null
                        },
                        {
                            id: 4,
                            course_type: "course",
                            name: "Domina Excel",
                            subject: "Análisis de datos",
                            institution: "Platzi",
                            start: null,
                            end: null,
                            date: "2024-03-25",
                            date_label: "Aprobación",
                            hours: null,
                            hour_type: null,
                            duration: null,
                            description: null
                        },
                        {
                            id: 5,
                            course_type: "course",
                            name: "Análisis Estadístico con R",
                            subject: "Análisis de datos",
                            institution: "Instituto Científico del Pacífico",
                            start: null,
                            end: null,
                            date: "2022-10-04",
                            date_label: "Fecha del certificado",
                            hours: 114,
                            hour_type: "lectivas",
                            duration: null,
                            description: null
                        },
                        {
                            id: 6,
                            course_type: "course",
                            name: "Google Earth Engine",
                            subject: "GIS y cartografía",
                            institution: "MasterGIS",
                            start: null,
                            end: null,
                            date: "2022-06",
                            date_label: "Entrega del certificado",
                            hours: 120,
                            hour_type: "lectivas",
                            duration: null,
                            description: null
                        },
                        {
                            id: 7,
                            course_type: "course",
                            name: "Diagnóstico Integrado del Territorio y Plan de Ordenamiento Territorial",
                            subject: "Desarrollo Urbano y Ordenamiento Territorial",
                            institution: "Gobierno Regional de Moquegua y ESEA, Universidad Nacional Jorge Basadre Grohmann",
                            start: "2022-05-10",
                            end: "2022-06-12",
                            date: "2022-06-12",
                            date_label: "Finalización",
                            hours: 60,
                            hour_type: "académicas",
                            duration: null,
                            description: "Certificado de asistencia."
                        },
                        {
                            id: 8,
                            course_type: "course",
                            name: "Cartography",
                            subject: "GIS y cartografía",
                            institution: "Esri MOOC",
                            start: null,
                            end: null,
                            date: "2021-03-15",
                            date_label: "Finalización",
                            hours: null,
                            hour_type: null,
                            duration: "6 semanas",
                            description: null
                        },
                        {
                            id: 9,
                            course_type: "course",
                            name: "QGIS Completo",
                            subject: "GIS y cartografía",
                            institution: "MasterGIS",
                            start: null,
                            end: null,
                            date: "2020-01-09",
                            date_label: "Fecha del certificado",
                            hours: 180,
                            hour_type: "lectivas",
                            duration: null,
                            description: null
                        }
                    ],

                    postgraduated: {
                        id: 1,
                        state: 'En planificación',
                        level: 'Maestría',
                        university: 'Edinburgh University',
                        specialization: 'Geo-Information Science and Earth Observation',
                        start: null,
                        end: null,
                        title: null,
                        thesys: null
                    }
                }
            ]
        }
    ],

    // Professional roles supply the timeline and experience dashboard.
    experience: [
         {
            id: 1,
            department: "Lima",
            province: ["Lima"],
            sect: "Áreas Naturales Protegidas",
            company: "Autoridad Municipal de los Pantanos de Villa PROHVILLA",
            institution_type: "public",
            mode: "Presencial",
            summary: "Investigación del comportamiento del Ostrero Americano (Haematopus palliatus) ante impactos antropogénicos en el circuito Marvilla de los Pantanos de Villa. Apoyo en monitoreos biológicos, ambientales e hidrológicos y elaboración de mapas en ArcGIS Pro, además de georreferenciación de puntos de muestreo de calidad ambiental para informes técnicos.",
            job: "Pasante",
            level: "Practicante",
            start: "2020-01-03",
            end: "2020-04-02",
            skills: ["ArcGIS Pro","Investigación Científica", "Gestión Pública"]
        },
	    {
            id: 2,
            department: "Piura",
            province: ["Paita"],
            sect: "Drenaje Pluvial",
            company: "CISPDR Corporation Sucursal del Perú",
            institution_type: "private",
            mode: "Presencial",
            summary: "Proyecto a Nivel de Perfil de Ampliación y Mejoramiento del Drenaje Pluvial de la ciudad de Paita. Apoyo en la elaboración de informes y mapas EVAR por inundación, análisis hidrológico mediante Python, adecuación de información para el modelamiento de inundaciones en Iber y análisis de alternativas de infraestructura de drenaje pluvial.",
            job: "Analista en Sistemas de Información Geográfica",
            level: "Analista",
            start: "2021-09-22",
            end: "2022-04-07",
            skills: ["GIS", "QGIS", "Python", "Hidrología", "Modelamiento de Inundaciones", "Iber", "EVAR"]
        },
        {
            id: 3,
            department: "Lima",
            province: ["Lima"],
            sect: "Telecomunicaciones",
            company: "Cobra Peru S.A.",
            institution_type: "private",
            mode: "Remoto",
            summary: "Coordinación de la asignación de acometidas de Cajas Terminales Ópticas (CTO) mediante productos de Esri Apps, optimizando la distribución de carga por caja. Limpieza de información cartográfica de lotización y asignación de nomenclatura para la cartografía base.",
            job: "Coordinador SIG",
            level: "Coordinador",
            start: "2022-07-08",
            end: "2023-09-30",
            skills: ["GIS", "Esri Apps", "Cartografía", "Gestión de Datos", "Coordinación"]
        },
        {
            id: 4,
            department: "Cusco",
            province: ["Cusco"],
            sect: "Drenaje Pluvial",
            company: "Segconsult E.I.R.L.",
            institution_type: "private",
            mode: "Presencial",
            summary: "Responsable del área de Catastro Pluvial para el levantamiento de información alfanumérica en campo correspondiente a los entregables 03, 04 y 05 del Catastro Físico de Drenaje Pluvial de la ciudad del Cusco. Dirección de técnicos GIS/CAD para la migración y adecuación de información CAD a GIS mediante QGIS. Apoyo en el diseño de la base de datos PostgreSQL y planificación de cuadrillas de campo para el levantamiento de infraestructura de drenaje pluvial mediante la plataforma PUCCU.",
            job: "Coordinador Técnico GIS/CAD",
            level: "Coordinador",
            start: "2023-02-14",
            end: "2023-09-30",
            skills: ["GIS", "CAD", "QGIS", "PostgreSQL", "Catastro Pluvial", "Gestión de Equipos", "Trabajo de Campo"]
        },
        {
            id: 5,
            department: "Cusco",
            province: ["Cusco"],
            sect: "Drenaje Pluvial",
            company: "Consorcio Internacional Catastros",
            institution_type: "private",
            mode: "Presencial",
            summary: "Responsable del área de Catastro Pluvial para el levantamiento de información alfanumérica en campo correspondiente a los entregables 05, 06 y 07 del Catastro Físico de Drenaje Pluvial de la ciudad del Cusco. Capacitación para la transferencia de información a la Municipalidad Provincial del Cusco y elaboración de presentaciones ejecutivas para el reporte de avances, incluyendo modelamiento espacio-temporal e identificación de aspectos relevantes del servicio.",
            job: "Coordinador GIS/CAD",
            level: "Coordinador",
            start: "2023-10-02",
            end: "2024-01-20",
            skills: ["GIS", "CAD", "Catastro Pluvial", "Trabajo de Campo", "Capacitación", "Presentaciones Ejecutivas"]
        },
        {
            id: 6,
            department: "Lambayeque",
            province: ["Chiclayo", "Lambayeque"],
            sect: "Saneamiento de Agua y Desagüe",
            company: "Epsel S.A.",
            institution_type: "public",
            mode: "Presencial",
            summary: "Apoyo a la supervisión del servicio de actualización del Catastro Comercial de EPS en Lambayeque mediante revisión de entregables, salidas de campo y análisis de datos en PostgreSQL. Coordinación con las áreas involucradas para la integración del catastro técnico y comercial, contribuyendo al diseño del modelo de datos para una plataforma GIS. Coordinación con el proveedor y la supervisión para el cumplimiento de los términos de referencia.",
            job: "Contrato por Servicios Específicos",
            level: "Analista",
            start: "2024-07-05",
            end: "2024-12-31",
            skills: ["GIS", "PostgreSQL", "Catastro", "Análisis de Datos", "Supervisión", "Gestión de Entregables", "Trabajo de Campo"]
        },
        {
            id: 7,
            department: "Lima",
            province: ["Lima"],
            sect: "Inmobiliario",
            company: "Los Portales S.A.",
            institution_type: "private",
            mode: "Presencial",
            summary: "Desarrollo de una plataforma GIS mediante JavaScript, HTML, CSS y PostgreSQL para la prospección de terrenos y seguimiento de procesos hasta la compraventa, integrando información de diferentes áreas. Planificación de proyectos inmobiliarios de Habilitación Urbana mediante análisis registral y cartográfico en QGIS. Coordinación con gerencias para la centralización de información y desarrollo de soluciones vinculadas a Obras por Impuestos, zonificación, plan vial, afectaciones de terrenos y duplicidad de partidas.",
            job: "Analista GIS",
            level: "Analista",
            start: "2025-01-02",
            end: null,
            skills: ["GIS", "JavaScript", "HTML", "CSS", "PostgreSQL", "QGIS", "Desarrollo Web", "Catastro", "Análisis Registral", "Desarrollo Inmobiliario", "Automatización"]
        }
    ],

    competencies: {
        technical: [
            {
                category: "GIS y Teledetección",
                skills: ["ArcGIS Pro", "QGIS", "Google Earth Engine"]
            },
            {
                category: "Base de Datos",
                skills: ["PostgreSQL", "PostGIS"]
            },
            {
                category: "Dibujo Técnico",
                skills: ["AutoCAD Civil 3D"]
            },
            {
                category: "Desarrollo Web",
                skills: ["JavaScript", "HTML", "CSS"]
            },
            {
                category: "Análisis de Datos",
                skills: ["Power BI", "Python", "R"]
            },
            {
                category: "Fotogrametría",
                skills: ["Agisoft Metashape"]
            }
        ],

        soft: [
            "Comunicación efectiva y coordinación en equipos multidisciplinarios",
            "Resolución de problemas y orientación a resultados",
            "Adaptabilidad y aprendizaje continuo"
        ]
    },

    certifications: [
        {
            id: 1,
            name: "Acreditación para Operador Piloto de RPAS",
            institution: "Ministerio de Transportes y Comunicaciones",
            type: "Acreditación",
            date: "2022-05-17"
        }
    ],

    achievements: [
        {
            id: 1,
            title: "1er Puesto en la Mapatón 2021",
            category: "Desarrollo de Aplicaciones para la Automatización de Procesos",
            institution: "Agencia Espacial del Perú (CONIDA) & AmeriGEO",
            year: 2021,
            date: "2021-07-02"
        }
    ],

    languages: [
        {
            id: 1,
            language: "Inglés",
            level: "Avanzado",
            institution: "Centro de Idiomas de la Facultad de Letras de la UNMSM"
        }
    ]
};
