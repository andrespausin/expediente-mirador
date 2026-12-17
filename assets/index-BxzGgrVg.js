(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var e=`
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
`,t=[`aprendiz`,`detective`,`comisario`],n=100,r=20,i=3,a=30,o=25,s={aprendiz:.5,detective:1,comisario:1.5},c={aprendiz:{enabled:!0,penalties:[0,0,0]},detective:{enabled:!0,penalties:[10,20,35]},comisario:{enabled:!1,penalties:[]}},l=e=>c[e];function u(e){let t=Math.min(e.failedAttempts*i,a),c=n-function(e,t){return l(e).penalties.slice(0,t).reduce((e,t)=>e+t,0)}(e.mode,e.hintsUsed)-t,u=e.techniqueBonus?o:0;return Math.round((Math.max(r,c)+u)*s[e.mode])}var d=[[900,`Comisario`],[500,`Inspector`],[200,`Agente`],[0,`Novato`]];function f(e){return d.find(([t])=>e>=t)[1]}var p=`expediente-mirador:progress:v1`,m=()=>({solved:!1,failedAttempts:0,hintsUsed:0,score:0}),h=(e=`detective`)=>({mode:e,chapters:{},accusation:null});function g(e,t,n){let r=e.chapters[t]??m();return{...e,chapters:{...e.chapters,[t]:n(r)}}}var ee=(e,t)=>g(e,t,e=>({...e,failedAttempts:e.failedAttempts+1})),te=(e,t,n)=>g(e,t,e=>({...e,hintsUsed:Math.max(e.hintsUsed,n)})),ne=(e,t,n)=>g(e,t,e=>({...e,solved:!0,score:Math.max(e.score,n)})),re=(e,t)=>({...e,mode:t}),ie=(e,t)=>({...e,accusation:t}),_=e=>Object.values(e.chapters),v=e=>_(e).reduce((e,t)=>e+(t.solved?t.score:0),0),y=e=>_(e).filter(e=>e.solved).length;function b(e,t,n){let r=t.indexOf(n);return r===-1?!1:r===0||e.chapters[t[r-1]]?.solved===!0}var ae=e=>JSON.stringify(e),x=e=>typeof e==`object`&&!!e&&!Array.isArray(e);function oe(e){return x(e)&&typeof e.solved==`boolean`&&typeof e.failedAttempts==`number`&&typeof e.hintsUsed==`number`&&typeof e.score==`number`}function se(e){try{let n=JSON.parse(e);if(!x(n)||!t.includes(n.mode)||!x(n.chapters))return h();let r=n.chapters;if(!Object.values(r).every(oe))return h();let i=typeof n.accusation==`string`?n.accusation:null;return{mode:n.mode,chapters:r,accusation:i}}catch{return h()}}var ce=class{storage;constructor(e){this.storage=e}load(){try{let e=this.storage.getItem(p);return e===null?h():se(e)}catch{return h()}}save(e){try{this.storage.setItem(p,ae(e))}catch{}}},le=4e3,ue=`La consulta tardó demasiado y se canceló. Suele pasar al unir tablas sin condición ON (producto cartesiano): revisa tus JOIN.`,de=class{createWorker;timeoutMs;worker;nextRequestId=1;nextSessionId=1;pending=new Map;recipes=new Map;constructor(e,t=le){this.createWorker=e,this.timeoutMs=t,this.worker=this.spawn()}async openSession(e={}){let t=this.nextSessionId++;return await this.send({type:`open`,sessionId:t,options:e}),this.recipes.set(t,e),{run:e=>this.run(t,e),snapshot:()=>this.send({type:`snapshot`,sessionId:t}),dispose:()=>{this.recipes.delete(t),this.send({type:`dispose`,sessionId:t}).catch(()=>void 0)}}}async run(e,t){try{return await this.send({type:`run`,sessionId:e,sql:t},this.timeoutMs)}catch(e){return e instanceof et?(await this.restart(),{ok:!1,error:ue}):{ok:!1,error:e instanceof Error?e.message:String(e)}}}send(e,t){let n=this.nextRequestId++;return new Promise((r,i)=>{let a=t===void 0?void 0:setTimeout(()=>{this.pending.delete(n),i(new et)},t);this.pending.set(n,{resolve:e=>(clearTimeout(a),r(e)),reject:e=>(clearTimeout(a),i(e))}),this.worker.postMessage({...e,id:n})})}spawn(){let e=this.createWorker();return e.onmessage=e=>{let t=this.pending.get(e.data.id);t&&(this.pending.delete(e.data.id),`failure`in e.data?t.reject(Error(e.data.failure)):t.resolve(e.data.payload))},e}async restart(){this.worker.terminate();for(let e of this.pending.values())e.reject(Error(`El motor SQL se reinició.`));this.pending.clear(),this.worker=this.spawn();for(let[e,t]of this.recipes)await this.send({type:`open`,sessionId:e,options:t})}},et=class extends Error{},tt=class{repository;current;listeners=new Set;constructor(e){this.repository=e,this.current=e.load()}get state(){return this.current}update(e){return this.current=e(this.current),this.repository.save(this.current),this.listeners.forEach(e=>e(this.current)),this.current}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}},S={allowed:!0},C=e=>({allowed:!1,reason:e}),nt=new Set([`SELECT`,`WITH`]),rt=new Set([`CREATE`,`INSERT`,`UPDATE`,`DELETE`,`DROP`,`ALTER`,`REPLACE`,`SELECT`,`WITH`]),it=new Set([`'`,`"`,"`"]);function at(e){let t=[],n=``,r=0,i=()=>{n.trim()!==``&&t.push(n.trim()),n=``};for(;r<e.length;){let t=e[r],a=e[r+1];if(t===`-`&&a===`-`)r=ot(e,r,`
`);else if(t===`/`&&a===`*`)r=ot(e,r+2,`*/`)+2,n+=` `;else if(it.has(t)){let t=st(e,r);n+=e.slice(r,t+1),r=t+1}else t===`;`?(i(),r+=1):(n+=t,r+=1)}return i(),t}function ot(e,t,n){let r=e.indexOf(n,t);return r===-1?e.length:r}function st(e,t){let n=e[t],r=t+1;for(;r<e.length;)if(e[r]===n){if(e[r+1]===n)r+=2;else return r}else r+=1;return e.length-1}function ct(e){return(e.match(/^[A-Za-z]+/)?.[0]??``).toUpperCase()}function w(e){return/load_extension\s*\(/i.test(e)}function T(e){let t=at(e);return t.length===0?C(`Escribe una consulta antes de ejecutarla.`):t.length>1?C(`Ejecuta una sola consulta cada vez.`):nt.has(ct(t[0]))?w(t[0])?C(`Esa función no está permitida.`):S:C(`En la comisaría solo se consulta: empieza con SELECT (o WITH). Las pruebas no se tocan.`)}function E(e){let t=at(e);if(t.length===0)return C(`Escribe alguna sentencia SQL.`);for(let e of t){if(w(e))return C(`Esa función no está permitida.`);if(!rt.has(ct(e)))return C(`En el taller solo puedes usar CREATE, INSERT, UPDATE, DELETE, ALTER, DROP y SELECT.`)}return S}var lt=2;function ut(e){return e===null?`n:null`:typeof e==`number`?`num:${e.toFixed(lt)}`:typeof e==`string`?`txt:${e}`:`blob:${Array.from(e).join(`,`)}`}var D=e=>JSON.stringify(e.map(ut));function O(e){let t=new Map;for(let n of e)t.set(n,(t.get(n)??0)+1);return t}function k(e,t){let n=0;for(let[r,i]of e)n+=Math.max(0,i-(t.get(r)??0));return n}function dt(e,t,n){if(e.columns.length!==t.columns.length)return{match:!1,problem:`columns`,expected:t.columns.length,actual:e.columns.length};let r=e.rows.map(D),i=t.rows.map(D),a=O(r),o=O(i),s=k(o,a),c=k(a,o);return s>0||c>0?{match:!1,problem:`rows`,missing:s,extra:c}:n.ordered&&r.some((e,t)=>e!==i[t])?{match:!1,problem:`order`}:{match:!0}}var A=e=>`"${e.replaceAll(`"`,`""`)}"`;async function j(e,t){let n=await e.run(t);if(!n.ok)throw Error(n.error);return function(e){return e.rows.map(t=>Object.fromEntries(e.columns.map((e,n)=>[e,t[n]])))}(n.result)}async function en(e,t){let n=await j(e,`PRAGMA table_info(${A(t)})`);return{columns:n.map(e=>({name:String(e.name),type:String(e.type).toUpperCase(),notNull:e.notnull===1,primaryKey:Number(e.pk)>0})),primaryKey:n.filter(e=>Number(e.pk)>0).sort((e,t)=>Number(e.pk)-Number(t.pk)).map(e=>String(e.name))}}async function tn(e,t){return(await j(e,`PRAGMA foreign_key_list(${A(t)})`)).map(e=>({column:String(e.from),refTable:String(e.table),refColumn:String(e.to),onDelete:String(e.on_delete).toUpperCase()}))}async function nn(e,t){let n=(await j(e,`PRAGMA index_list(${A(t)})`)).filter(e=>e.unique===1&&e.origin!==`pk`),r=[];for(let t of n){let n=await j(e,`PRAGMA index_info(${A(String(t.name))})`);r.push(n.sort((e,t)=>Number(e.seqno)-Number(t.seqno)).map(e=>String(e.name)))}return r.sort((e,t)=>e.join(`,`).localeCompare(t.join(`,`)))}async function M(e){let t=await j(e,`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name`),n=[];for(let{name:r}of t){let t=String(r),{columns:i,primaryKey:a}=await en(e,t);n.push({name:t,columns:i,primaryKey:a,foreignKeys:await tn(e,t),uniqueKeys:await nn(e,t)})}return n}var N={passed:!0},P=e=>({passed:!1,detail:e}),F=(e,t)=>[...e].sort().join(`,`)===[...t].sort().join(`,`);function rn(e){switch(e.kind){case`table`:return`Existe la tabla «${e.table}»`;case`column`:{let t=[e.type,e.notNull?`NOT NULL`:``].filter(Boolean).join(` `);return`${e.table}.${e.column}${t?` es ${t}`:` existe`}`}case`primaryKey`:return`${e.table} tiene clave primaria (${e.columns.join(`, `)})`;case`foreignKey`:{let t=e.onDelete?` con ON DELETE ${e.onDelete}`:``;return`${e.table}.${e.column} referencia a ${e.refTable}(${e.refColumn})${t}`}case`unique`:return`${e.table}(${e.columns.join(`, `)}) es único`;case`query`:case`behavior`:return e.description}}var an=class{engine;constructor(e){this.engine=e}async evaluate(e,t){let n=E(t);if(!n.allowed)return{passed:!1,error:n.reason,checks:[]};let r=await this.engine.openSession({script:e.setupSql});try{let n=await r.run(t);if(!n.ok)return{passed:!1,error:n.error,checks:[]};let i=await M(r),a=[];for(let t of e.checks){let e=await this.runCheck(t,i,r);a.push({label:rn(t),...e})}return{passed:a.every(e=>e.passed),checks:a}}finally{r.dispose()}}async runCheck(e,t,n){return e.kind===`behavior`?this.runBehavior(e,n):e.kind===`query`?this.runQuery(e,n):on(e,t)}async runBehavior(e,t){let n=await this.engine.openSession({bytes:await t.snapshot()});try{let t=await n.run(e.script);return e.expect===`fails`?t.ok?P(`Esa operación debería haber sido rechazada y se aceptó.`):N:t.ok?N:P(`Debería funcionar, pero falla: ${t.error}`)}finally{n.dispose()}}async runQuery(e,t){let n=await t.run(e.sql);if(!n.ok)return P(n.error);let r={columns:n.result.columns,rows:e.expect};return dt(n.result,r,{ordered:!1}).match?N:P(`El contenido de las tablas no es el esperado.`)}};function on(e,t){let n=t.find(t=>t.name===e.table);if(!n)return P(`No encuentro la tabla «${e.table}».`);switch(e.kind){case`table`:return N;case`column`:return sn(e,n);case`primaryKey`:return F(n.primaryKey,e.columns)?N:P(`La clave primaria actual es (${n.primaryKey.join(`, `)||`ninguna`}).`);case`foreignKey`:{let t=n.foreignKeys.find(t=>t.column===e.column);return t?t.refTable!==e.refTable||t.refColumn.toLowerCase()!==e.refColumn.toLowerCase()?P(`Apunta a ${t.refTable}(${t.refColumn}) y debería apuntar a ${e.refTable}(${e.refColumn}).`):!e.onDelete||t.onDelete===e.onDelete?N:P(`ON DELETE actual: ${t.onDelete}.`):P(`«${e.column}» no es una clave foránea todavía.`)}case`unique`:return n.uniqueKeys.some(t=>F(t,e.columns))||F(n.primaryKey,e.columns)?N:P(`Falta la restricción UNIQUE.`)}}function sn(e,t){let n=t.columns.find(t=>t.name===e.column);return n?e.type&&n.type!==e.type?P(`Su tipo es ${n.type||`indefinido`} y debería ser ${e.type}.`):e.notNull&&!n.notNull&&!n.primaryKey?P(`Debería ser NOT NULL.`):N:P(`No encuentro la columna «${e.column}» en ${e.table}.`)}var cn=[`El resultado coincide aquí, pero cambia si los datos cambian: parece que has escrito los valores a mano.`,`Un buen detective escribe consultas que siguen funcionando con otros datos. Deduce la respuesta con SQL.`];function ln(e){if(e.match)return[];switch(e.problem){case`columns`:return[`Tu resultado tiene ${e.actual} columna(s) y el informe pide ${e.expected}.`];case`order`:return[`Las filas son las correctas, pero están en otro orden. Revisa el ORDER BY.`];case`rows`:return[e.missing>0?`Te falta(n) ${e.missing} fila(s) del resultado esperado.`:``,e.extra>0?`Sobra(n) ${e.extra} fila(s) que no deberían estar.`:``].filter(Boolean)}}var un=class{engine;caseBytes;realSession;twinSessions=new Map;constructor(e,t){this.engine=e,this.caseBytes=t}async evaluate(e,t){let n=T(t);if(!n.allowed)return{kind:`blocked`,reason:n.reason};let r=await this.compare(await this.real(),e,t);return r.kind===`error`||r.kind===`incorrect`?r:(await this.compare(await this.twin(e),e,t)).kind===`same`?{kind:`correct`,techniqueBonus:e.bonus?.pattern.test(t)??!1}:{kind:`hardcoded`,feedback:cn}}async compare(e,t,n){let[r,i]=[await this.read(e,n),await this.read(e,t.solution)];if(!r.ok)return{kind:`error`,message:r.message};if(!i.ok)throw Error(`Chapter ${t.id} has a broken solution: ${i.message}`);let a=dt(r.result,i.result,{ordered:t.ordered});return a.match?{kind:`same`}:{kind:`incorrect`,feedback:ln(a)}}async read(e,t){let n=await e.run(t);return n.ok?{ok:!0,result:n.result}:{ok:!1,message:n.error}}async real(){return this.realSession??=await this.engine.openSession({bytes:this.caseBytes,readOnly:!0}),this.realSession}async twin(e){let t=this.twinSessions.get(e.id);if(t)return t;let n=await this.engine.openSession({bytes:this.caseBytes,script:e.variantPatch,readOnly:!0});return this.twinSessions.set(e.id,n),n}};function I(e,t=null,...n){let r=document.createElement(e);for(let[e,n]of Object.entries(t??{}))n!==void 0&&n!==!1&&n!==null&&(e===`class`?r.className=String(n):e===`text`?r.textContent=String(n):e===`on`?dn(r,n):n===!0?r.setAttribute(e,``):r.setAttribute(e,String(n)));return L(r,n),r}function dn(e,t){for(let[n,r]of Object.entries(t))e.addEventListener(n,r)}function L(e,t){for(let n of t)n!==null&&n!==!1&&n!==void 0&&e.appendChild(typeof n==`object`?n:document.createTextNode(String(n)))}function R(e,...t){e.replaceChildren(),L(e,t)}var z=e=>I(`pre`,{class:`code`},I(`code`,{text:e})),B=[{id:`m1-primera-tabla`,number:1,title:`Tu primera tabla`,concept:`CREATE TABLE · tipos · PRIMARY KEY · NOT NULL`,lesson:[{kind:`text`,text:`Modelar datos es decidir qué tablas existen, qué columnas tiene cada una y qué reglas deben cumplir los datos. Una buena tabla describe una sola cosa: una prueba, una persona, un caso.`},{kind:`code`,sql:`CREATE TABLE sospechosos (
  id       INTEGER PRIMARY KEY,
  nombre   TEXT NOT NULL,
  edad     INTEGER,
  altura_m REAL
);`},{kind:`text`,text:`PRIMARY KEY identifica de forma única cada fila. NOT NULL obliga a rellenar el campo. Los tipos básicos de SQLite son INTEGER, REAL y TEXT; las fechas se guardan como TEXT con formato AAAA-MM-DD.`}],mission:`La comisaría necesita archivar las pruebas halladas. Crea la tabla pruebas con: id (INTEGER, clave primaria), descripcion (TEXT, obligatoria) y fecha_hallazgo (TEXT, opcional).`,starter:`-- Crea la tabla pruebas
CREATE TABLE pruebas (
  
);`,setupSql:``,checks:[{kind:`table`,table:`pruebas`},{kind:`column`,table:`pruebas`,column:`id`,type:`INTEGER`},{kind:`primaryKey`,table:`pruebas`,columns:[`id`]},{kind:`column`,table:`pruebas`,column:`descripcion`,type:`TEXT`,notNull:!0},{kind:`column`,table:`pruebas`,column:`fecha_hallazgo`,type:`TEXT`},{kind:`behavior`,description:`Una prueba sin descripción se rechaza`,script:`INSERT INTO pruebas (fecha_hallazgo) VALUES ('2026-11-14')`,expect:`fails`},{kind:`behavior`,description:`Una prueba completa se acepta`,script:`INSERT INTO pruebas (descripcion, fecha_hallazgo) VALUES ('Copa rota', '2026-11-14')`,expect:`succeeds`}],referenceSolution:`CREATE TABLE pruebas (
  id INTEGER PRIMARY KEY,
  descripcion TEXT NOT NULL,
  fecha_hallazgo TEXT
);`,hints:[`Una columna se declara así: nombre TIPO restricciones, separadas por comas.`,`id INTEGER PRIMARY KEY, descripcion TEXT NOT NULL, y fecha_hallazgo TEXT sin restricciones.`,`CREATE TABLE pruebas (id INTEGER PRIMARY KEY, descripcion TEXT NOT NULL, fecha_hallazgo TEXT);`],debrief:`Fíjate en cómo las pruebas de comportamiento comprobaron tu tabla: intentaron insertar datos malos y buenos. Una tabla bien modelada rechaza por sí sola los datos inválidos.`},{id:`m2-uno-a-muchos`,number:2,title:`Casos y pruebas`,concept:`Relación 1:N · FOREIGN KEY`,lesson:[{kind:`text`,text:`Un caso tiene muchas pruebas, pero cada prueba pertenece a un solo caso: es una relación uno a muchos (1:N). Se modela guardando en la tabla «muchos» una clave foránea que apunta a la clave primaria de la tabla «uno».`},{kind:`code`,sql:`CREATE TABLE autores (id INTEGER PRIMARY KEY, nombre TEXT NOT NULL);
CREATE TABLE libros (
  id INTEGER PRIMARY KEY,
  autor_id INTEGER NOT NULL REFERENCES autores(id),
  titulo TEXT NOT NULL
);`},{kind:`text`,text:`REFERENCES garantiza integridad referencial: no puedes crear un libro de un autor que no existe. NOT NULL en la clave foránea significa que cada libro debe tener autor.`}],mission:`Crea dos tablas. casos: id (INTEGER, clave primaria) y titulo (TEXT, obligatorio). pruebas: id (INTEGER, clave primaria), caso_id (INTEGER, obligatorio, referencia a casos(id)) y descripcion (TEXT, obligatoria).`,starter:`CREATE TABLE casos (
  
);

CREATE TABLE pruebas (
  
);`,setupSql:``,checks:[{kind:`table`,table:`casos`},{kind:`primaryKey`,table:`casos`,columns:[`id`]},{kind:`column`,table:`casos`,column:`titulo`,type:`TEXT`,notNull:!0},{kind:`table`,table:`pruebas`},{kind:`primaryKey`,table:`pruebas`,columns:[`id`]},{kind:`column`,table:`pruebas`,column:`caso_id`,type:`INTEGER`,notNull:!0},{kind:`foreignKey`,table:`pruebas`,column:`caso_id`,refTable:`casos`,refColumn:`id`},{kind:`column`,table:`pruebas`,column:`descripcion`,type:`TEXT`,notNull:!0},{kind:`behavior`,description:`Una prueba de un caso inexistente se rechaza`,script:`INSERT INTO pruebas (caso_id, descripcion) VALUES (99, 'Copa')`,expect:`fails`},{kind:`behavior`,description:`Una prueba sin caso se rechaza`,script:`INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (descripcion) VALUES ('Copa')`,expect:`fails`},{kind:`behavior`,description:`Una prueba de un caso existente se acepta`,script:`INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, descripcion) VALUES (1, 'Copa')`,expect:`succeeds`}],referenceSolution:`CREATE TABLE casos (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL
);
CREATE TABLE pruebas (
  id INTEGER PRIMARY KEY,
  caso_id INTEGER NOT NULL REFERENCES casos(id),
  descripcion TEXT NOT NULL
);`,hints:[`Crea primero casos: la tabla «uno» debe existir antes de ser referenciada.`,`En pruebas, la columna caso_id lleva REFERENCES casos(id) tras el tipo.`,`caso_id INTEGER NOT NULL REFERENCES casos(id)`],debrief:`La clave foránea vive siempre en el lado «muchos». Si la pusieras en casos, un caso solo podría tener una prueba. En SQLite hay que activar las claves foráneas con PRAGMA foreign_keys = ON; en el taller ya lo hemos hecho por ti.`},{id:`m3-muchos-a-muchos`,number:3,title:`Detectives en varios casos`,concept:`Relación N:M · tabla intermedia · clave compuesta`,lesson:[{kind:`text`,text:`Un detective trabaja en varios casos y un caso tiene varios detectives: relación muchos a muchos (N:M). No se puede guardar en una columna; hace falta una tabla intermedia con dos claves foráneas.`},{kind:`code`,sql:`CREATE TABLE inscripciones (
  alumno_id INTEGER NOT NULL REFERENCES alumnos(id),
  curso_id  INTEGER NOT NULL REFERENCES cursos(id),
  PRIMARY KEY (alumno_id, curso_id)
);`},{kind:`text`,text:`La clave primaria compuesta evita que el mismo alumno se inscriba dos veces en el mismo curso, pero permite que se inscriba en otros cursos.`}],mission:`La tabla casos ya existe (con los casos 1 y 2). Crea detectives (id INTEGER clave primaria, nombre TEXT obligatorio) y asignaciones con detective_id y caso_id, ambos INTEGER obligatorios, claves foráneas hacia detectives(id) y casos(id), y clave primaria compuesta (detective_id, caso_id).`,starter:`CREATE TABLE detectives (
  
);

CREATE TABLE asignaciones (
  
);`,setupSql:`CREATE TABLE casos (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL);
INSERT INTO casos (titulo) VALUES ('Hotel Mirador'), ('Puerto Alba');`,checks:[{kind:`table`,table:`detectives`},{kind:`primaryKey`,table:`detectives`,columns:[`id`]},{kind:`column`,table:`detectives`,column:`nombre`,type:`TEXT`,notNull:!0},{kind:`table`,table:`asignaciones`},{kind:`foreignKey`,table:`asignaciones`,column:`detective_id`,refTable:`detectives`,refColumn:`id`},{kind:`foreignKey`,table:`asignaciones`,column:`caso_id`,refTable:`casos`,refColumn:`id`},{kind:`primaryKey`,table:`asignaciones`,columns:[`detective_id`,`caso_id`]},{kind:`behavior`,description:`Un detective puede trabajar en dos casos`,script:`INSERT INTO detectives (nombre) VALUES ('Aguilar'); INSERT INTO asignaciones (detective_id, caso_id) VALUES (1, 1); INSERT INTO asignaciones (detective_id, caso_id) VALUES (1, 2)`,expect:`succeeds`},{kind:`behavior`,description:`No se puede asignar dos veces el mismo detective al mismo caso`,script:`INSERT INTO detectives (nombre) VALUES ('Aguilar'); INSERT INTO asignaciones (detective_id, caso_id) VALUES (1, 1); INSERT INTO asignaciones (detective_id, caso_id) VALUES (1, 1)`,expect:`fails`},{kind:`behavior`,description:`No se puede asignar un detective inexistente`,script:`INSERT INTO asignaciones (detective_id, caso_id) VALUES (42, 1)`,expect:`fails`}],referenceSolution:`CREATE TABLE detectives (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL
);
CREATE TABLE asignaciones (
  detective_id INTEGER NOT NULL REFERENCES detectives(id),
  caso_id INTEGER NOT NULL REFERENCES casos(id),
  PRIMARY KEY (detective_id, caso_id)
);`,hints:[`La tabla intermedia no necesita id propio: su clave son las dos columnas juntas.`,`Declara cada columna con su REFERENCES y añade al final una línea PRIMARY KEY (columna1, columna2).`,`PRIMARY KEY (detective_id, caso_id)`],debrief:`Con una clave compuesta el propio diseño impide duplicados. Es mejor que una regla escrita en el código de la aplicación: la base de datos protege la integridad aunque falle quien la usa.`},{id:`m4-normalizar`,number:4,title:`Normalizar el caos`,concept:`Normalización · INSERT … SELECT`,lesson:[{kind:`text`,text:`Cuando una hoja de cálculo repite los mismos datos fila tras fila (el nombre y la placa de un detective en cada informe), aparecen anomalías: si cambia la placa hay que corregirla en muchos sitios y es fácil olvidar alguno. Normalizar es separar cada concepto en su propia tabla.`},{kind:`code`,sql:`INSERT INTO clientes (nombre, email)
SELECT DISTINCT cliente_nombre, cliente_email
FROM ventas_planas;

INSERT INTO ventas (cliente_id, importe)
SELECT c.id, v.importe
FROM ventas_planas v
JOIN clientes c ON c.email = v.cliente_email;`},{kind:`text`,text:`INSERT … SELECT migra datos de una tabla a otra. Primero migra las tablas «uno» (clientes), después las «muchos» (ventas), que necesitan los ids ya generados.`}],mission:`Existe la tabla informe_plano con los informes de los detectives, repitiendo nombre y placa en cada fila. Crea detectives (id INTEGER clave primaria, nombre TEXT obligatorio, placa TEXT obligatoria y única) e informes (id INTEGER clave primaria, detective_id INTEGER obligatorio referenciando detectives(id), caso_titulo TEXT obligatorio, resumen TEXT). Migra los datos: cada detective una sola vez y todos los informes enlazados al detective correcto.`,starter:`-- 1) Crea las dos tablas nuevas

-- 2) Migra los detectives (sin repetir)

-- 3) Migra los informes enlazándolos por la placa
`,setupSql:`
CREATE TABLE informe_plano (
  id INTEGER PRIMARY KEY,
  detective_nombre TEXT,
  detective_placa  TEXT,
  caso_titulo      TEXT,
  resumen          TEXT
);
INSERT INTO informe_plano (detective_nombre, detective_placa, caso_titulo, resumen) VALUES
  ('Aguilar', 'P-101', 'Hotel Mirador',   'Escena del ático acordonada'),
  ('Aguilar', 'P-101', 'Hotel Mirador',   'Interrogatorio al personal'),
  ('Aguilar', 'P-101', 'Hotel Mirador',   'Revisión de accesos'),
  ('Aguilar', 'P-101', 'Puerto Alba',     'Contenedor sospechoso'),
  ('Beltrán', 'P-205', 'Hotel Mirador',   'Análisis de llamadas'),
  ('Beltrán', 'P-205', 'Robo del museo',  'Cámaras de la sala 3'),
  ('Cortés',  'P-330', 'Robo del museo',  'Huellas en la vitrina'),
  ('Cortés',  'P-330', 'Puerto Alba',     'Registro de matrículas');
`,checks:[{kind:`table`,table:`detectives`},{kind:`column`,table:`detectives`,column:`placa`,type:`TEXT`,notNull:!0},{kind:`unique`,table:`detectives`,columns:[`placa`]},{kind:`table`,table:`informes`},{kind:`foreignKey`,table:`informes`,column:`detective_id`,refTable:`detectives`,refColumn:`id`},{kind:`column`,table:`informes`,column:`caso_titulo`,type:`TEXT`,notNull:!0},{kind:`query`,description:`Hay exactamente 3 detectives, sin repetir`,sql:`SELECT COUNT(*) FROM detectives`,expect:[[3]]},{kind:`query`,description:`Se migraron los 8 informes`,sql:`SELECT COUNT(*) FROM informes`,expect:[[8]]},{kind:`query`,description:`Cada informe está enlazado a su detective`,sql:`SELECT d.placa, COUNT(*) FROM informes i JOIN detectives d ON d.id = i.detective_id GROUP BY d.placa ORDER BY d.placa`,expect:[[`P-101`,4],[`P-205`,2],[`P-330`,2]]}],referenceSolution:`CREATE TABLE detectives (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  placa TEXT NOT NULL UNIQUE
);
CREATE TABLE informes (
  id INTEGER PRIMARY KEY,
  detective_id INTEGER NOT NULL REFERENCES detectives(id),
  caso_titulo TEXT NOT NULL,
  resumen TEXT
);
INSERT INTO detectives (nombre, placa)
SELECT DISTINCT detective_nombre, detective_placa FROM informe_plano;
INSERT INTO informes (detective_id, caso_titulo, resumen)
SELECT d.id, f.caso_titulo, f.resumen
FROM informe_plano f
JOIN detectives d ON d.placa = f.detective_placa;`,hints:[`Orden de trabajo: crear tablas, migrar detectives (DISTINCT), migrar informes con un JOIN.`,`Para enlazar cada informe con su detective usa la placa: JOIN detectives d ON d.placa = f.detective_placa.`,`INSERT INTO detectives (nombre, placa) SELECT DISTINCT detective_nombre, detective_placa FROM informe_plano;`],debrief:`Ahora cambiar una placa es tocar una sola fila. Esa es la esencia de la normalización: cada dato vive en un único lugar. Los informes referencian al detective por id, no copian sus datos.`},{id:`m5-integridad`,number:5,title:`Integridad total`,concept:`UNIQUE · CHECK · ON DELETE CASCADE`,lesson:[{kind:`text`,text:`Además de claves, una tabla puede imponer reglas: UNIQUE (sin repetidos), CHECK (condición que cada fila debe cumplir) y acciones al borrar o modificar filas relacionadas.`},{kind:`code`,sql:`CREATE TABLE lotes (
  id INTEGER PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  peso_kg REAL CHECK (peso_kg > 0)
);

CREATE TABLE cajas (
  id INTEGER PRIMARY KEY,
  lote_id INTEGER NOT NULL
    REFERENCES lotes(id) ON DELETE CASCADE
);`},{kind:`text`,text:`ON DELETE CASCADE borra automáticamente las filas hijas cuando se borra la fila padre. Sin ella, SQLite impide borrar un padre que aún tiene hijos.`}],mission:`Diseña un archivo robusto. casos: id (INTEGER clave primaria) y titulo (TEXT obligatorio y único). pruebas: id (INTEGER clave primaria), caso_id (INTEGER obligatorio, referencia a casos(id) con ON DELETE CASCADE), codigo (TEXT obligatorio y único) y peso_gramos (REAL, debe ser mayor que 0).`,starter:`CREATE TABLE casos (
  
);

CREATE TABLE pruebas (
  
);`,setupSql:``,checks:[{kind:`table`,table:`casos`},{kind:`unique`,table:`casos`,columns:[`titulo`]},{kind:`table`,table:`pruebas`},{kind:`unique`,table:`pruebas`,columns:[`codigo`]},{kind:`foreignKey`,table:`pruebas`,column:`caso_id`,refTable:`casos`,refColumn:`id`,onDelete:`CASCADE`},{kind:`behavior`,description:`Un peso negativo se rechaza (CHECK)`,script:`INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', -3)`,expect:`fails`},{kind:`behavior`,description:`Un código repetido se rechaza (UNIQUE)`,script:`INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 5); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 7)`,expect:`fails`},{kind:`behavior`,description:`Borrar un caso borra sus pruebas (CASCADE)`,script:`INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 5); DELETE FROM casos WHERE id = 1; INSERT INTO casos (titulo) VALUES ('Puerto'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 5)`,expect:`succeeds`},{kind:`behavior`,description:`Una prueba válida se acepta`,script:`INSERT INTO casos (titulo) VALUES ('Mirador'); INSERT INTO pruebas (caso_id, codigo, peso_gramos) VALUES (1, 'A-1', 12.5)`,expect:`succeeds`}],referenceSolution:`CREATE TABLE casos (
  id INTEGER PRIMARY KEY,
  titulo TEXT NOT NULL UNIQUE
);
CREATE TABLE pruebas (
  id INTEGER PRIMARY KEY,
  caso_id INTEGER NOT NULL REFERENCES casos(id) ON DELETE CASCADE,
  codigo TEXT NOT NULL UNIQUE,
  peso_gramos REAL CHECK (peso_gramos > 0)
);`,hints:[`Cada regla es una palabra clave en la definición de la columna: UNIQUE, CHECK (...), ON DELETE CASCADE.`,`CHECK va entre paréntesis y usa el nombre de la columna: CHECK (peso_gramos > 0). ON DELETE CASCADE va justo después de REFERENCES casos(id).`,`codigo TEXT NOT NULL UNIQUE, peso_gramos REAL CHECK (peso_gramos > 0), caso_id INTEGER NOT NULL REFERENCES casos(id) ON DELETE CASCADE`],debrief:`Has diseñado un esquema que se defiende solo: ya no depende de que cada programa que escriba datos se acuerde de validarlos. Con ON DELETE CASCADE conviene ser prudente: borrar un caso borra todo su archivo.`}],er=`SELECT.FROM.WHERE.JOIN.ON.AND.OR.NOT.GROUP BY.HAVING.ORDER BY.LIMIT.COUNT(*).DISTINCT.BETWEEN.LIKE.IS NULL.LEFT JOIN.EXISTS.WITH.AS.().'.,.=.<>.*`.split(`.`),tr=[`CREATE TABLE`,`INSERT INTO`,`VALUES`,`SELECT`,`FROM`,`INTEGER`,`TEXT`,`REAL`,`PRIMARY KEY`,`NOT NULL`,`UNIQUE`,`REFERENCES`,`CHECK ()`,`ON DELETE CASCADE`,`DISTINCT`,`JOIN`,`ON`,`()`,`'`,`,`,`;`];function V(e){let t=I(`textarea`,{class:`editor`,"aria-label":e.label,spellcheck:`false`,autocapitalize:`off`,autocomplete:`off`,autocorrect:`off`,rows:8});t.value=e.initial;let n=()=>e.onChange(t.value);return t.addEventListener(`input`,n),t.addEventListener(`keydown`,r=>{(r.ctrlKey||r.metaKey)&&r.key===`Enter`?(r.preventDefault(),e.onRunShortcut()):r.key===`Tab`&&!r.shiftKey&&(r.preventDefault(),H(t,`  `),n())}),{element:I(`div`,{class:`editor-wrap`},t,I(`div`,{class:`chips`,role:`group`,"aria-label":`Atajos de SQL`},...e.chips.map(e=>I(`button`,{class:`chip`,type:`button`,text:e,on:{click:()=>{H(t,e===`,`||e===`()`||e===`'`?e:`${e} `),n(),t.focus()}}})))),value:()=>t.value,set:e=>{t.value=e,n()}}}function H(e,t){let{selectionStart:n,selectionEnd:r,value:i}=e;e.value=i.slice(0,n)+t+i.slice(r);let a=n+(t.endsWith(`()`)?t.length-1:t.length);e.setSelectionRange(a,a)}function U(e,t,n){let r=I(`div`,{class:`stack`}),i=()=>{let a=e.store.state,o=l(a.mode),s=a.chapters[t]?.hintsUsed??0,c=s+1,u=n.slice(0,s).map((e,t)=>I(`div`,{class:`hint`},I(`p`,{class:`kicker`,text:`Pista ${t+1}`}),I(`p`,{text:e}))),d;if(!o.enabled)d=I(`div`,{class:`note`},I(`p`,{text:`Modo Comisario: sin pistas. Puntúa un 50 % más.`}));else if(c>n.length)d=I(`p`,{class:`muted`,text:`Has usado todas las pistas.`});else{let n=o.penalties[c-1];d=I(`button`,{class:`btn btn-quiet btn-block`,type:`button`,text:n===0?`Pedir pista ${c} (gratis)`:`Pedir pista ${c} (−${n} pts)`,on:{click:()=>(e.store.update(e=>te(e,t,c)),i())}})}R(r,...u,d)};return i(),r}function W(e,t){return I(`details`,{open:t},I(`summary`,{text:`Expediente de formación`}),I(`div`,{class:`body stack`},...e.map(e=>e.kind===`text`?I(`p`,{text:e.text}):z(e.sql))))}var G=200;function K(e){if(!e.ok)return I(`div`,{class:`note note-error`,role:`alert`},I(`p`,{text:e.error}));let{columns:t,rows:n}=e.result;if(t.length===0)return I(`div`,{class:`note note-ok`},I(`p`,{text:`Sentencia ejecutada correctamente.`}));let r=n.slice(0,G),i=e.truncated||n.length>G?` · mostrando las primeras ${r.length}`:``,a=I(`table`,{class:`data`},I(`thead`,null,I(`tr`,null,...t.map(e=>I(`th`,{scope:`col`,text:e})))),I(`tbody`,null,...r.map(e=>I(`tr`,null,...e.map(nr)))));return I(`div`,{class:`result`},I(`p`,{class:`result-meta`,text:`${n.length} fila(s) · ${e.elapsedMs.toFixed(0)} ms${i}`}),I(`div`,{class:`table-scroll`,tabindex:0,role:`region`,"aria-label":`Resultado de la consulta`},a))}function nr(e){return e===null?I(`td`,{class:`null`,text:`NULL`}):I(`td`,{class:typeof e==`number`?`num`:``,text:String(e)})}function q(e,t){return e.length===0?I(`div`,{class:`note`},I(`p`,{text:`Todavía no hay tablas. Ejecuta tu script para verlas aquí.`})):I(`div`,{class:`schema-grid`},...e.map(e=>rr(e,t)))}function rr(e,t){let n=new Map(e.foreignKeys.map(e=>[e.column,e])),r=e.columns.map(t=>{let r=n.get(t.name);return I(`li`,null,I(`strong`,{text:t.name}),I(`span`,{class:`col-type`,text:t.type||`—`}),t.primaryKey?I(`span`,{class:`badge`,text:`PK`}):null,r?I(`span`,{class:`badge badge-fk`,text:`FK → ${r.refTable}.${r.refColumn}${r.onDelete===`CASCADE`?` ⟳`:``}`}):null,t.notNull&&!t.primaryKey?I(`span`,{class:`badge`,text:`NOT NULL`}):null,e.uniqueKeys.some(e=>e.length===1&&e[0]===t.name)?I(`span`,{class:`badge`,text:`UNIQUE`}):null)});return I(`section`,{class:`card table-card`},I(`h3`,{text:e.name}),I(`ul`,{class:`col-list`},...r),t?I(`button`,{class:`btn btn-quiet`,type:`button`,style:`margin-top:.75rem;min-height:44px`,text:`Ver 5 filas`,on:{click:()=>t(e.name)}}):null)}function ir(e,t,n){let r=new Map,i=t=>{for(let n of e){let e=n.id===t;n.panel.hidden=!e,r.get(n.id).setAttribute(`aria-selected`,String(e)),r.get(n.id).tabIndex=e?0:-1}},a=I(`div`,{class:`tabs`,role:`tablist`});for(let t of e){t.panel.setAttribute(`role`,`tabpanel`),t.panel.id=`${n}-${t.id}-panel`;let o=I(`button`,{class:`tab`,type:`button`,role:`tab`,id:`${n}-${t.id}`,"aria-controls":t.panel.id,text:t.label,on:{click:()=>i(t.id)}});o.addEventListener(`keydown`,n=>{let a=e.findIndex(e=>e.id===t.id),o=n.key===`ArrowRight`?1:n.key===`ArrowLeft`?-1:0;if(!o)return;let s=e[(a+o+e.length)%e.length];i(s.id),r.get(s.id).focus()}),r.set(t.id,o),a.append(o)}return i(t),{element:I(`div`,null,a,...e.map(e=>e.panel)),select:i}}var ar=`expediente-mirador:draft:`;function or(e){try{return localStorage.getItem(ar+e)}catch{return null}}function sr(e,t){try{localStorage.setItem(ar+e,t)}catch{}}var cr=B.map(e=>e.id);function lr(e){let t=e.store.state,n=B.map(e=>{let n=b(t,cr,e.id),r=t.chapters[e.id];return I(`li`,null,I(`a`,{class:`chapter-link`,href:n?`#/academia/${e.id}`:`#/academia`,"aria-disabled":String(!n)},I(`span`,{class:`chapter-number`,text:`M${e.number}`}),I(`div`,null,I(`h3`,{text:e.title}),I(`small`,{text:e.concept})),r?.solved?I(`span`,{class:`stamp stamp-ok`,text:`${r.score} pts`}):I(`span`,{class:`muted mono`,text:n?`Abierto`:`Cerrado`})))});return I(`div`,{class:`stack`},I(`p`,{class:`kicker`,text:`Academia`}),I(`h2`,{text:`Modelado de datos`}),I(`p`,{class:`muted`,text:`Aquí no consultas: diseñas. Escribes el esquema (CREATE TABLE) y la academia lo prueba intentando insertar datos buenos y malos.`}),I(`ol`,{class:`chapter-list`},...n))}function ur(e,t){let n=B.find(e=>e.id===t);if(!n||!b(e.store.state,cr,t))return I(`div`,{class:`stack`},I(`div`,{class:`note note-warn`},I(`p`,{text:`Ese nivel no está disponible todavía.`})),I(`a`,{class:`btn btn-block`,href:`#/academia`,text:`Volver a la academia`}));let r=I(`div`,{class:`stack`}),i=I(`div`,{class:`stack`,"aria-live":`polite`}),a=V({initial:or(t)??n.starter,chips:tr,label:`Script SQL del taller`,onChange:e=>sr(t,e),onRunShortcut:()=>void s()}),o;async function s(){let t=E(a.value());if(!t.allowed)return R(r,I(`div`,{class:`note note-warn`,role:`alert`},I(`p`,{text:t.reason})));let i=await e.engine.openSession({script:n.setupSql});try{let e=await i.run(a.value());if(!e.ok)return R(r,K(e));R(r,I(`p`,{class:`kicker`,text:`Así queda tu esquema`}),q(await M(i)),e.result.columns.length?K(e):null)}finally{i.dispose()}}async function c(t){t.disabled=!0,R(i,I(`p`,{class:`muted`,text:`La academia prueba tu diseño…`}));try{l(await e.modeling.evaluate(n,a.value()))}finally{t.disabled=!1}}function l(t){if(t.error)return R(i,I(`div`,{class:`note note-error`,role:`alert`},I(`p`,{text:t.error})));let r=I(`ul`,{class:`checks`},...t.checks.map(e=>I(`li`,{class:e.passed?`pass`:`fail`},I(`span`,{class:`mark`,"aria-hidden":`true`,text:e.passed?`✓`:`✗`}),I(`span`,null,e.label,e.detail&&!e.passed?I(`small`,{text:e.detail}):null,I(`span`,{class:`visually-hidden`,text:e.passed?` (correcto)`:` (falla)`})))));if(!t.passed)return e.store.update(e=>ee(e,n.id)),R(i,I(`p`,{class:`kicker`,text:`Resultado de las pruebas`}),r);let a=e.store.state.chapters[n.id],o=u({mode:e.store.state.mode,failedAttempts:a?.failedAttempts??0,hintsUsed:a?.hintsUsed??0,techniqueBonus:!1});e.store.update(e=>ne(e,n.id,o));let s=B[n.number];R(i,I(`p`,{class:`kicker`,text:`Resultado de las pruebas`}),r,I(`section`,{class:`card stack`},I(`span`,{class:`stamp stamp-ok stamp-big`,text:`Diseño aprobado`}),I(`p`,{text:n.debrief}),I(`p`,{class:`mono muted`,text:`+${o} puntos`}),I(`details`,null,I(`summary`,{text:`Solución de referencia`}),I(`div`,{class:`body`},z(n.referenceSolution))),s?I(`a`,{class:`btn btn-primary btn-block`,href:`#/academia/${s.id}`,text:`Siguiente: ${s.title}`}):I(`a`,{class:`btn btn-primary btn-block`,href:`#/`,text:`Has completado la academia`}))),i.scrollIntoView({behavior:`smooth`,block:`start`})}let d=I(`button`,{class:`btn btn-primary`,type:`button`,text:`Comprobar diseño`});d.addEventListener(`click`,()=>void c(d));let f=I(`div`,{class:`stack`},I(`div`,{class:`paper`},I(`p`,{class:`kicker`,text:`Encargo`}),I(`p`,{text:n.mission})),W(n.lesson,!e.store.state.chapters[t]?.solved),I(`button`,{class:`btn btn-primary btn-block`,type:`button`,text:`Ir al taller`,on:{click:()=>o.select(`taller`)}})),p=I(`div`,{class:`stack`},I(`details`,null,I(`summary`,{text:`Recordar el encargo`}),I(`div`,{class:`body`},I(`p`,{text:n.mission}))),a.element,I(`div`,{class:`btn-row`},I(`button`,{class:`btn btn-quiet`,type:`button`,text:`Previsualizar`,on:{click:()=>void s()}}),d),r,i,U(e,t,n.hints)),m=I(`div`,{class:`stack`},I(`p`,{class:`muted`,text:`Lo que ya existe antes de que escribas nada.`}),I(`div`,{id:`setup-schema`}));return dr(n,e,m),o=ir([{id:`mision`,label:`Encargo`,panel:f},{id:`taller`,label:`Taller`,panel:p},{id:`inicio`,label:`Partida`,panel:m}],e.store.state.chapters[t]?.solved?`taller`:`mision`,`nivel-${n.number}`),I(`div`,{class:`stack`},I(`div`,{class:`screen-head`},I(`a`,{class:`back`,href:`#/academia`,"aria-label":`Volver a la academia`,text:`← Academia`}),I(`div`,null,I(`p`,{class:`kicker`,style:`margin:0`,text:`Nivel ${n.number} · ${n.concept}`}),I(`h2`,{text:n.title}))),o.element)}async function dr(e,t,n){let r=await t.engine.openSession({script:e.setupSql});try{let e=await M(r);R(n.querySelector(`#setup-schema`),e.length?q(e):I(`div`,{class:`note`},I(`p`,{text:`Empiezas con una base de datos vacía.`})))}finally{r.dispose()}}var J=`'2026-11-14 22:00:00'`,Y=`'2026-11-14 23:30:00'`,X=[{id:`01-la-lista`,number:1,title:`La lista de invitados`,concept:`SELECT · FROM · WHERE · ORDER BY`,lesson:[{kind:`text`,text:`Una base de datos guarda la información en tablas: filas (registros) y columnas (atributos). Con SELECT eliges columnas, con FROM la tabla y con WHERE filtras las filas que cumplen una condición.`},{kind:`code`,sql:`SELECT nombre, edad
FROM clientes
WHERE edad >= 18 AND ciudad = 'Alba'
ORDER BY edad DESC;`},{kind:`text`,text:`El texto va entre comillas simples y es sensible a mayúsculas en las comparaciones con =. <> significa «distinto de». ORDER BY ordena el resultado: ASC (por defecto) o DESC.`}],mission:`El inspector necesita la lista de personas del hotel esa noche, sin la víctima (Julián, que es el único con rol 'Propietario'). Devuelve nombre, apellido y rol, ordenados por apellido de la A a la Z.`,solution:`SELECT nombre, apellido, rol FROM personas WHERE rol <> 'Propietario' ORDER BY apellido`,ordered:!0,variantPatch:`INSERT INTO personas (id, nombre, apellido, rol, edad) VALUES (12, 'Hugo', 'Beltrán', 'Huésped', 33)`,hints:[`Todo lo que necesitas está en la tabla personas. Pulsa su nombre en el esquema para ver filas de ejemplo.`,`Tres columnas en el SELECT, un WHERE que excluya el rol 'Propietario' y un ORDER BY por apellido.`,`SELECT nombre, apellido, rol FROM personas WHERE rol <> '…' ORDER BY …`],debrief:`Has usado las cuatro cláusulas base. Recuerda el orden lógico en que SQLite las lee: FROM → WHERE → SELECT → ORDER BY. Por eso un alias definido en el SELECT sí se puede usar en el ORDER BY, pero no en el WHERE.`,finding:{headline:`Diez nombres sobre la mesa`,story:`La lista queda fijada: diez personas con acceso al hotel esa noche. El inspector Aguilar escribe en la pizarra: «Alguien de esta lista mató a Julián Ferrer. Averigüemos quién.»`,updates:[]}},{id:`02-quien-subio`,number:2,title:`¿Quién subió al ático?`,concept:`JOIN · BETWEEN · DISTINCT`,lesson:[{kind:`text`,text:`Los datos viven repartidos: accesos guarda ids, no nombres. Un JOIN une tablas emparejando una clave (el id) con la columna que la referencia.`},{kind:`code`,sql:`SELECT c.nombre, p.total
FROM pedidos AS p
JOIN clientes AS c ON c.id = p.cliente_id
WHERE p.fecha BETWEEN '2026-01-01' AND '2026-01-31';`},{kind:`text`,text:`Los alias (AS) acortan nombres y evitan ambigüedades. DISTINCT elimina filas repetidas: útil cuando una persona aparece varias veces en el registro.`}],mission:`Cada vez que alguien pasa su tarjeta se guarda un registro en accesos. Lista (nombre, apellido, sin repetir) de quienes pasaron la tarjeta en el 'Despacho Ático' entre las 22:00 y las 23:30 del 2026-11-14, excluyendo a la víctima. Las fechas se guardan como texto 'AAAA-MM-DD HH:MM:SS'.`,solution:`SELECT DISTINCT p.nombre, p.apellido
FROM accesos a
JOIN personas p ON p.id = a.persona_id
JOIN lugares l ON l.id = a.lugar_id
WHERE l.nombre = 'Despacho Ático'
  AND a.momento BETWEEN ${J} AND ${Y}
  AND p.rol <> 'Propietario'
ORDER BY p.id`,ordered:!1,variantPatch:`INSERT INTO accesos (persona_id, lugar_id, momento) VALUES (9, 6, '2026-11-14 23:00:00')`,bonus:{label:`Resuelto con JOIN explícito`,pattern:/\bJOIN\b/i},hints:[`Necesitas tres tablas: accesos (quién y cuándo), personas (el nombre) y lugares (el nombre del sitio).`,`accesos.persona_id → personas.id y accesos.lugar_id → lugares.id. Filtra por nombre de lugar y por rango de momento con BETWEEN.`,`SELECT DISTINCT p.nombre, p.apellido FROM accesos a JOIN personas p ON … JOIN lugares l ON … WHERE l.nombre = '…' AND a.momento BETWEEN '…' AND '…' AND …`],debrief:`Tres tablas, dos JOIN. Fíjate en que Rodrigo pasó dos veces, de ahí el DISTINCT. Y que la víspera (13 de noviembre) también hay accesos: sin filtrar por fecha completa habrías mezclado días distintos.`,finding:{headline:`Tres personas en el ático`,story:`Marina, Rodrigo y Tomás pasaron su tarjeta en el ático antes de que se hallara el cuerpo. Pero ¿es toda la historia? Un registro solo dice qué tarjeta se usó, no quién la tenía en la mano.`,updates:[{suspectId:`marina`,status:`sospechoso`,note:`Pasó su tarjeta en el ático a las 22:55.`},{suspectId:`rodrigo`,status:`sospechoso`,note:`Entró en el ático esa noche.`},{suspectId:`tomas`,status:`sospechoso`,note:`Su tarjeta abrió el ático a las 23:12.`}]}},{id:`03-visitas-repetidas`,number:3,title:`Visitas repetidas`,concept:`GROUP BY · COUNT · MAX · HAVING`,lesson:[{kind:`text`,text:`GROUP BY agrupa filas que comparten un valor y te deja resumirlas con funciones de agregación: COUNT, SUM, AVG, MIN y MAX.`},{kind:`code`,sql:`SELECT ciudad, COUNT(*) AS clientes, MAX(edad) AS mayor
FROM clientes
GROUP BY ciudad
HAVING COUNT(*) > 3;`},{kind:`text`,text:`WHERE filtra filas antes de agrupar; HAVING filtra grupos después. Para decidir cuál usar pregúntate: ¿hablo de filas sueltas o del resultado de un grupo?`}],mission:`Interesa quién volvió al ático más de una vez. Para el mismo tramo (22:00 a 23:30 del 14 de noviembre) devuelve nombre, apellido, visitas (cuántas veces pasó la tarjeta) y ultima_visita (el momento más reciente), solo de quienes pasaron más de una vez.`,solution:`SELECT p.nombre, p.apellido, COUNT(*) AS visitas, MAX(a.momento) AS ultima_visita
FROM accesos a
JOIN personas p ON p.id = a.persona_id
JOIN lugares l ON l.id = a.lugar_id
WHERE l.nombre = 'Despacho Ático'
  AND a.momento BETWEEN ${J} AND ${Y}
GROUP BY p.id
HAVING COUNT(*) > 1`,ordered:!1,variantPatch:`INSERT INTO accesos (persona_id, lugar_id, momento) VALUES (2, 6, '2026-11-14 23:15:00')`,bonus:{label:`Filtrado de grupos con HAVING`,pattern:/\bHAVING\b/i},hints:[`Parte de la consulta anterior, pero ahora en lugar de DISTINCT vas a agrupar por persona.`,`COUNT(*) cuenta filas del grupo y MAX(a.momento) da el último. La condición sobre el recuento va en HAVING, no en WHERE.`,`… GROUP BY p.id HAVING COUNT(*) > 1`],debrief:`Los accesos de Dante al ático ocurrieron antes de las 22:00, así que el filtro horario lo dejó fuera. Si hubieras puesto la condición COUNT(*) > 1 en el WHERE, SQLite habría dado error: las agregaciones no existen todavía cuando se filtran filas.`,finding:{headline:`Rodrigo volvió`,story:`Rodrigo subió dos veces: a las 22:40 y a las 23:05. Dice que Julián estaba vivo y furioso en su segunda visita. Si miente o dice la verdad, aún no lo sabemos.`,updates:[{suspectId:`rodrigo`,status:`sospechoso`,note:`Dos visitas al ático: 22:40 y 23:05.`},{suspectId:`marina`,status:`sospechoso`,note:`Una sola visita, a las 22:55.`}]}},{id:`04-sigue-el-dinero`,number:4,title:`Sigue el dinero`,concept:`SUM · LEFT JOIN · HAVING · ORDER BY`,lesson:[{kind:`text`,text:`INNER JOIN solo devuelve filas con pareja en ambas tablas. LEFT JOIN conserva todas las filas de la tabla izquierda y rellena con NULL cuando no hay pareja.`},{kind:`code`,sql:`SELECT t.nombre, d.nombre AS jefe
FROM trabajadores t
LEFT JOIN trabajadores d ON d.id = t.jefe_id;`},{kind:`text`,text:`Aquí algunas empresas no tienen propietario registrado (propietario_id es NULL). Con un JOIN normal desaparecerían del resultado.`}],mission:`Contabilidad ha pagado transferencias a varias empresas. Devuelve, para las que suman más de 50.000 en total, el nombre de la empresa (empresa), el apellido de su propietario si lo hay (propietario) y el total recibido (total). Ordena de mayor a menor total.`,solution:`SELECT e.nombre AS empresa, p.apellido AS propietario, SUM(t.importe) AS total
FROM empresas e
JOIN transferencias t ON t.empresa_id = e.id
LEFT JOIN personas p ON p.id = e.propietario_id
GROUP BY e.id
HAVING SUM(t.importe) > 50000
ORDER BY total DESC`,ordered:!0,variantPatch:`INSERT INTO transferencias (empresa_id, importe, fecha, concepto) VALUES (5, 50000, '2026-10-02', 'Limpieza especial')`,bonus:{label:`Propietarios opcionales con LEFT JOIN`,pattern:/\bLEFT\s+JOIN\b/i},hints:[`Tres tablas: empresas, transferencias (sus importes) y personas (el propietario).`,`Si unes personas con INNER JOIN perderás las empresas sin propietario. Usa LEFT JOIN para esa tabla.`,`… FROM empresas e JOIN transferencias t ON … LEFT JOIN personas p ON … GROUP BY e.id HAVING SUM(…) > 50000 ORDER BY total DESC`],debrief:`Un INNER JOIN con personas habría eliminado a Bodegas del Sur y Suministros Levante. Una empresa llama la atención: 154.000 € a «Consultoría Aurora SL» como «consultoría estratégica», sin facturas de detalle. Y su propietaria tiene apellido Vidal.`,finding:{headline:`154.000 € a una consultora fantasma`,story:`Consultoría Aurora SL, propiedad de Elena Vidal, ha cobrado 154.000 € en cuatro pagos del hotel. Inversiones Roca, de Dante, cobró 70.000 € pero con un contrato de dividendos que lo justifica.`,updates:[{suspectId:`elena`,status:`sospechoso`,note:`Su empresa Aurora cobró 154.000 € del hotel.`},{suspectId:`dante`,status:`sospechoso`,note:`Inversiones Roca cobró 70.000 € con contrato.`}]}},{id:`05-llamadas`,number:5,title:`Registro de llamadas`,concept:`Alias de tabla · JOIN sobre claves distintas`,lesson:[{kind:`text`,text:`Una tabla puede referenciar a otra varias veces: llamadas tiene emisor_id y receptor_id, y ambos apuntan a personas. Puedes unir personas dos veces con alias distintos.`},{kind:`code`,sql:`SELECT e.nombre AS emisor, r.nombre AS receptor
FROM mensajes m
JOIN personas e ON e.id = m.emisor_id
JOIN personas r ON r.id = m.receptor_id;`},{kind:`text`,text:`Aquí solo necesitas el nombre del emisor, pero conviene que reconozcas el patrón: mismo JOIN, distinto alias, distinta columna de enlace.`}],mission:`¿Quién llamó a Julián esa noche? Devuelve nombre y apellido del emisor, momento y duracion_seg de las llamadas recibidas por la víctima (id 1) entre las 22:00 y las 23:30 del 14 de noviembre, solo llamadas atendidas (duración mayor que 0), en orden cronológico.`,solution:`SELECT p.nombre, p.apellido, l.momento, l.duracion_seg
FROM llamadas l
JOIN personas p ON p.id = l.emisor_id
WHERE l.receptor_id = 1
  AND l.duracion_seg > 0
  AND l.momento BETWEEN ${J} AND ${Y}
ORDER BY l.momento`,ordered:!0,variantPatch:`INSERT INTO llamadas (emisor_id, receptor_id, momento, duracion_seg) VALUES (11, 1, '2026-11-14 22:30:00', 60)`,hints:[`Solo necesitas llamadas y personas (para el nombre del emisor).`,`El emisor es quien se une con personas: JOIN personas p ON p.id = l.emisor_id. El receptor se filtra directamente por id.`,`SELECT p.nombre, p.apellido, l.momento, l.duracion_seg FROM llamadas l JOIN personas p ON … WHERE l.receptor_id = … AND l.duracion_seg > 0 AND l.momento BETWEEN … ORDER BY …`],debrief:`Elena llamó dos veces: a las 22:48 (2 min 20 s) y a las 23:06 (15 segundos). Una llamada tan corta es una comprobación: ¿sigue ahí? Irene también llamó, pero no obtuvo respuesta y por eso no aparece.`,finding:{headline:`Dos llamadas de la contable`,story:`Elena Vidal llamó a Julián dos veces. La segunda, a las 23:06, duró apenas 15 segundos. Poco antes de la hora estimada de la muerte (entre las 23:10 y las 23:25).`,updates:[{suspectId:`elena`,status:`sospechoso`,note:`Llamó a Julián a las 22:48 y a las 23:06 (15 s).`},{suspectId:`marina`,status:`sospechoso`,note:`Llamó 30 s a las 22:52 y subió a las 22:55.`}]}},{id:`06-sin-coartada`,number:6,title:`Sin coartada`,concept:`NOT EXISTS · subconsultas correlacionadas`,lesson:[{kind:`text`,text:`A veces la pregunta es por lo que NO ocurrió: «clientes sin pedidos». Se resuelve con una subconsulta correlacionada: para cada fila de fuera, se pregunta si existe (o no) alguna fila relacionada dentro.`},{kind:`code`,sql:`SELECT c.nombre
FROM clientes c
WHERE NOT EXISTS (
  SELECT 1 FROM pedidos p
  WHERE p.cliente_id = c.id
);`},{kind:`text`,text:`También se puede con LEFT JOIN … WHERE columna IS NULL, o con NOT IN, pero cuidado: NOT IN falla si la subconsulta devuelve algún NULL. NOT EXISTS es la opción más segura.`}],mission:`Las tarjetas dejan huella: quien estaba en el hotel pasó por algún sitio. Devuelve nombre y apellido de las personas que NO tienen ningún acceso registrado entre las 22:30 y las 23:30 del 14 de noviembre (el tramo del crimen).`,solution:`SELECT p.nombre, p.apellido
FROM personas p
WHERE NOT EXISTS (
  SELECT 1 FROM accesos a
  WHERE a.persona_id = p.id
    AND a.momento BETWEEN '2026-11-14 22:30:00' AND ${Y}
)
ORDER BY p.id`,ordered:!1,variantPatch:`INSERT INTO accesos (persona_id, lugar_id, momento) VALUES (10, 1, '2026-11-14 23:00:00')`,bonus:{label:`Resuelto con NOT EXISTS`,pattern:/\bNOT\s+EXISTS\b/i},hints:[`Parte de personas y excluye a las que aparecen en accesos dentro del tramo horario.`,`Subconsulta correlacionada: SELECT 1 FROM accesos a WHERE a.persona_id = p.id AND a.momento BETWEEN … Envuélvela en NOT EXISTS.`,`SELECT p.nombre, p.apellido FROM personas p WHERE NOT EXISTS (SELECT 1 FROM accesos a WHERE a.persona_id = p.id AND a.momento BETWEEN '…' AND '…')`],debrief:`Solo dos personas no pasaron ninguna tarjeta durante el crimen: Elena e Irene. Con LEFT JOIN … IS NULL habrías llegado al mismo sitio. Lo importante es el cambio de mentalidad: buscar la ausencia de datos también es una pista.`,finding:{headline:`Dos personas fuera del radar`,story:`Todos los demás tienen un rastro electrónico en el tramo del crimen. Elena Vidal e Irene Solís no. Elena dijo que estaba «en contabilidad cerrando balances», pero su tarjeta no entró en Contabilidad en toda la noche.`,updates:[{suspectId:`elena`,status:`sospechoso`,note:`Ningún acceso entre las 22:30 y las 23:30.`},{suspectId:`irene`,status:`sospechoso`,note:`Tampoco tiene accesos en ese tramo.`},{suspectId:`carla`,status:`descartado`,note:`Cocina a las 22:50 y a las 23:20.`},{suspectId:`lucia`,status:`descartado`,note:`Vestíbulo a las 22:45 y a las 23:20.`},{suspectId:`gaspar`,status:`descartado`,note:`Bar Mirador a las 22:40 y a las 23:10.`},{suspectId:`valeria`,status:`descartado`,note:`Salón Cristal a las 22:50 y a las 23:15.`},{suspectId:`dante`,status:`descartado`,note:`Bar Mirador a las 23:00 y 23:25, avalado por el camarero.`}]}},{id:`07-testimonios`,number:7,title:`Lo que dicen los testigos`,concept:`LIKE · LOWER · CASE`,lesson:[{kind:`text`,text:`LIKE busca patrones en texto: % significa «cualquier cosa» y _ «un carácter». En SQLite, LIKE ignora mayúsculas y minúsculas para letras ASCII.`},{kind:`code`,sql:`SELECT titulo,
  CASE
    WHEN titulo LIKE '%guerra%' THEN 'bélico'
    WHEN titulo LIKE '%amor%'   THEN 'romance'
    ELSE 'otros'
  END AS genero
FROM libros
WHERE titulo LIKE '%guerra%' OR titulo LIKE '%amor%';`},{kind:`text`,text:`CASE WHEN … THEN … ELSE … END permite crear una columna calculada con lógica condicional: un if dentro de la consulta.`}],mission:`Revisa las declaraciones de los testigos. Devuelve nombre y apellido de quienes mencionan la palabra «ascensor» o la palabra «garaje» (sin tilde) y una columna tema con 'ascensor' o 'garaje' según cuál mencionan. Ninguna declaración nombra ambas. Ordena por apellido.`,solution:`SELECT p.nombre, p.apellido,
  CASE WHEN LOWER(t.declaracion) LIKE '%ascensor%' THEN 'ascensor' ELSE 'garaje' END AS tema
FROM testimonios t
JOIN personas p ON p.id = t.persona_id
WHERE t.declaracion LIKE '%ascensor%' OR t.declaracion LIKE '%garaje%'
ORDER BY p.apellido`,ordered:!0,variantPatch:`INSERT INTO testimonios (persona_id, declaracion) VALUES (9, 'Vi luces encendidas en el garaje.')`,bonus:{label:`Columna calculada con CASE`,pattern:/\bCASE\b/i},hints:[`La tabla testimonios tiene la declaración y el persona_id del testigo.`,`WHERE declaracion LIKE '%ascensor%' OR declaracion LIKE '%garaje%'. El tema lo calculas con CASE.`,`SELECT p.nombre, p.apellido, CASE WHEN … LIKE '%ascensor%' THEN 'ascensor' ELSE '…' END AS tema FROM testimonios t JOIN personas p ON … WHERE … ORDER BY p.apellido`],debrief:`Tres testimonios clave: Lucía vio a alguien con gorra subir en el ascensor privado a las 23:10; Tomás jura que estaba en el garaje y que su tarjeta no sale de su cartera; Irene vio entrar un utilitario gris al garaje a las 22:40.`,finding:{headline:`Una gorra, un ascensor y un utilitario gris`,story:`Alguien con gorra subió por el ascensor privado a las 23:10. Tomás afirma que estaba en el garaje y que nadie le dio permiso para subir al ático. Irene, que fumaba fuera, vio entrar un utilitario gris.`,updates:[{suspectId:`tomas`,status:`sospechoso`,note:`Asegura que estaba en el garaje a las 23:12.`},{suspectId:`irene`,status:`sospechoso`,note:`Testigo de un utilitario gris, pero sin coartada propia.`}]}},{id:`08-viaje-imposible`,number:8,title:`El viaje imposible`,concept:`Auto-JOIN · fechas · diferencias de tiempo`,lesson:[{kind:`text`,text:`Un auto-JOIN une una tabla consigo misma para comparar filas entre sí: pares de eventos de la misma persona, por ejemplo.`},{kind:`code`,sql:`SELECT a.id, b.id,
  CAST(strftime('%s', b.hora) AS INTEGER)
  - CAST(strftime('%s', a.hora) AS INTEGER) AS segundos
FROM fichajes a
JOIN fichajes b
  ON b.empleado_id = a.empleado_id
 AND b.hora > a.hora;`},{kind:`text`,text:`strftime('%s', fecha) convierte un texto de fecha en segundos desde 1970, y restar dos de esos valores da la diferencia en segundos. La condición b.hora > a.hora evita comparar cada par dos veces.`}],mission:`Una tarjeta no puede estar en dos plantas a la vez. Encuentra pares de accesos de la misma persona en lugares con al menos 8 plantas de diferencia (valor absoluto) y menos de 60 segundos entre sí. Devuelve nombre, apellido, lugar_origen (el primero en el tiempo), lugar_destino y segundos entre ambos.`,solution:`SELECT p.nombre, p.apellido, la.nombre AS lugar_origen, lb.nombre AS lugar_destino,
  CAST(strftime('%s', b.momento) AS INTEGER) - CAST(strftime('%s', a.momento) AS INTEGER) AS segundos
FROM accesos a
JOIN accesos b ON b.persona_id = a.persona_id AND b.momento > a.momento
JOIN lugares la ON la.id = a.lugar_id
JOIN lugares lb ON lb.id = b.lugar_id
JOIN personas p ON p.id = a.persona_id
WHERE ABS(la.planta - lb.planta) >= 8
  AND CAST(strftime('%s', b.momento) AS INTEGER) - CAST(strftime('%s', a.momento) AS INTEGER) < 60`,ordered:!1,variantPatch:`INSERT INTO accesos (persona_id, lugar_id, momento) VALUES (2, 6, '2026-11-14 23:50:00'), (2, 1, '2026-11-14 23:50:30')`,hints:[`Une accesos con accesos (a y b) por persona_id, y exige b.momento > a.momento.`,`Cada acceso necesita su lugar: une lugares dos veces (la para a, lb para b). ABS(la.planta - lb.planta) >= 8.`,`… FROM accesos a JOIN accesos b ON b.persona_id = a.persona_id AND b.momento > a.momento JOIN lugares la ON … JOIN lugares lb ON … JOIN personas p ON … WHERE ABS(…) >= 8 AND (strftime('%s', b.momento) - strftime('%s', a.momento)) < 60`],debrief:`Solo hay un par imposible. La tarjeta de Tomás Ibarra abrió el ático (planta 12) a las 23:12:05 y volvió a leerse en el garaje (planta −2) 35 segundos después. Alguien tiene una copia de su tarjeta: la persona del ático no era Tomás.`,finding:{headline:`La tarjeta de Tomás está clonada`,story:`La misma tarjeta abrió el ático y, 35 segundos después, el garaje, catorce plantas más abajo. Tomás Ibarra estaba en el garaje; quien subió al ático usó una copia. Quien subió es el asesino.`,updates:[{suspectId:`tomas`,status:`descartado`,note:`Su tarjeta fue clonada: él estaba en el garaje.`}]}},{id:`09-matriculas`,number:9,title:`Coches en el garaje`,concept:`CTE (WITH) · ROW_NUMBER() OVER · PARTITION BY`,lesson:[{kind:`text`,text:`Una CTE (WITH nombre AS (…)) es una consulta con nombre que puedes usar a continuación, como si fuera una tabla temporal. Divide un problema grande en pasos legibles.`},{kind:`code`,sql:`WITH ordenadas AS (
  SELECT cliente_id, importe,
    ROW_NUMBER() OVER (
      PARTITION BY cliente_id
      ORDER BY fecha DESC
    ) AS orden
  FROM pedidos
)
SELECT * FROM ordenadas WHERE orden = 1;`},{kind:`text`,text:`Las funciones de ventana como ROW_NUMBER() OVER numeran filas dentro de cada grupo (PARTITION BY) según un orden, sin colapsarlas como hace GROUP BY. Aquí devuelve el último pedido de cada cliente.`}],mission:`Las cámaras del garaje leen matrículas al entrar y salir. Devuelve nombre, apellido, matricula y color de los vehículos que estaban DENTRO del garaje a las 23:30 del 14 de noviembre: aquellos cuya última lectura hasta esa hora es una 'entrada'. Ordénalos por matrícula.`,solution:`WITH ultima_lectura AS (
  SELECT matricula, sentido,
    ROW_NUMBER() OVER (PARTITION BY matricula ORDER BY momento DESC) AS orden
  FROM lecturas_matricula
  WHERE momento <= ${Y}
)
SELECT p.nombre, p.apellido, v.matricula, v.color
FROM ultima_lectura u
JOIN vehiculos v ON v.matricula = u.matricula
JOIN personas p ON p.id = v.persona_id
WHERE u.orden = 1 AND u.sentido = 'entrada'
ORDER BY v.matricula`,ordered:!0,variantPatch:`INSERT INTO lecturas_matricula (matricula, sentido, momento) VALUES ('DRC-0007', 'salida', '2026-11-14 23:00:00')`,bonus:{label:`Función de ventana con OVER`,pattern:/\bOVER\s*\(/i},hints:[`Para cada matrícula solo cuenta su lectura más reciente hasta las 23:30. Esa es la «última lectura».`,`ROW_NUMBER() OVER (PARTITION BY matricula ORDER BY momento DESC) numera 1 a la más reciente. Quédate con orden = 1 y sentido = 'entrada'.`,`WITH ultima_lectura AS (SELECT matricula, sentido, ROW_NUMBER() OVER (…) AS orden FROM lecturas_matricula WHERE momento <= '…') SELECT … FROM ultima_lectura u JOIN vehiculos v ON … JOIN personas p ON … WHERE u.orden = 1 AND …`],debrief:`Cuatro coches seguían dentro: un Mercedes negro, un Seat gris, un Audi azul y un Volvo blanco. El otro utilitario gris, el Renault de Valeria, salió a las 22:30. El único gris dentro del garaje a esa hora es de Elena Vidal, y entró a las 22:41, tal como contó Irene.`,finding:{headline:`El utilitario gris es de Elena`,story:`El Seat gris de Elena Vidal entró en el garaje a las 22:41 y no salió hasta las 23:33, justo después del crimen. Cuadra con el testimonio de Irene, que queda descartada. Elena no tiene coartada, tiene motivo económico y tenía su coche en el garaje.`,updates:[{suspectId:`elena`,status:`clave`,note:`Su Seat gris entró a las 22:41 y salió a las 23:33.`},{suspectId:`irene`,status:`descartado`,note:`Su testimonio coincide con las cámaras.`}]}},{id:`10-el-culpable`,number:10,title:`El culpable`,concept:`CTEs encadenadas · EXISTS · agregaciones`,lesson:[{kind:`text`,text:`Último caso: ya conoces todas las piezas. Para resolverlo de una vez, descompón el problema en CTEs, una por pista, y únelas al final. Cada CTE debe poder ejecutarse y comprobarse por separado.`},{kind:`code`,sql:`WITH pista_a AS (SELECT …),
     pista_b AS (SELECT …),
     pista_c AS (SELECT …)
SELECT p.nombre
FROM personas p
JOIN pista_a a ON a.persona_id = p.id
JOIN pista_b b ON b.persona_id = p.id
JOIN pista_c c ON c.persona_id = p.id;`},{kind:`text`,text:`Una persona que cumple todas las pistas aparece en todas las CTEs. Si falla una sola, desaparece al hacer el JOIN: así de simple. Ahora demuestra tu caso.`}],mission:`Acusa con datos. Encuentra a la persona que cumple las cuatro condiciones: (1) sin accesos entre 22:30 y 23:30; (2) propietaria de una empresa cuyas transferencias suman más de 100.000; (3) llamó a Julián al menos 2 veces (llamadas atendidas) entre 22:00 y 23:30; (4) su vehículo estaba dentro del garaje a las 23:30 (última lectura = entrada). Devuelve nombre, apellido, total (dinero recibido), llamadas y matricula.`,solution:`WITH sin_alibi AS (
  SELECT p.id FROM personas p
  WHERE NOT EXISTS (
    SELECT 1 FROM accesos a
    WHERE a.persona_id = p.id
      AND a.momento BETWEEN '2026-11-14 22:30:00' AND ${Y}
  )
),
dinero AS (
  SELECT e.propietario_id AS persona_id, SUM(t.importe) AS total
  FROM empresas e JOIN transferencias t ON t.empresa_id = e.id
  WHERE e.propietario_id IS NOT NULL
  GROUP BY e.propietario_id
  HAVING SUM(t.importe) > 100000
),
llamadas_clave AS (
  SELECT emisor_id AS persona_id, COUNT(*) AS llamadas
  FROM llamadas
  WHERE receptor_id = 1 AND duracion_seg > 0
    AND momento BETWEEN ${J} AND ${Y}
  GROUP BY emisor_id
  HAVING COUNT(*) >= 2
),
ultima AS (
  SELECT matricula, sentido,
    ROW_NUMBER() OVER (PARTITION BY matricula ORDER BY momento DESC) AS orden
  FROM lecturas_matricula
  WHERE momento <= ${Y}
),
coche_dentro AS (
  SELECT v.persona_id, v.matricula
  FROM vehiculos v
  JOIN ultima u ON u.matricula = v.matricula AND u.orden = 1 AND u.sentido = 'entrada'
)
SELECT p.nombre, p.apellido, d.total, c.llamadas, v.matricula
FROM personas p
JOIN sin_alibi s ON s.id = p.id
JOIN dinero d ON d.persona_id = p.id
JOIN llamadas_clave c ON c.persona_id = p.id
JOIN coche_dentro v ON v.persona_id = p.id`,ordered:!1,variantPatch:`UPDATE llamadas SET duracion_seg = 0 WHERE emisor_id = 4 AND momento = '2026-11-14 23:06:00'`,bonus:{label:`Dividido en CTEs`,pattern:/\bWITH\b/i},hints:[`Resuelve cada condición como una consulta independiente (una CTE) y comprueba que da lo esperado antes de unirlas.`,`(1) NOT EXISTS sobre accesos. (2) empresas + transferencias, GROUP BY propietario, HAVING SUM > 100000. (3) llamadas agrupadas por emisor con HAVING COUNT(*) >= 2. (4) ROW_NUMBER sobre lecturas_matricula + vehiculos.`,`WITH sin_alibi AS (…), dinero AS (…), llamadas_clave AS (…), coche_dentro AS (…) SELECT p.nombre, p.apellido, d.total, c.llamadas, v.matricula FROM personas p JOIN sin_alibi … JOIN dinero … JOIN llamadas_clave … JOIN coche_dentro …`],debrief:`Una sola persona satisface las cuatro condiciones: Elena Vidal. Dante tenía dinero, pero tenía coartada. Irene no tenía coartada, pero tampoco motivo. Rodrigo y Marina subieron al ático, pero ninguno cumple las otras tres pruebas. Solo Elena une medios, motivo y oportunidad.`,finding:{headline:`Elena Vidal`,story:`Sin coartada, 154.000 € en una empresa propia, dos llamadas para asegurarse de que Julián seguía en su despacho y un utilitario gris en el garaje. Con la tarjeta clonada de Tomás, subió, y no hay otra explicación para los datos. Es hora de acusar.`,updates:[{suspectId:`elena`,status:`clave`,note:`Cumple las cuatro pruebas.`},{suspectId:`rodrigo`,status:`descartado`,note:`A las 23:09 ya estaba en el vestíbulo y no cumple las otras pruebas.`},{suspectId:`marina`,status:`descartado`,note:`Estaba en la terraza a las 23:20 y no cumple las otras pruebas.`}]}}],ei={name:`Julián Ferrer`,bio:`Propietario del Gran Hotel Mirador, 61 años. Hallado muerto en su despacho del ático a las 23:38 de la noche del 14 de noviembre, durante la gala anual.`},Z=[{id:`marina`,name:`Marina Quiroga`,role:`Esposa`,bio:`Discutió con Julián esa noche por el testamento.`},{id:`rodrigo`,name:`Rodrigo Salas`,role:`Gerente`,bio:`Dirige el día a día del hotel. Acumulaba desacuerdos con Julián.`},{id:`elena`,name:`Elena Vidal`,role:`Contable`,bio:`Lleva las cuentas del hotel desde hace nueve años.`},{id:`tomas`,name:`Tomás Ibarra`,role:`Jefe de seguridad`,bio:`Controla las tarjetas de acceso de todo el edificio.`},{id:`carla`,name:`Carla Núñez`,role:`Chef`,bio:`Sirvió doscientos cubiertos esa noche.`},{id:`dante`,name:`Dante Roca`,role:`Socio inversor`,bio:`Tiene dinero invertido en el hotel y un carácter áspero.`},{id:`lucia`,name:`Lucía Paredes`,role:`Recepcionista`,bio:`Turno de noche en el vestíbulo.`},{id:`gaspar`,name:`Gaspar Leal`,role:`Camarero`,bio:`Atendía el Bar Mirador. Encontró el cuerpo.`},{id:`irene`,name:`Irene Solís`,role:`Periodista`,bio:`Cubría la gala para la prensa local.`},{id:`valeria`,name:`Valeria Mora`,role:`Abogada`,bio:`Abogada personal de Julián.`}],ti={title:`Caso cerrado`,text:[`Elena Vidal llevaba dos años desviando dinero del hotel a Consultoría Aurora SL, una empresa a su nombre. Julián lo descubrió y se lo dijo a Valeria: al día siguiente despediría a alguien de finanzas.`,`Aquella noche Elena llamó dos veces a Julián para asegurarse de que seguía en el despacho, aparcó su utilitario gris en el garaje y, con una copia de la tarjeta de Tomás Ibarra hecha en la sala de contabilidad, subió en el ascensor privado.`,`El error fue el reloj: la tarjeta original pasó por el garaje 35 segundos después de abrir el ático. Una tarjeta no puede estar en dos plantas a la vez. Tus consultas lo demostraron.`]};function ni(e,t,n){let r=new Map(n.map(e=>[e.id,{suspect:e,status:`pendiente`,notes:[]}]));for(let n of t)if(e.chapters[n.id]?.solved)for(let e of n.finding.updates){let t=r.get(e.suspectId);t&&(t.status=e.status,t.notes.push({chapterNumber:n.number,text:e.note}))}return[...r.values()]}var ri={pendiente:`Sin evaluar`,sospechoso:`Sospechoso`,descartado:`Descartado`,clave:`Clave`};function ii(e){let t=e.store.state,n=ni(t,X,Z),r=y(t)===X.length,i=n.map(({suspect:e,status:t,notes:n})=>I(`article`,{class:`card suspect ${t===`descartado`?`is-discarded`:``}`},I(`header`,null,I(`div`,null,I(`h3`,{text:e.name}),I(`p`,{class:`muted`,style:`margin:0`,text:e.role})),I(`span`,{class:`status status-${t}`,text:ri[t]})),I(`p`,{class:`muted`,text:e.bio}),n.length?I(`ul`,null,...n.map(e=>I(`li`,{text:`Cap. ${e.chapterNumber}: ${e.text}`}))):null));return I(`div`,{class:`stack`},I(`p`,{class:`kicker`,text:`Pizarra del caso`}),I(`h2`,{text:`Sospechosos`}),I(`div`,{class:`paper`},I(`p`,{class:`kicker`,text:`Víctima`}),I(`p`,{text:`${ei.name}. ${ei.bio}`})),I(`div`,{class:`suspects`},...i),r?I(`a`,{class:`btn btn-primary btn-block`,href:`#/acusar`,text:`Presentar la acusación`}):I(`p`,{class:`muted`,text:`La pizarra se completa a medida que resuelves capítulos.`}))}var ai=X.map(e=>e.id);function oi(e){let t=e.store.state,n=X.map(e=>{let n=b(t,ai,e.id),r=t.chapters[e.id];return I(`li`,null,I(`a`,{class:`chapter-link`,href:n?`#/caso/${e.id}`:`#/caso`,"aria-disabled":String(!n)},I(`span`,{class:`chapter-number`,text:String(e.number).padStart(2,`0`)}),I(`div`,null,I(`h3`,{text:e.title}),I(`small`,{text:e.concept})),r?.solved?I(`span`,{class:`stamp stamp-ok`,text:`${r.score} pts`}):I(`span`,{class:`muted mono`,text:n?`Abierto`:`Cerrado`})))});return I(`div`,{class:`stack`},I(`p`,{class:`kicker`,text:`Expediente`}),I(`h2`,{text:`Los diez capítulos`}),I(`p`,{class:`muted`,text:`Cada informe desbloquea el siguiente. La dificultad sube: de un SELECT sencillo a CTEs y funciones de ventana.`}),I(`ol`,{class:`chapter-list`},...n))}var si=X.map(e=>e.id);function ci(e,t){let n=X.find(e=>e.id===t);if(!n)return ui(`No encuentro ese capítulo.`,e);if(!b(e.store.state,si,t))return ui(`Este capítulo sigue bajo llave: resuelve el anterior primero.`,e);let r=I(`div`,{class:`stack`,"aria-live":`polite`}),i=I(`div`),a=V({initial:or(t)??`-- ${n.title}
`,chips:er,label:`Consulta SQL`,onChange:e=>sr(t,e),onRunShortcut:()=>void s()}),o;async function s(){let t=a.value(),n=T(t);n.allowed?(R(i,I(`p`,{class:`muted`,text:`Ejecutando…`})),R(i,K(await e.explore.run(t)))):R(i,I(`div`,{class:`note note-warn`,role:`alert`},I(`p`,{text:n.reason})))}async function c(t){t.disabled=!0,R(r,I(`p`,{class:`muted`,text:`El inspector revisa tu informe…`}));try{await l(await e.evaluator.evaluate(n,a.value()))}finally{t.disabled=!1}}async function l(t){switch(t.kind){case`blocked`:return R(r,Q(`warn`,[t.reason]));case`error`:return R(r,Q(`error`,[t.message]));case`incorrect`:case`hardcoded`:{e.store.update(e=>ee(e,n.id));let i=t.kind===`hardcoded`?`Respuesta sospechosa`:`El informe no cuadra`;return R(r,Q(`error`,t.feedback,i))}case`correct`:{let i=e.store.state.chapters[n.id],a=u({mode:e.store.state.mode,failedAttempts:i?.failedAttempts??0,hintsUsed:i?.hintsUsed??0,techniqueBonus:t.techniqueBonus});e.store.update(e=>ne(e,n.id,a)),R(r,li(e,n,{score:a,bonus:t.techniqueBonus?n.bonus?.label:void 0})),r.scrollIntoView({behavior:`smooth`,block:`start`})}}}let d=I(`button`,{class:`btn btn-primary`,type:`button`,text:`Entregar informe`});d.addEventListener(`click`,()=>void c(d));let f=e.store.state.chapters[t]?.solved===!0;f&&R(r,li(e,n,{}));let p=I(`div`,{class:`stack`},I(`div`,{class:`paper`},I(`p`,{class:`kicker`,text:`Orden del inspector`}),I(`p`,{text:n.mission})),W(n.lesson,!f&&!e.store.state.chapters[t]?.failedAttempts),I(`button`,{class:`btn btn-primary btn-block`,type:`button`,text:`Ir a la consola`,on:{click:()=>o.select(`consola`)}})),m=I(`div`,{class:`stack`},I(`details`,null,I(`summary`,{text:`Recordar la misión`}),I(`div`,{class:`body`},I(`p`,{text:n.mission}))),a.element,I(`div`,{class:`btn-row`},I(`button`,{class:`btn btn-quiet`,type:`button`,text:`Ejecutar`,on:{click:()=>void s()}}),d),i,r,U(e,t,n.hints)),h=I(`div`,{class:`stack`},I(`p`,{class:`muted`,text:`Tablas del expediente. Pulsa «Ver 5 filas» para curiosear.`}),q(e.schema,e=>{a.set(`SELECT * FROM ${e} LIMIT 5;`),o.select(`consola`),s()}));return o=ir([{id:`mision`,label:`Misión`,panel:p},{id:`consola`,label:`Consola`,panel:m},{id:`esquema`,label:`Esquema`,panel:h}],f?`consola`:`mision`,`cap-${n.number}`),I(`div`,{class:`stack`},I(`div`,{class:`screen-head`},I(`a`,{class:`back`,href:`#/caso`,"aria-label":`Volver a los capítulos`,text:`← Caso`}),I(`div`,null,I(`p`,{class:`kicker`,style:`margin:0`,text:`Capítulo ${n.number} · ${n.concept}`}),I(`h2`,{text:n.title}))),o.element)}function Q(e,t,n){return I(`div`,{class:`note note-${e}`,role:`alert`},n?I(`p`,{class:`kicker`,text:n}):null,...t.map(e=>I(`p`,{text:e})))}function li(e,t,n){let r=e.store.state.chapters[t.id],i=t.number===X.length,a=X[t.number],o=n.score??r?.score??0;return I(`section`,{class:`card stack`},I(`span`,{class:`stamp stamp-ok ${n.score===void 0?``:`stamp-big`}`,text:`Informe aceptado`}),I(`h3`,{text:t.finding.headline}),I(`p`,{text:t.finding.story}),I(`p`,{class:`mono muted`,text:`+${o} puntos${n.bonus?` · bonus de técnica: ${n.bonus}`:``} · total ${v(e.store.state)} (${f(v(e.store.state))})`}),I(`details`,null,I(`summary`,{text:`Cómo lo resolvería el comisario`}),I(`div`,{class:`body stack`},z(t.solution),I(`p`,{text:t.debrief}))),i?I(`a`,{class:`btn btn-primary btn-block`,href:`#/acusar`,text:`Presentar la acusación`}):I(`a`,{class:`btn btn-primary btn-block`,href:`#/caso/${a.id}`,text:`Siguiente: ${a.title}`}),I(`a`,{class:`btn btn-quiet btn-block`,href:`#/pizarra`,text:`Ver la pizarra`}))}function ui(e,t){return I(`div`,{class:`stack`},I(`div`,{class:`note note-warn`},I(`p`,{text:e})),I(`button`,{class:`btn btn-block`,type:`button`,text:`Volver al caso`,on:{click:()=>t.go(`#/caso`)}}))}var di={aprendiz:{name:`Aprendiz`,detail:`Pistas gratis. Puntos ×0,5. Para aprender sin presión.`},detective:{name:`Detective`,detail:`Cada pista cuesta puntos. Puntos ×1. El modo recomendado.`},comisario:{name:`Comisario`,detail:`Sin pistas. Puntos ×1,5. Solo para quien ya domina SQL.`}};function ea(e){let n=I(`p`,{class:`muted`,"aria-live":`polite`}),r=I(`div`,{class:`segmented`,role:`group`,"aria-label":`Dificultad`}),i=()=>{let a=e.store.state.mode;n.textContent=di[a].detail,R(r,...t.map(t=>I(`button`,{type:`button`,text:di[t].name,"aria-pressed":String(t===a),on:{click:()=>(e.store.update(e=>re(e,t)),i())}})))};i();let a=e.store.state,o=function(e,t){return t.find(t=>!e.chapters[t.id]?.solved)}(a,X),s=y(a)>0,c=o?I(`a`,{class:`btn btn-primary btn-block`,href:`#/caso/${o.id}`,text:s?`Continuar: capítulo ${o.number}`:`Abrir el expediente`}):I(`a`,{class:`btn btn-primary btn-block`,href:`#/acusar`,text:`Presentar la acusación`}),l=B.filter(e=>a.chapters[e.id]?.solved).length;return I(`div`,{class:`stack-lg`},I(`header`,{class:`stack`},I(`p`,{class:`kicker`,text:`Exp. 14-11-26 · Gran Hotel Mirador`}),I(`h1`,{text:`Quién mató a Julián Ferrer`}),I(`p`,{class:`lead`,text:`Un crimen, diez capítulos y una base de datos. Escribe SQL para descubrir al asesino y aprende a modelar datos por el camino.`})),I(`div`,{class:`tape`,"aria-hidden":`true`}),I(`section`,{class:`stack`},c,I(`a`,{class:`btn btn-quiet btn-block`,href:`#/academia`,text:`Academia de modelado de datos`})),I(`section`,{class:`card stack`},I(`p`,{class:`kicker`,text:`Tu carrera`}),I(`p`,{class:`mono`},`${f(v(a))} · ${v(a)} puntos · caso ${y(a)}/${X.length} · academia ${l}/${B.length}`)),I(`section`,{class:`stack`},I(`h2`,{text:`Dificultad`}),r,n),I(`section`,{class:`stack`},I(`h2`,{text:`Cómo se juega`}),I(`p`,{text:`Cada capítulo enseña un concepto de SQL y te plantea una pregunta del caso. Escribes una consulta, la ejecutas contra el archivo policial y entregas tu informe. Si coincide con lo que la verdad dicta, avanzas.`}),I(`p`,{text:`Las pistas restan puntos y las respuestas «de memoria» se detectan: el inspector prueba tu consulta con datos distintos.`})))}var ta=`elena`;function na(e){if(y(e.store.state)<X.length)return I(`div`,{class:`stack`},I(`div`,{class:`note note-warn`},I(`p`,{text:`Aún no tienes pruebas suficientes. Resuelve los diez capítulos antes de acusar.`})),I(`a`,{class:`btn btn-block`,href:`#/caso`,text:`Volver al caso`}));let t=I(`div`,{class:`stack`});if(e.store.state.accusation===ta)return R(t,ra(e)),t;let n=I(`div`,{"aria-live":`polite`}),r=I(`form`,{class:`stack`,on:{submit:i=>{i.preventDefault();let a=new FormData(r).get(`culpable`);if(typeof a!=`string`)return R(n,I(`div`,{class:`note note-warn`,role:`alert`},I(`p`,{text:`Elige a quién acusas.`})));if(a!==ta){let e=Z.find(e=>e.id===a)?.name??`esa persona`;return R(n,I(`div`,{class:`note note-error`,role:`alert`},I(`p`,{text:`La fiscal rechaza la acusación: nada en tus consultas sitúa a ${e} con medios, motivo y oportunidad. Revisa la pizarra.`})))}e.store.update(e=>ie(e,a)),R(t,ra(e))}}},...Z.map(e=>I(`label`,{class:`radio-card`},I(`input`,{type:`radio`,name:`culpable`,value:e.id}),I(`span`,null,I(`strong`,{text:e.name}),I(`br`),I(`span`,{class:`muted`,text:e.role})))),I(`button`,{class:`btn btn-primary btn-block`,type:`submit`,text:`Presentar acusación`}),n);return R(t,I(`p`,{class:`kicker`,text:`Última decisión`}),I(`h2`,{text:`¿A quién acusas?`}),I(`p`,{class:`muted`,text:`Tus consultas ya lo dicen todo. Elige con la pizarra delante.`}),r),t}function ra(e){let t=v(e.store.state);return I(`div`,{class:`stack`},I(`span`,{class:`stamp stamp-ok stamp-big`,text:ti.title}),I(`h2`,{text:`Elena Vidal, detenida`}),I(`div`,{class:`tape`,"aria-hidden":`true`}),...ti.text.map(e=>I(`p`,{text:e})),I(`section`,{class:`card`},I(`p`,{class:`kicker`,text:`Tu expediente`}),I(`p`,{class:`mono`,text:`${f(t)} · ${t} puntos · modo ${e.store.state.mode}`})),I(`a`,{class:`btn btn-primary btn-block`,href:`#/academia`,text:`Sigue con la Academia de modelado`}),I(`a`,{class:`btn btn-quiet btn-block`,href:`#/caso`,text:`Repasar capítulos`}))}var ia=[{href:`#/`,label:`Inicio`,match:e=>e===`/`},{href:`#/caso`,label:`Caso`,match:e=>e.startsWith(`/caso`)||e.startsWith(`/acusar`)},{href:`#/pizarra`,label:`Pizarra`,match:e=>e.startsWith(`/pizarra`)},{href:`#/academia`,label:`Academia`,match:e=>e.startsWith(`/academia`)}];function aa(e,t){let n=I(`span`,{class:`score`}),r=I(`main`,{id:`contenido`,tabindex:-1}),i=I(`nav`,{class:`bottomnav`,"aria-label":`Principal`}),a=()=>{R(n,I(`strong`,{text:String(v(t.store.state))}),` pts`)},o=()=>{let e=location.hash.replace(/^#/,``)||`/`;a(),R(i,...ia.map(t=>I(`a`,{href:t.href,text:t.label,...t.match(e)?{"aria-current":`page`}:{}}))),R(r,oa(e,t)),window.scrollTo({top:0}),document.title=`Expediente Mirador · Aprende SQL resolviendo un crimen`};t.store.subscribe(a),window.addEventListener(`hashchange`,o),R(e,I(`div`,{class:`shell`},I(`a`,{class:`visually-hidden`,href:`#contenido`,text:`Saltar al contenido`}),I(`header`,{class:`topbar`},I(`a`,{class:`brand`,href:`#/`},`Expediente `,I(`b`,{text:`Mirador`})),n),r,i)),o()}function oa(e,t){let[n,r]=e.split(`/`).filter(Boolean);switch(n){case void 0:return ea(t);case`caso`:return r?ci(t,r):oi(t);case`pizarra`:return ii(t);case`acusar`:return na(t);case`academia`:return r?ur(t,r):lr(t);default:return I(`div`,{class:`note note-warn`},I(`p`,{text:`Esa página no existe.`}),I(`a`,{href:`#/`,text:`Volver al inicio`}))}}var $=document.getElementById(`app`);(async function(){R($,I(`div`,{class:`loading`},I(`p`,{class:`kicker`,text:`Abriendo el archivo policial…`})));let t=new de(()=>new Worker(new URL(new URL(`sqlWorker-Cc0rflvz.js`,import.meta.url).href,``+import.meta.url),{type:`module`})),n=await t.openSession({script:e}),r=await n.snapshot();n.dispose();let i=await t.openSession({bytes:r,readOnly:!0}),a=(()=>{try{return window.localStorage}catch{return{getItem:()=>null,setItem:()=>void 0}}})();aa($,{engine:t,evaluator:new un(t,r),modeling:new an(t),explore:i,schema:await M(i),store:new tt(new ce(a)),go:e=>{location.hash=e}})})().catch(e=>{console.error(e),R($,I(`div`,{class:`loading`},I(`h2`,{text:`No se pudo abrir el archivo`}),I(`p`,{class:`muted`,text:`Tu navegador no pudo iniciar la base de datos. Prueba a recargar o a usar un navegador actualizado.`})))});