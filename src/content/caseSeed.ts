/** The police case file: schema and evidence for the night of 14 November 2026. */
export const CASE_SEED_SQL = `
CREATE TABLE personas (
  id       INTEGER PRIMARY KEY,
  nombre   TEXT NOT NULL,
  apellido TEXT NOT NULL,
  rol      TEXT NOT NULL,
  edad     INTEGER NOT NULL
);

CREATE TABLE lugares (
  id     INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  planta INTEGER NOT NULL,
  tipo   TEXT NOT NULL
);

CREATE TABLE accesos (
  id         INTEGER PRIMARY KEY,
  persona_id INTEGER NOT NULL REFERENCES personas(id),
  lugar_id   INTEGER NOT NULL REFERENCES lugares(id),
  momento    TEXT NOT NULL
);

CREATE TABLE llamadas (
  id           INTEGER PRIMARY KEY,
  emisor_id    INTEGER NOT NULL REFERENCES personas(id),
  receptor_id  INTEGER NOT NULL REFERENCES personas(id),
  momento      TEXT NOT NULL,
  duracion_seg INTEGER NOT NULL
);

CREATE TABLE empresas (
  id             INTEGER PRIMARY KEY,
  nombre         TEXT NOT NULL,
  propietario_id INTEGER REFERENCES personas(id),
  sector         TEXT NOT NULL
);

CREATE TABLE transferencias (
  id         INTEGER PRIMARY KEY,
  empresa_id INTEGER NOT NULL REFERENCES empresas(id),
  importe    INTEGER NOT NULL,
  fecha      TEXT NOT NULL,
  concepto   TEXT NOT NULL
);

CREATE TABLE vehiculos (
  id         INTEGER PRIMARY KEY,
  persona_id INTEGER NOT NULL REFERENCES personas(id),
  matricula  TEXT NOT NULL UNIQUE,
  marca      TEXT NOT NULL,
  color      TEXT NOT NULL
);

CREATE TABLE lecturas_matricula (
  id        INTEGER PRIMARY KEY,
  matricula TEXT NOT NULL,
  sentido   TEXT NOT NULL CHECK (sentido IN ('entrada', 'salida')),
  momento   TEXT NOT NULL
);

CREATE TABLE testimonios (
  id          INTEGER PRIMARY KEY,
  persona_id  INTEGER NOT NULL REFERENCES personas(id),
  declaracion TEXT NOT NULL
);

INSERT INTO personas (id, nombre, apellido, rol, edad) VALUES
  (1,  'Julián',  'Ferrer',   'Propietario',       61),
  (2,  'Marina',  'Quiroga',  'Esposa',            54),
  (3,  'Rodrigo', 'Salas',    'Gerente',           47),
  (4,  'Elena',   'Vidal',    'Contable',          39),
  (5,  'Tomás',   'Ibarra',   'Jefe de seguridad', 50),
  (6,  'Carla',   'Núñez',    'Chef',              35),
  (7,  'Dante',   'Roca',     'Socio inversor',    58),
  (8,  'Lucía',   'Paredes',  'Recepcionista',     28),
  (9,  'Gaspar',  'Leal',     'Camarero',          31),
  (10, 'Irene',   'Solís',    'Periodista',        44),
  (11, 'Valeria', 'Mora',     'Abogada',           42);

INSERT INTO lugares (id, nombre, planta, tipo) VALUES
  (1,  'Vestíbulo',          0,  'Común'),
  (2,  'Salón Cristal',      1,  'Evento'),
  (3,  'Cocina',             0,  'Servicio'),
  (4,  'Garaje Subterráneo', -2, 'Parking'),
  (5,  'Sala de Seguridad',  -1, 'Seguridad'),
  (6,  'Despacho Ático',     12, 'Despacho'),
  (7,  'Ascensor Privado',   12, 'Acceso'),
  (8,  'Terraza',            2,  'Común'),
  (9,  'Contabilidad',       3,  'Oficina'),
  (10, 'Bar Mirador',        1,  'Común');

INSERT INTO accesos (persona_id, lugar_id, momento) VALUES
  -- 13 de noviembre: la víspera
  (3, 6,  '2026-11-13 22:10:00'),
  (5, 5,  '2026-11-13 08:00:00'),
  -- Julián (víctima)
  (1, 1,  '2026-11-14 21:50:00'),
  (1, 7,  '2026-11-14 22:29:30'),
  (1, 6,  '2026-11-14 22:30:10'),
  -- Marina
  (2, 2,  '2026-11-14 21:55:00'),
  (2, 7,  '2026-11-14 22:54:20'),
  (2, 6,  '2026-11-14 22:55:20'),
  (2, 8,  '2026-11-14 23:20:00'),
  -- Rodrigo
  (3, 2,  '2026-11-14 22:05:00'),
  (3, 7,  '2026-11-14 22:39:30'),
  (3, 6,  '2026-11-14 22:40:05'),
  (3, 6,  '2026-11-14 23:05:30'),
  (3, 1,  '2026-11-14 23:09:00'),
  -- Elena: sin registros entre las 21:40 y las 23:50
  (4, 9,  '2026-11-14 18:30:00'),
  (4, 1,  '2026-11-14 20:15:00'),
  (4, 2,  '2026-11-14 21:40:00'),
  (4, 1,  '2026-11-14 23:50:00'),
  -- Tomás
  (5, 5,  '2026-11-14 22:35:00'),
  (5, 7,  '2026-11-14 23:11:30'),
  (5, 6,  '2026-11-14 23:12:05'),
  (5, 4,  '2026-11-14 23:12:40'),
  (5, 5,  '2026-11-14 23:45:00'),
  -- Carla
  (6, 3,  '2026-11-14 21:30:00'),
  (6, 3,  '2026-11-14 22:50:00'),
  (6, 3,  '2026-11-14 23:20:00'),
  -- Dante
  (7, 6,  '2026-11-14 21:45:00'),
  (7, 6,  '2026-11-14 21:58:00'),
  (7, 2,  '2026-11-14 22:10:00'),
  (7, 10, '2026-11-14 23:00:10'),
  (7, 10, '2026-11-14 23:25:00'),
  -- Lucía
  (8, 1,  '2026-11-14 22:00:00'),
  (8, 1,  '2026-11-14 22:45:00'),
  (8, 1,  '2026-11-14 23:20:00'),
  (8, 1,  '2026-11-14 23:40:00'),
  -- Gaspar
  (9, 10, '2026-11-14 22:00:00'),
  (9, 10, '2026-11-14 22:40:00'),
  (9, 10, '2026-11-14 23:10:00'),
  (9, 7,  '2026-11-14 23:37:30'),
  (9, 6,  '2026-11-14 23:38:30'),
  -- Irene: sin registros entre las 21:50 y las 23:45
  (10, 2, '2026-11-14 21:50:00'),
  (10, 1, '2026-11-14 23:45:00'),
  -- Valeria
  (11, 2, '2026-11-14 22:50:00'),
  (11, 2, '2026-11-14 23:15:00');

INSERT INTO llamadas (emisor_id, receptor_id, momento, duracion_seg) VALUES
  (11, 1, '2026-11-13 11:00:00', 600),
  (7,  1, '2026-11-14 21:30:00', 310),
  (4,  7, '2026-11-14 22:30:00', 80),
  (4,  1, '2026-11-14 22:48:00', 140),
  (2,  1, '2026-11-14 22:52:10', 30),
  (3,  1, '2026-11-14 23:00:40', 200),
  (4,  1, '2026-11-14 23:06:00', 15),
  (10, 1, '2026-11-14 23:20:00', 0),
  (3,  11,'2026-11-14 23:15:00', 45);

INSERT INTO empresas (id, nombre, propietario_id, sector) VALUES
  (1, 'Suministros Levante SL',      NULL, 'Proveedor'),
  (2, 'Bodegas del Sur',             NULL, 'Proveedor'),
  (3, 'Consultoría Aurora SL',       4,    'Consultoría'),
  (4, 'Inversiones Roca SL',         7,    'Inversión'),
  (5, 'Limpiezas Brillo SL',         NULL, 'Servicios'),
  (6, 'Seguridad Ibarra Servicios',  5,    'Seguridad');

INSERT INTO transferencias (empresa_id, importe, fecha, concepto) VALUES
  (1, 14000, '2026-03-05', 'Suministros de cocina'),
  (1, 15500, '2026-05-11', 'Suministros de cocina'),
  (1, 13200, '2026-07-09', 'Suministros de cocina'),
  (1,  9800, '2026-09-14', 'Suministros de cocina'),
  (2, 22000, '2026-04-02', 'Vino de la casa'),
  (2, 18000, '2026-06-20', 'Vino de la casa'),
  (2, 21000, '2026-10-01', 'Vino de la casa'),
  (3, 30000, '2026-02-10', 'Consultoría estratégica'),
  (3, 45000, '2026-05-22', 'Consultoría estratégica'),
  (3, 38000, '2026-08-03', 'Consultoría estratégica'),
  (3, 41000, '2026-10-30', 'Consultoría estratégica'),
  (4, 70000, '2026-06-15', 'Dividendos acordados en contrato'),
  (5,  9000, '2026-08-25', 'Limpieza de habitaciones'),
  (6, 14000, '2026-04-18', 'Servicio de vigilancia'),
  (6, 14000, '2026-10-18', 'Servicio de vigilancia');

INSERT INTO vehiculos (persona_id, matricula, marca, color) VALUES
  (7,  'DRC-0007', 'Mercedes', 'negro'),
  (2,  'MQ-5500',  'Volvo',    'blanco'),
  (3,  'MJK-9910', 'Audi',     'azul'),
  (4,  'GXH-4021', 'Seat',     'gris'),
  (11, 'PLM-7711', 'Renault',  'gris'),
  (5,  'TIB-1234', 'Toyota',   'negro'),
  (10, 'ISO-3321', 'Fiat',     'rojo');

INSERT INTO lecturas_matricula (matricula, sentido, momento) VALUES
  ('DRC-0007', 'entrada', '2026-11-13 20:00:00'),
  ('DRC-0007', 'salida',  '2026-11-13 23:00:00'),
  ('DRC-0007', 'entrada', '2026-11-14 21:30:00'),
  ('MQ-5500',  'entrada', '2026-11-14 20:50:00'),
  ('MJK-9910', 'entrada', '2026-11-14 19:05:00'),
  ('PLM-7711', 'entrada', '2026-11-14 19:20:00'),
  ('PLM-7711', 'salida',  '2026-11-14 22:30:00'),
  ('GXH-4021', 'entrada', '2026-11-14 22:41:00'),
  ('GXH-4021', 'salida',  '2026-11-14 23:33:00');

INSERT INTO testimonios (persona_id, declaracion) VALUES
  (8,  'Hacia las 23:10 vi a alguien con gorra subir al ascensor privado. Pensé que era del servicio de seguridad.'),
  (9,  'Serví copas en el Bar Mirador toda la noche. Dante Roca no se movió de la barra desde las 23:00.'),
  (5,  'A las 23:12 estaba en el garaje revisando una alarma. Nadie me dio permiso para subir al ático, y mi tarjeta no sale de mi cartera.'),
  (6,  'No salí de la cocina. Esa noche teníamos doscientos cubiertos.'),
  (2,  'Discutí con Julián por el testamento, pero después me fui a la terraza a calmarme.'),
  (4,  'Estuve en contabilidad cerrando balances. No vi nada raro y no tengo nada que ver con esto.'),
  (10, 'Salí a fumar y vi entrar un utilitario gris al garaje, sobre las diez y cuarenta.'),
  (11, 'Julián me dijo que mañana despediría a alguien del departamento de finanzas.'),
  (3,  'Subí al ático a comentar la gala. Julián estaba vivo y furioso a las 23:05.'),
  (7,  'Hace años que no subo al ático. Esa noche solo bebí y hablé con inversores.');
`;
