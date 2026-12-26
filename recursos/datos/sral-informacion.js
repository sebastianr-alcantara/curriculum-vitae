
// CV data used by the summary, filters, and chronological timeline.
var information = {
    summary: [
        {
            spanish: [`<p><strong>Ingeniero Geógrafo titulado</strong> con más de 4 años de experiencia en Sistemas de Información Geográfica (GIS) aplicados a servicios y proyectos de drenaje pluvial, catastro y desarrollo inmobiliario.
            <br>Experiencia en Sistemas de Información Geográfica, levantamiento topográfico mediante drones (RPAS), análisis de datos, automatización y desarrollo de soluciones web. Capacidad para desempeñarme en actividades de campo y gabinete, con comunicación efectiva y coordinación de equipos de trabajo orientados al cumplimiento de objetivos y resultados.</p>`],
            english: [`<p><strong>Qualified Geographic Engineer</strong> with over 4 years of experience in Geographic Information Systems (GIS) applied to stormwater drainage services and projects, cadastre, and real estate development.
            <br>Experience in Geographic Information Systems, topographic surveying using drones (RPAS), data analysis, automation, and web solution development. Ability to perform field and office activities, with effective communication and coordination of work teams focused on achieving objectives and results.</p>`]
        }
    ],

    // Examples of observed intense rainfall during coastal El Niño conditions.
    el_nino_rainfall: [
        {
            start: '2017-03-03',
            end: '2017-03-03',
            description: { spanish: 'Piura: la estación Partidor registró 258,5 mm de lluvia en un día durante El Niño costero.', english: "Piura: the Partidor station recorded 258.5 mm of rain in one day during coastal El Niño." },
            source: 'https://www.gob.pe/institucion/senamhi/noticias/126319-condiciones-climaticas-para-el-otono-2017'
        },
        {
            start: '2023-03-05',
            end: '2023-03-15',
            description: { spanish: 'Entre Tumbes e Ica, el ciclón Yaku favoreció el ingreso de humedad y lluvias intensas en un contexto de vigilancia de El Niño costero.', english: "From Tumbes to Ica, Cyclone Yaku encouraged moisture inflow and intense rainfall during a coastal El Niño watch." },
            source: 'https://www.gob.pe/es/i/4112500'
        },
        {
            start: '2026-10-25',
            end: '2026-10-25',
            description: { spanish: 'Tumbes: lluvias intensas asociadas a El Niño y colapsos del alcantarillado reportados en la ciudad.', english: "Tumbes: intense rainfall associated with El Niño and reported sewer failures in the city." },
            source: 'https://www.gob.pe/institucion/vivienda/noticias/1463100-ministerio-de-vivienda-refuerza-atencion-en-tumbes-ante-las-lluvias-intensas-por-el-fenomeno-el-nino'
        }
    ],

    // Education includes undergraduate study, mobility, courses, and postgraduate study.
    education: [
        {
            school_education: [
                {
                    id: 1,
                    state: { spanish: 'Finalizado', english: "Completed" },
                    level: { spanish: 'Primaria', english: "Primary school" },
                    institution: 'Manuel Scorza Tello',
                    start: '2003-03-01',
                    end: '2003-12-15'
                },
                {
                    id: 2,
                    state: { spanish: 'Finalizado', english: "Completed" },
                    level: { spanish: 'Primaria', english: "Primary school" },
                    institution: 'Miguel Grau Seminario 6032',
                    start: '2004-03-01',
                    end: '2008-12-15'
                },
                {
                    id: 3,
                    state: { spanish: 'Finalizado', english: "Completed" },
                    level: { spanish: 'Secundaria', english: "Secondary school" },
                    institution: 'Peru Birf - República del Ecuador',
                    start: '2009-03-01',
                    end: '2013-12-15'
                }
            ],

            higher_education: [
                {
                    undergraduated: {
                        id: 1,
                        state: { spanish: 'Finalizado', english: "Completed" },
                        level: { spanish: 'Superior', english: "Higher education" },
                        university: 'Universidad Nacional Mayor de San Marcos',
                        career: { spanish: 'Ingeniería Geográfica', english: "Geographical Engineering" },
                        admission: '2017-03-18',
                        start: '2017-03-27',
                        end: '2022-02-09',
                        bachelor: '2022-06-22',
                        title: '2025-11-28',
                        thesys: { spanish: 'Determinación de Lomas Costeras mediante Agrupamiento de Bandas Espectrales', english: "Identification of Coastal Hills Using Spectral Band Clustering" },
                        academic_mobility: [
                            {
                                institution: "Universidad Distrital Francisco José de Caldas",
                                start: "2020-09-28",
                                end: "2021-03-06",
                                subjects: { spanish: ["Análisis y Gestión del Riesgo", "Sistemas de Información Geográfica", "Cartografía Digital Avanzada"], english: ["Risk Analysis and Management","Geographic Information Systems","Advanced Digital Cartography"] }
                            }
                        ]
                    },

                    courses: [
                        {
                            id: 12,
                            course_type: "course",
                            name: { 
                                spanish: "Experto en Administración de Geodatabases y Análisis Espacial con PostGIS", 
                                english: "Expert in Geodatabase Administration and Spatial Analysis with PostGIS" 
                            },
                            subject: { 
                                spanish: ["Administración de geodatabases", "Análisis espacial", "PostGIS"], 
                                english: ["Geodatabase administration", "Spatial analysis", "PostGIS"] 
                            },
                            institution: "CAEG",
                            start: "2026-09-01",
                            end: "2026-09-30",
                            date: "2026-10-01",
                            date_label: { spanish: "Fecha del certificado", english: "Certificate date" },
                            hours: 100,
                            hour_type: { spanish: "lectivas", english: "instructional" },
                            duration: null,
                            description: null
                        },
                        {
                            id: 11,
                            course_type: "course",
                            name: { 
                                spanish: "Análisis de Inundaciones con Iber y QGIS", 
                                english: "Flood Analysis with Iber and QGIS" 
                            },
                            subject: { 
                                spanish: ["Recursos Hídricos", "GIS"], 
                                english: ["Water Resources", "GIS"] 
                            },
                            institution: "Geomática Ambiental",
                            start: "2026-12-07",
                            end: "2027-01-31",
                            date: "2027-01-31",
                            date_label: { spanish: "Finalización", english: "Completion" },
                            hours: 40,
                            hour_type: { spanish: "lectivas", english: "instructional" },
                            duration: null,
                            description: null
                        },
                        {
                            id: 10,
                            course_type: "course",
                            name: { 
                                spanish: "Programación en Python con ArcGIS Pro - ArcPy", 
                                english: "Python Programming with ArcGIS Pro - ArcPy" 
                            },
                            subject: { 
                                spanish: ["GIS","Programación"], 
                                english: ["GIS","Programming"] 
                            },
                            institution: "Geomática Ambiental",
                            start: "2026-11-04",
                            end: "2026-12-04",
                            date: "2026-12-04",
                            date_label: { spanish: "Finalización", english: "Completion" },
                            hours: 100,
                            hour_type: { spanish: "lectivas", english: "instructional" },
                            duration: null,
                            description: null
                        },
                        {
                            id: 9,
                            course_type: "course",
                            name: { 
                                spanish: "Power BI Avanzado", 
                                english: "Advanced Power BI" 
                            },
                            subject: { 
                                spanish: ["Análisis de datos", "Programación"], 
                                english: ["Data analysis","Programming"] 
                            },
                            institution: "IDAT Educación Continua",
                            start: "2025-07-01",
                            end: "2025-08-12",
                            date: "2025-08-12",
                            date_label: { spanish: "Finalización", english: "Completion" },
                            hours: 32,
                            hour_type: { spanish: "académicas", english: "academic" },
                            duration: null,
                            description: null
                        },
                        {
                            id: 8,
                            course_type: "course",
                            name: { 
                                spanish: "Advanced Level of English", 
                                english: "Advanced Level of English" 
                            },
                            subject: {
                                spanish: ["Idiomas"], 
                                english: ["Languages"]
                            },
                            institution: "Centro de Idiomas UNMSM",
                            start: "2022-11",
                            end: "2025-04",
                            date: "2025-04",
                            date_label: { spanish: "Finalización", english: "Completion" },
                            hours: 320,
                            hour_type: { spanish: "pedagógicas", english: "teaching" },
                            duration: null,
                            description: null
                        },
                        {
                            id: 7,
                            course_type: "diploma",
                            name: { 
                                spanish: "Diplomado en Alta Especialización en Acondicionamiento Territorial y Planificación Urbana", 
                                english: "Advanced Diploma in Land Development and Urban Planning" 
                            },
                            subject: {
                                spanish: ["Desarrollo Urbano"], 
                                english: ["Urban Development"]
                            },
                            institution: "INDESA",
                            start: "2024-08-20",
                            end: "2024-09-24",
                            date: "2024-09-24",
                            date_label: { spanish: "Finalización", english: "Completion" },
                            hours: 300,
                            hour_type: { spanish: "académicas", english: "academic" },
                            duration: null,
                            description: null
                        },
                        {
                            id: 6,
                            course_type: "course",
                            name: { 
                                spanish: "Domina Excel", 
                                english: "Master Excel" 
                            },
                            subject: { 
                                spanish: ["Análisis de datos"], 
                                english: ["Data analysis"] 
                            },
                            institution: "Platzi",
                            start: null,
                            end: null,
                            date: "2024-03-25",
                            date_label: { spanish: "Aprobación", english: "Passed" },
                            hours: null,
                            hour_type: null,
                            duration: null,
                            description: null
                        },
                        {
                            id: 5,
                            course_type: "course",
                            name: { 
                                spanish: "Análisis Estadístico con R", 
                                english: "Statistical Analysis with R" 
                            },
                            subject: { 
                                spanish: ["Análisis de datos", "Programación"], 
                                english: ["Data analysis", "Programming"] 
                            },
                            institution: "Instituto Científico del Pacífico",
                            start: null,
                            end: null,
                            date: "2022-10-04",
                            date_label: { spanish: "Fecha del certificado", english: "Certificate date" },
                            hours: 114,
                            hour_type: { spanish: "lectivas", english: "instructional" },
                            duration: null,
                            description: null
                        },
                        {
                            id: 4,
                            course_type: "course",
                            name: { 
                                spanish: "Google Earth Engine", 
                                english: "Google Earth Engine" 
                            },
                            subject: { 
                                spanish: ["Teledetección", "Programación"], 
                                english: ["Remote sensing", "Programming"] 
                            },
                            institution: "MasterGIS",
                            start: null,
                            end: null,
                            date: "2022-06",
                            date_label: { spanish: "Entrega del certificado", english: "Certificate issued" },
                            hours: 120,
                            hour_type: { spanish: "lectivas", english: "instructional" },
                            duration: null,
                            description: null
                        },
                        {
                            id: 3,
                            course_type: "course",
                            name: {
                                spanish: "Diagnóstico Integrado del Territorio y Plan de Ordenamiento Territorial", 
                                english: "Integrated Territorial Assessment and Spatial Planning" 
                            },
                            subject: {
                                spanish: ["Desarrollo Urbano"], 
                                english: ["Urban Development"]
                            },
                            institution: "Gobierno Regional de Moquegua y ESEA, Universidad Nacional Jorge Basadre Grohmann",
                            start: "2022-05-10",
                            end: "2022-06-12",
                            date: "2022-06-12",
                            date_label: { spanish: "Finalización", english: "Completion" },
                            hours: 60,
                            hour_type: { spanish: "académicas", english: "academic" },
                            duration: null,
                            description: { spanish: "Certificado de asistencia.", english: "Certificate of attendance." }
                        },
                        {
                            id: 2,
                            course_type: "course",
                            name: { spanish: "Cartography", english: "Cartography" },
                            subject: { 
                                spanish: ["GIS"], 
                                english: ["GIS"] 
                            },
                            institution: "Esri MOOC",
                            start: null,
                            end: null,
                            date: "2021-03-15",
                            date_label: { spanish: "Finalización", english: "Completion" },
                            hours: null,
                            hour_type: null,
                            duration: { spanish: "6 semanas", english: "6 weeks" },
                            description: null
                        },
                        {
                            id: 1,
                            course_type: "course",
                            name: { 
                                spanish: "QGIS Completo", 
                                english: "Complete QGIS" 
                            },
                            subject: { 
                                spanish: ["GIS"], 
                                english: ["GIS"] 
                            },
                            institution: "MasterGIS",
                            start: null,
                            end: null,
                            date: "2020-01-09",
                            date_label: { spanish: "Fecha del certificado", english: "Certificate date" },
                            hours: 180,
                            hour_type: { spanish: "lectivas", english: "instructional" },
                            duration: null,
                            description: null
                        }
                    ],

                    postgraduated: {
                        id: 1,
                        state: { spanish: 'En planificación', english: "Planned" },
                        level: { spanish: 'Maestría', english: "Master's degree" },
                        university: 'Edinburgh University',
                        specialization: { spanish: 'Geo-Information Science and Earth Observation', english: "Geo-Information Science and Earth Observation" },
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
            sect: { spanish: "Áreas Naturales Protegidas", english: "Protected natural areas" },
            company: "Autoridad Municipal de los Pantanos de Villa PROHVILLA",
            institution_type: "public",
            mode: { spanish: "Presencial", english: "On-site" },
            summary: { spanish: "Investigación del comportamiento del Ostrero Americano (Haematopus palliatus) ante impactos antropogénicos en el circuito Marvilla de los Pantanos de Villa. Apoyo en monitoreos biológicos, ambientales e hidrológicos y elaboración de mapas en ArcGIS Pro, además de georreferenciación de puntos de muestreo de calidad ambiental para informes técnicos.", english: "Researched the behaviour of the American oystercatcher (Haematopus palliatus) in response to human impacts in the Marvilla circuit at Pantanos de Villa. Supported biological, environmental and hydrological monitoring, created ArcGIS Pro maps and georeferenced environmental-quality sampling points for technical reports." },
            job: { spanish: "Pasante", english: "Intern" },
            level: { spanish: "Practicante", english: "Intern" },
            start: "2020-01-03",
            end: "2020-04-02",
            skills: { spanish: ["ArcGIS Pro","Investigación Científica", "Gestión Pública"], english: ["ArcGIS Pro","Scientific research","Public administration"] }
        },
	    {
            id: 2,
            department: "Piura",
            province: ["Paita"],
            sect: { spanish: "Drenaje Pluvial", english: "Stormwater drainage" },
            company: "CISPDR Corporation Sucursal del Perú",
            institution_type: "private",
            mode: { spanish: "Presencial", english: "On-site" },
            summary: { spanish: "Proyecto a Nivel de Perfil de Ampliación y Mejoramiento del Drenaje Pluvial de la ciudad de Paita. Apoyo en la elaboración de informes y mapas EVAR por inundación, análisis hidrológico mediante Python, adecuación de información para el modelamiento de inundaciones en Iber y análisis de alternativas de infraestructura de drenaje pluvial.", english: "Supported the preliminary project for the expansion and improvement of stormwater drainage in Paita, including flood risk reports and maps, hydrological analysis in Python, preparation of data for flood modelling in Iber, and analysis of drainage infrastructure alternatives." },
            job: { spanish: "Analista en Sistemas de Información Geográfica", english: "Geographic Information Systems Analyst" },
            level: { spanish: "Analista", english: "Analyst" },
            start: "2021-09-22",
            end: "2022-04-07",
            skills: { spanish: ["GIS", "QGIS", "Python", "Hidrología", "Modelamiento de Inundaciones", "Iber", "EVAR"], english: ["GIS","QGIS","Python","Hydrology","Flood modelling","Iber","EVAR"] }
        },
        {
            id: 3,
            department: "Lima",
            province: ["Lima"],
            sect: { spanish: "Telecomunicaciones", english: "Telecommunications" },
            company: "Cobra Peru S.A.",
            institution_type: "private",
            mode: { spanish: "Remoto", english: "Remote" },
            summary: { spanish: "Coordinación de la asignación de acometidas de Cajas Terminales Ópticas (CTO) mediante productos de Esri Apps, optimizando la distribución de carga por caja. Limpieza de información cartográfica de lotización y asignación de nomenclatura para la cartografía base.", english: "Coordinated the allocation of connections to optical terminal boxes using Esri Apps, optimising load distribution. Cleaned plot mapping data and assigned nomenclature for the base map." },
            job: { spanish: "Coordinador SIG", english: "GIS Coordinator" },
            level: { spanish: "Coordinador", english: "Coordinator" },
            start: "2022-07-08",
            end: "2023-09-30",
            skills: { spanish: ["GIS", "Esri Apps", "Cartografía", "Gestión de Datos", "Coordinación"], english: ["GIS","Esri Apps","Cartography","Data management","Coordination"] }
        },
        {
            id: 4,
            department: "Cusco",
            province: ["Cusco"],
            sect: { spanish: "Drenaje Pluvial", english: "Stormwater drainage" },
            company: "Segconsult E.I.R.L.",
            institution_type: "private",
            mode: { spanish: "Presencial", english: "On-site" },
            summary: { spanish: "Responsable del área de Catastro Pluvial para el levantamiento de información alfanumérica en campo correspondiente a los entregables 03, 04 y 05 del Catastro Físico de Drenaje Pluvial de la ciudad del Cusco. Dirección de técnicos GIS/CAD para la migración y adecuación de información CAD a GIS mediante QGIS. Apoyo en el diseño de la base de datos PostgreSQL y planificación de cuadrillas de campo para el levantamiento de infraestructura de drenaje pluvial mediante la plataforma PUCCU.", english: "Led the stormwater inventory field survey for deliverables 03, 04 and 05 of the Cusco stormwater drainage inventory. Directed GIS/CAD technicians migrating CAD data to GIS with QGIS; supported PostgreSQL database design and planned field teams surveying drainage infrastructure with PUCCU." },
            job: { spanish: "Coordinador Técnico GIS/CAD", english: "GIS/CAD Technical Coordinator" },
            level: { spanish: "Coordinador", english: "Coordinator" },
            start: "2023-02-14",
            end: "2023-09-30",
            skills: { spanish: ["GIS", "CAD", "QGIS", "PostgreSQL", "Catastro Pluvial", "Gestión de Equipos", "Trabajo de Campo"], english: ["GIS","CAD","QGIS","PostgreSQL","Stormwater asset inventory","Team management","Fieldwork"] }
        },
        {
            id: 5,
            department: "Cusco",
            province: ["Cusco"],
            sect: { spanish: "Drenaje Pluvial", english: "Stormwater drainage" },
            company: "Consorcio Internacional Catastros",
            institution_type: "private",
            mode: { spanish: "Presencial", english: "On-site" },
            summary: { spanish: "Responsable del área de Catastro Pluvial para el levantamiento de información alfanumérica en campo correspondiente a los entregables 05, 06 y 07 del Catastro Físico de Drenaje Pluvial de la ciudad del Cusco. Capacitación para la transferencia de información a la Municipalidad Provincial del Cusco y elaboración de presentaciones ejecutivas para el reporte de avances, incluyendo modelamiento espacio-temporal e identificación de aspectos relevantes del servicio.", english: "Led the stormwater inventory field survey for deliverables 05, 06 and 07 of the Cusco stormwater drainage inventory. Provided training for transferring information to Cusco Provincial Municipality and prepared executive progress reports, including spatiotemporal modelling." },
            job: { spanish: "Coordinador GIS/CAD", english: "GIS/CAD Coordinator" },
            level: { spanish: "Coordinador", english: "Coordinator" },
            start: "2023-10-02",
            end: "2024-01-20",
            skills: { spanish: ["GIS", "CAD", "Catastro Pluvial", "Trabajo de Campo", "Capacitación", "Presentaciones Ejecutivas"], english: ["GIS","CAD","Stormwater asset inventory","Fieldwork","Training","Executive presentations"] }
        },
        {
            id: 6,
            department: "Lambayeque",
            province: ["Chiclayo"],
            sect: { spanish: "Saneamiento de Agua y Desagüe", english: "Water and wastewater" },
            company: "Epsel S.A.",
            institution_type: "public",
            mode: { spanish: "Presencial", english: "On-site" },
            summary: { spanish: "Apoyo a la supervisión del servicio de actualización del Catastro Comercial de EPS en Lambayeque mediante revisión de entregables, salidas de campo y análisis de datos en PostgreSQL. Coordinación con las áreas involucradas para la integración del catastro técnico y comercial, contribuyendo al diseño del modelo de datos para una plataforma GIS. Coordinación con el proveedor y la supervisión para el cumplimiento de los términos de referencia.", english: "Supported supervision of the water utility commercial records update in Lambayeque through deliverable reviews, field visits and PostgreSQL analysis. Coordinated technical and commercial records integration, contributed to the GIS data model and liaised with the supplier and supervisors on the terms of reference." },
            job: { spanish: "Contrato por Servicios Específicos", english: "Specific Services Contract" },
            level: { spanish: "Analista", english: "Analyst" },
            start: "2024-07-05",
            end: "2024-12-31",
            skills: { spanish: ["GIS", "PostgreSQL", "Catastro", "Análisis de Datos", "Supervisión", "Gestión de Entregables", "Trabajo de Campo"], english: ["GIS","PostgreSQL","Land records","Data analysis","Supervision","Deliverables management","Fieldwork"] }
        },
        {
            id: 7,
            department: "Lima",
            province: ["Lima"],
            sect: { spanish: "Inmobiliario", english: "Property development" },
            company: "Los Portales S.A.",
            institution_type: "private",
            mode: { spanish: "Presencial", english: "On-site" },
            summary: { spanish: "Desarrollo de una plataforma GIS mediante JavaScript, HTML, CSS y PostgreSQL para la prospección de terrenos y seguimiento de procesos hasta la compraventa, integrando información de diferentes áreas. Planificación de proyectos inmobiliarios de Habilitación Urbana mediante análisis registral y cartográfico en QGIS. Coordinación con gerencias para la centralización de información y desarrollo de soluciones vinculadas a Obras por Impuestos, zonificación, plan vial, afectaciones de terrenos y duplicidad de partidas.", english: "Developed a GIS platform using JavaScript, HTML, CSS and PostgreSQL for land prospecting and tracking transactions, integrating information from different teams. Planned urban development projects using land registry and mapping analysis in QGIS, and coordinated solutions for public works, zoning, roads and land records." },
            job: { spanish: "Analista GIS", english: "GIS Analyst" },
            level: { spanish: "Analista", english: "Analyst" },
            start: "2025-01-02",
            end: null,
            skills: { spanish: ["GIS", "JavaScript", "HTML", "CSS", "PostgreSQL", "QGIS", "Desarrollo Web", "Catastro", "Análisis Registral", "Desarrollo Inmobiliario", "Automatización"], english: ["GIS","JavaScript","HTML","CSS","PostgreSQL","QGIS","Web development","Land records","Land registry analysis","Property development","Automation"] }
        }
    ],

    competencies: {
        technical: [
            {
                category: { spanish: "GIS y Teledetección", english: "GIS and Remote Sensing" },
                skills: { spanish: ["ArcGIS Pro", "QGIS", "Google Earth Engine"], english: ["ArcGIS Pro","QGIS","Google Earth Engine"] }
            },
            {
                category: { spanish: "Base de Datos", english: "Database" },
                skills: { spanish: ["PostgreSQL", "PostGIS"], english: ["PostgreSQL","PostGIS"] }
            },
            {
                category: { spanish: "Dibujo Técnico", english: "Technical Drawing" },
                skills: { spanish: ["AutoCAD Civil 3D"], english: ["AutoCAD Civil 3D"] }
            },
            {
                category: { spanish: "Desarrollo Web", english: "Web development" },
                skills: { spanish: ["JavaScript", "HTML", "CSS"], english: ["JavaScript","HTML","CSS"] }
            },
            {
                category: { spanish: "Análisis de Datos", english: "Data analysis" },
                skills: { spanish: ["Power BI", "Python", "R"], english: ["Power BI","Python","R"] }
            },
            {
                category: { spanish: "Fotogrametría", english: "Photogrammetry" },
                skills: { spanish: ["Agisoft Metashape"], english: ["Agisoft Metashape"] }
            }
        ],

        soft: { spanish: [
            "Comunicación efectiva y coordinación en equipos multidisciplinarios",
            "Resolución de problemas y orientación a resultados",
            "Adaptabilidad y aprendizaje continuo"
        ], english: ["Effective communication and coordination in multidisciplinary teams","Problem solving and results orientation","Adaptability and continuous learning"] }
    },

    certifications: [
        {
            id: 1,
            name: { spanish: "Acreditación para Operador Piloto de RPAS", english: "RPAS Pilot Operator Accreditation" },
            institution: "Ministerio de Transportes y Comunicaciones",
            type: { spanish: "Acreditación", english: "Accreditation" },
            date: "2022-05-17"
        }
    ],

    achievements: [
        {
            id: 1,
            title: { spanish: "1er Puesto en la Mapatón 2021", english: "First Place in Mapatón 2021" },
            category: { spanish: "Desarrollo de Aplicaciones para la Automatización de Procesos", english: "Application Development for Process Automation" },
            institution: "Agencia Espacial del Perú (CONIDA) & AmeriGEO",
            year: 2021,
            date: "2021-07-02"
        }
    ],

    languages: [
        {
            id: 1,
            language: { spanish: "Inglés", english: "English" },
            level: { spanish: "Avanzado", english: "Advanced" },
            institution: "Centro de Idiomas de la Facultad de Letras de la UNMSM"
        }
    ]
};
