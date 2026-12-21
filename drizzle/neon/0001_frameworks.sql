-- Marcos de referencia del pensum y sus áreas (solo el primer nivel del
-- árbol). Título oficial en inglés; nombre en español de
-- src/curriculum/mapa/ontologia.yaml. Unidades, temas, horas y resultados
-- se cargan aparte.
INSERT INTO "frameworks"."framework" ("id", "name", "publisher", "version") VALUES
	('cs2023', 'Computer Science Curricula 2023', 'ACM/IEEE-CS/AAAI', '2023'),
	('swebok-v4.0a', 'Guide to the Software Engineering Body of Knowledge', 'IEEE Computer Society', '4.0a');
--> statement-breakpoint
INSERT INTO "frameworks"."node" ("framework_id", "code", "parent_code", "kind", "title", "title_es", "position") VALUES
	('cs2023', 'AI', NULL, 'area', 'Artificial Intelligence', 'Inteligencia artificial', 1),
	('cs2023', 'AL', NULL, 'area', 'Algorithmic Foundations', 'Fundamentos algorítmicos', 2),
	('cs2023', 'AR', NULL, 'area', 'Architecture and Organization', 'Arquitectura y organización', 3),
	('cs2023', 'DM', NULL, 'area', 'Data Management', 'Gestión de datos', 4),
	('cs2023', 'FPL', NULL, 'area', 'Foundations of Programming Languages', 'Fundamentos de lenguajes', 5),
	('cs2023', 'GIT', NULL, 'area', 'Graphics and Interactive Techniques', 'Gráficos y tecnologías interactivas', 6),
	('cs2023', 'HCI', NULL, 'area', 'Human-Computer Interaction', 'Interacción humano-computadora', 7),
	('cs2023', 'MSF', NULL, 'area', 'Mathematical and Statistical Foundations', 'Fundamentos matemáticos', 8),
	('cs2023', 'NC', NULL, 'area', 'Networking and Communication', 'Redes y comunicación', 9),
	('cs2023', 'OS', NULL, 'area', 'Operating Systems', 'Sistemas operativos', 10),
	('cs2023', 'PDC', NULL, 'area', 'Parallel and Distributed Computing', 'Computación paralela y distribuida', 11),
	('cs2023', 'SDF', NULL, 'area', 'Software Development Fundamentals', 'Fundamentos de desarrollo de software', 12),
	('cs2023', 'SE', NULL, 'area', 'Software Engineering', 'Ingeniería de software', 13),
	('cs2023', 'SEC', NULL, 'area', 'Security', 'Seguridad', 14),
	('cs2023', 'SEP', NULL, 'area', 'Society, Ethics, and the Profession', 'Sociedad, ética y profesionalismo', 15),
	('cs2023', 'SF', NULL, 'area', 'Systems Fundamentals', 'Fundamentos de sistemas', 16),
	('cs2023', 'SPD', NULL, 'area', 'Specialized Platform Development', 'Desarrollo por plataformas específicas', 17),
	('swebok-v4.0a', 'REQ', NULL, 'area', 'Software Requirements', 'Requisitos', 1),
	('swebok-v4.0a', 'ARC', NULL, 'area', 'Software Architecture', 'Arquitectura', 2),
	('swebok-v4.0a', 'DES', NULL, 'area', 'Software Design', 'Diseño', 3),
	('swebok-v4.0a', 'CON', NULL, 'area', 'Software Construction', 'Construcción', 4),
	('swebok-v4.0a', 'TST', NULL, 'area', 'Software Testing', 'Pruebas', 5),
	('swebok-v4.0a', 'OPS', NULL, 'area', 'Software Engineering Operations', 'Operaciones', 6),
	('swebok-v4.0a', 'MNT', NULL, 'area', 'Software Maintenance', 'Mantenimiento', 7),
	('swebok-v4.0a', 'CFG', NULL, 'area', 'Software Configuration Management', 'Gestión de configuración', 8),
	('swebok-v4.0a', 'MGT', NULL, 'area', 'Software Engineering Management', 'Gestión de ingeniería', 9),
	('swebok-v4.0a', 'PRC', NULL, 'area', 'Software Engineering Process', 'Procesos', 10),
	('swebok-v4.0a', 'MOD', NULL, 'area', 'Software Engineering Models and Methods', 'Modelos y métodos', 11),
	('swebok-v4.0a', 'QLT', NULL, 'area', 'Software Quality', 'Calidad', 12),
	('swebok-v4.0a', 'SEC', NULL, 'area', 'Software Security', 'Seguridad', 13),
	('swebok-v4.0a', 'PRO', NULL, 'area', 'Software Engineering Professional Practice', 'Práctica profesional', 14),
	('swebok-v4.0a', 'ECO', NULL, 'area', 'Software Engineering Economics', 'Economía', 15),
	('swebok-v4.0a', 'FC', NULL, 'area', 'Computing Foundations', 'Fundamentos de computación', 16),
	('swebok-v4.0a', 'FM', NULL, 'area', 'Mathematical Foundations', 'Fundamentos matemáticos', 17),
	('swebok-v4.0a', 'FE', NULL, 'area', 'Engineering Foundations', 'Fundamentos de ingeniería', 18);
