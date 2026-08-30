import { useMemo, useState, useEffect, useRef, createContext, useContext } from "react";
import {
  LayoutGrid, Boxes, Sprout, FlaskConical, Wrench, Package, CalendarDays, DoorOpen,
  Activity, Wallet, Send, Settings, ShieldCheck, Plus, Pencil, Trash2, X, ChevronRight,
  AlertTriangle, LogOut, Ruler, Ban, Menu, Receipt, Maximize2, Minimize2, Dna, RotateCcw, Gauge, TrendingUp, Flower2, Leaf, Lock, Unlock, Layers,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, Brush,
} from "recharts";

/* ============================== TEMA ============================== */
const C = {
  bg: "#121316", fg: "#FFFFFF",
  surface: "#17191D", surface2: "#1D2024",
  card: "#16181C", primary: "#C6DE44",
  primaryFg: "#14150A", muted: "#8A8F98",
  accent: "#7E9468", destructive: "#E8927E",
  warning: "#B4AC6E", border: "#24262B",
  borderStrong: "#34373D", input: "#1A1C20",
  chart1: "#C6DE44", chart2: "#7E9468", chart3: "#B4AC6E",
};
// Paleta tomada directo de la captura de referencia (dashboard "Inicio" estilo Growcast): negro casi puro + verde lima único como acento
// Paleta fusionada: uploads/IMG_9138 (rojo/violeta/celeste/verde/turquesa) + verde lima + azul claro + colores de Discord (blurple/rojo/amarillo/fucsia/greyple)
const uid = () => "id_" + Math.random().toString(36).slice(2, 10);
const money = (n) => "$" + Number(n ?? 0).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const num = (n, d = 1) => (n == null ? "—" : Number(n).toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d }));
const fechaHora = (d) => (d ? new Date(d).toLocaleString("es-AR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }) : "—");
const fecha = (d) => (d ? new Date(d).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "2-digit" }) : "—");
const hora = (d) => (d ? new Date(d).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false }) : "—");
const hoyA = (h, m = 0) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.getTime(); };
const esHoy = (ts) => { const d = new Date(ts), n = new Date(); return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate(); };

/* ============================== SEED DATA (en memoria — reemplaza a Supabase) ============================== */
const USUARIOS_SEED = [
  { id: "u1", nombre: "Martín Rossi", email: "admin@terps.local", rol: "admin" },
  { id: "u2", nombre: "Lucía Fernández", email: "lucia@terps.local", rol: "operario" },
  { id: "u3", nombre: "Diego Paz", email: "diego@terps.local", rol: "operario" },
];
const SALAS = ["Floración", "Vegetación", "Propagación", "Secadero & Hashlab", "Otros espacios & infraestructura", "Otros equipos & depósito"];
const SECTORES_SEED = [
  { id: "s1", nombre: "Rack 2", activo: true, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mRack1" },
  { id: "s2", nombre: "Rack 3", activo: true, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mRack2" },
  { id: "s3", nombre: "Rack 4", activo: true, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mRack2" },
  { id: "s4", nombre: "Cocotek", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mRack1" },
  { id: "s6", nombre: "Coco 1", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mRack3" },
  { id: "s8", nombre: "Coco 2", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mRack3" },
  { id: "s9", nombre: "Coco 3", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mRack4" },
  { id: "s10", nombre: "Coco 4", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mRack4" },
  { id: "s11", nombre: "Isla 1", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Sustrato", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mIsla5" },
  { id: "s12", nombre: "Isla 2", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Sustrato", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Floración", medidor_asignado: "mIsla6" },
  { id: "s13", nombre: "Madres", activo: true, capacidad: 12, tipo_cultivo: "Indoor - Sustrato", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Vegetación", medidor_asignado: null },
  { id: "s14", nombre: "RackVeg", activo: true, capacidad: 12, tipo_cultivo: "Indoor - Coco", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Vegetación", medidor_asignado: null },
  { id: "s15", nombre: "Pileta 1", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Sustrato", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Vegetación", medidor_asignado: null },
  { id: "s16", nombre: "Pileta 2", activo: false, capacidad: 12, tipo_cultivo: "Indoor - Sustrato", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Vegetación", medidor_asignado: null },
  { id: "s17", nombre: "Carpa Clones", activo: true, capacidad: 12, tipo_cultivo: "Propagación", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Propagación", medidor_asignado: null },
  { id: "s18", nombre: "Clones en 500ml", activo: false, capacidad: 12, tipo_cultivo: "Propagación", area_m2: 3, ancho_m: 1, largo_m: 3, columnas_editor: 3, filas_editor: 6, sala: "Propagación", medidor_asignado: null },
];
const LOTES_SEED = [
  { id: "l1", nombre: "Lote GG4-06", genetica: "Gorilla Glue #4", sector_id: "s2", etapa: "floracion", peso_seco_g: null, watts_totales: 2400 },
  { id: "l2", nombre: "Lote ZK-03", genetica: "Zkittlez", sector_id: "s1", etapa: "vegetativo", peso_seco_g: null, watts_totales: 1200 },
  { id: "l3", nombre: "Lote GG4-05", genetica: "Gorilla Glue #4", sector_id: "s2", etapa: "finalizado", peso_seco_g: 2180, watts_totales: 2400 },
];
const PLANTAS_SEED = [
  { id: "p1", codigo: "#M-GG4-01", lote_id: "l1", sector_id: "s2", genetica: "Gorilla Glue #4", altura_cm: 98, nodos: 12, vitalidad: 95, estrellas: 3, notas: "" },
  { id: "p2", codigo: "#M-GG4-02", lote_id: "l1", sector_id: "s2", genetica: "Gorilla Glue #4", altura_cm: 92, nodos: 11, vitalidad: 85, estrellas: 1, notas: "" },
  { id: "p3", codigo: "#M-GG4-04", lote_id: "l1", sector_id: "s2", genetica: "Gorilla Glue #4", altura_cm: 103, nodos: 13, vitalidad: 100, estrellas: 4, notas: "" },
  { id: "p4", codigo: "#M-GG4-05", lote_id: "l1", sector_id: "s2", genetica: "Gorilla Glue #4", altura_cm: 79, nodos: 10, vitalidad: 55, estrellas: 0, notas: "" },
  { id: "p5", codigo: "#M-ZK-01", lote_id: "l2", sector_id: "s1", genetica: "Zkittlez", altura_cm: 54, nodos: 8, vitalidad: 80, estrellas: 2, notas: "" },
  { id: "p6", codigo: "#M-ZK-04", lote_id: "l2", sector_id: "s1", genetica: "Zkittlez", altura_cm: 44, nodos: 7, vitalidad: 35, estrellas: 0, notas: "" },
];
const PLANTA_EVENTOS_SEED = [
  { id: "e1", planta_id: "p1", tipo: "alimentacion", titulo: "Riego + nutrición Bloom", descripcion: "EC 2.1 / pH 6.0 · 3.2 L", fecha: Date.now() - 2 * 86400000, problema: false },
  { id: "e2", planta_id: "p1", tipo: "foto", titulo: "Foto de seguimiento", descripcion: "Cogollos formando bien", fecha: Date.now() - 1 * 86400000, problema: false },
  { id: "e3", planta_id: "p4", tipo: "evento", titulo: "Deficiencia de calcio", descripcion: "Manchas necróticas en hojas medias", fecha: Date.now() - 3 * 86400000, problema: true },
  { id: "e4", planta_id: "p6", tipo: "evento", titulo: "Estrés lumínico", descripcion: "Blanqueo en punta", fecha: Date.now() - 5 * 86400000, problema: true },
];
const NUTRIENTES_SEED = [
  { id: "n1", nombre: "Sensi Grow A", tipo: "Base", marca: "Advanced Nutrients", stock_actual: 4200, unidad: "ml", costo_unitario: 0.042, stock_minimo: 1000 },
  { id: "n2", nombre: "Sensi Grow B", tipo: "Base", marca: "Advanced Nutrients", stock_actual: 4100, unidad: "ml", costo_unitario: 0.042, stock_minimo: 1000 },
  { id: "n3", nombre: "Sensi Bloom A", tipo: "Base", marca: "Advanced Nutrients", stock_actual: 3000, unidad: "ml", costo_unitario: 0.048, stock_minimo: 1000 },
  { id: "n4", nombre: "Big Bud", tipo: "Aditivo", marca: "Advanced Nutrients", stock_actual: 900, unidad: "ml", costo_unitario: 0.11, stock_minimo: 500 },
  { id: "n5", nombre: "CalMag", tipo: "Aditivo", marca: "General Hydroponics", stock_actual: 450, unidad: "ml", costo_unitario: 0.03, stock_minimo: 800 },
];
const HISTORIAL_CARPETAS_SEED = [
  { id: "hc1", nombre: "Plantas 2025", creada: Date.now() - 200 * 86400000 },
  { id: "hc2", nombre: "Plantas 2026", creada: Date.now() - 30 * 86400000 },
];
const PLANTAS_HISTORIAL_SEED = [
  { id: "ph1", codigo: "#M-ZK-09", carpeta_id: "hc1", genetica: "Zkittlez", altura_cm: 118, nodos: 14, vitalidad: 90, estrellas: 5, notas: "Cosecha 2025, buen rendimiento", fecha_finalizacion: Date.now() - 210 * 86400000 },
  { id: "ph2", codigo: "#M-GG4-02X", carpeta_id: "hc1", genetica: "Gorilla Glue #4", altura_cm: 105, nodos: 12, vitalidad: 70, estrellas: 2, notas: "Cosecha 2025", fecha_finalizacion: Date.now() - 195 * 86400000 },
];
const GENETICAS_SEED = [
  { id: "gen1", nombre: "Gorilla Glue #4", tipo: "Híbrida", comentarios: "Resinosa, olor a diesel, buena para extracción. Floración ~9 semanas." },
  { id: "gen2", nombre: "Zkittlez", tipo: "Índica", comentarios: "Sabor frutal, floración rápida, buena respuesta al Bloom Fuerte AN." },
];
const DIETAS_SEED = [
  { id: "d1", nombre: "Veg Base AN", etapa: "vegetativo", componentes: "Sensi Grow A 2ml/L, Sensi Grow B 2ml/L, CalMag 1ml/L", ec_objetivo: 1.4, ph_objetivo: 5.9, marca_referencia: "Advanced Nutrients" },
  { id: "d2", nombre: "Bloom Fuerte AN", etapa: "floracion", componentes: "Sensi Bloom A 3ml/L, Sensi Bloom B 3ml/L, Big Bud 2ml/L", ec_objetivo: 2.1, ph_objetivo: 6.0, marca_referencia: "Advanced Nutrients" },
];
const EQUIPOS_SEED = [
  { id: "eq1", nombre: "LED Panel 1 - Rack 3", tipo: "Iluminación", sector_id: "s2", sala: "Floración", watts: 600, amps: 2.7, horas_dia: 12, activo: true },
  { id: "eq2", nombre: "Extractor 8\" Rack 3", tipo: "Ventilación", sector_id: "s2", sala: "Floración", watts: 180, amps: 0.8, horas_dia: 24, activo: true },
  { id: "eq3", nombre: "LED Rack 2", tipo: "Iluminación", sector_id: "s1", sala: "Vegetación", watts: 480, amps: 2.1, horas_dia: 18, activo: true },
  { id: "eq4", nombre: "Deshumidificador Rack 3", tipo: "Clima", sector_id: "s2", sala: "Floración", watts: 320, amps: 1.5, horas_dia: 20, activo: true },
  { id: "eq5", nombre: "Aire Acondicionado Rack 4", tipo: "Clima", sector_id: "s3", sala: "Floración", watts: 900, amps: 4.1, horas_dia: 16, activo: true },
  { id: "eq6", nombre: "Secadora industrial", tipo: "Clima", sector_id: null, sala: "Secadero & Hashlab", watts: 750, amps: 3.3, horas_dia: 10, activo: true },
  { id: "eq7", nombre: "Extractora de hash (bubble bags)", tipo: "Otro", sector_id: null, sala: "Secadero & Hashlab", watts: 250, amps: 1.1, horas_dia: 4, activo: true },
  { id: "eq8", nombre: "Grupo electrógeno", tipo: "Otro", sector_id: null, sala: "Otros espacios & infraestructura", watts: 5000, amps: 21, horas_dia: 0, activo: false },
  { id: "eq9", nombre: "Compresor de aire", tipo: "Otro", sector_id: null, sala: "Otros equipos & depósito", watts: 1100, amps: 4.8, horas_dia: 2, activo: true },
];
const MANTENIMIENTO_SEED = [
  { id: "m1", equipo_id: "eq2", fecha: "2026-06-20", descripcion: "Cambio de rodamiento y limpieza de turbina", costo: 18500 },
  { id: "m2", equipo_id: "eq4", fecha: "2026-07-02", descripcion: "Carga de gas y limpieza de filtros", costo: 42000 },
];
const TAREAS_SEED = [
  { id: "t1", sector_id: "s2", titulo: "Riego con Bloom Fuerte", descripcion: "EC 2.1 objetivo, medir runoff", fecha_hora: Date.now() + 4 * 3600000, responsable_id: "u3", estado: "pendiente", alarma_activa: true },
  { id: "t2", sector_id: "s1", titulo: "Defoliado selectivo", descripcion: "Quitar hojas bajas", fecha_hora: Date.now() + 86400000, responsable_id: "u2", estado: "pendiente", alarma_activa: true },
  { id: "t3", sector_id: "s2", titulo: "Mantenimiento extractor", descripcion: "Revisión mensual", fecha_hora: Date.now() - 86400000, responsable_id: "u1", estado: "vencida", alarma_activa: true },
  { id: "t4", sector_id: "s3", titulo: "Corte de clones", descripcion: "30 esquejes de MM-ZK", fecha_hora: Date.now() + 3 * 86400000, responsable_id: "u3", estado: "pendiente", alarma_activa: true },
];
const GASTOS_SEED = [
  { id: "g1", categoria: "Nutrientes", descripcion: "Compra Sensi Bloom A+B 4L", monto: 96000, fecha: "2026-07-21", sector_id: "s2" },
  { id: "g2", categoria: "Reparaciones", descripcion: "Rodamiento extractor 8\"", monto: 18500, fecha: "2026-07-13", sector_id: "s2" },
  { id: "g3", categoria: "Electricidad", descripcion: "Factura eléctrica junio", monto: 215000, fecha: "2026-07-25", sector_id: null },
  { id: "g4", categoria: "Insumos", descripcion: "Macetas 20L x40", monto: 54000, fecha: "2026-07-03", sector_id: "s1" },
  { id: "g5", categoria: "Insumos", descripcion: "Sustrato coco 50L x10", monto: 72000, fecha: "2026-07-05", sector_id: "s1" },
  { id: "g6", categoria: "Otros", descripcion: "Guantes y descartables", monto: 9800, fecha: "2026-07-31", sector_id: null },
];
const ACCESO_SEED = [
  { id: "a1", usuario_id: "u2", sector_id: "s1", hora_ingreso: Date.now() - 2 * 3600000, hora_egreso: null },
  { id: "a2", usuario_id: "u3", sector_id: "s2", hora_ingreso: Date.now() - 6 * 3600000, hora_egreso: Date.now() - 3 * 3600000 },
];
const AUDITORIA_SEED = [
  { id: "au1", usuario_nombre: "Martín Rossi", accion: "crear", entidad_afectada: "lotes", entidad_id: "Lote GG4-06", timestamp: Date.now() - 6 * 86400000 },
  { id: "au2", usuario_nombre: "Diego Paz", accion: "editar", entidad_afectada: "plantas", entidad_id: "#M-GG4-04", timestamp: Date.now() - 2 * 86400000 },
];
// Puntuación semanal: cada planta recibe 1 evento por semana (positivo +1 / neutro 0 / negativo -1) según su salud
const PUNTAJES_SEED = [
  ...["p1"].map((id, i) => [1, 1, 0, 1].map((v, s) => ({ id: uid(), planta_id: id, semana: s + 1, valor: v }))).flat(),
  ...["p2"].map((id) => [0, 1, 0, -1].map((v, s) => ({ id: uid(), planta_id: id, semana: s + 1, valor: v }))).flat(),
  ...["p3"].map((id) => [1, 1, 1, 1].map((v, s) => ({ id: uid(), planta_id: id, semana: s + 1, valor: v }))).flat(),
  ...["p4"].map((id) => [-1, -1, 0, -1].map((v, s) => ({ id: uid(), planta_id: id, semana: s + 1, valor: v }))).flat(),
  ...["p5"].map((id) => [0, 0, 1, 0].map((v, s) => ({ id: uid(), planta_id: id, semana: s + 1, valor: v }))).flat(),
  ...["p6"].map((id) => [-1, 0, -1, -1].map((v, s) => ({ id: uid(), planta_id: id, semana: s + 1, valor: v }))).flat(),
];

const ETAPAS = ["clon", "vegetativo", "floracion", "secado", "curado", "finalizado"];

const RIEGOS_SEED = [
  { id: "r1", sector_id: "s2", tipo: "automatico", hora: hoyA(7, 0), pulsos: 3, duracion_seg: 90, volumen_l: 12, estado: "completado" },
  { id: "r2", sector_id: "s2", tipo: "automatico", hora: hoyA(13, 0), pulsos: 3, duracion_seg: 90, volumen_l: 12, estado: "programado" },
  { id: "r3", sector_id: "s2", tipo: "manual", hora: hoyA(18, 30), pulsos: 1, duracion_seg: 480, volumen_l: 15, estado: "programado" },
  { id: "r4", sector_id: "s1", tipo: "automatico", hora: hoyA(8, 0), pulsos: 2, duracion_seg: 60, volumen_l: 8, estado: "completado" },
  { id: "r5", sector_id: "s1", tipo: "automatico", hora: hoyA(16, 0), pulsos: 2, duracion_seg: 60, volumen_l: 8, estado: "programado" },
  { id: "r6", sector_id: "s13", tipo: "manual", hora: hoyA(9, 15), pulsos: 1, duracion_seg: 180, volumen_l: 4, estado: "completado" },
  { id: "r7", sector_id: "s17", tipo: "pulverizacion", hora: hoyA(11, 0), pulsos: 1, duracion_seg: 120, volumen_l: 2, estado: "completado" },
  { id: "r8", sector_id: "s6", tipo: "automatico", hora: hoyA(7, 30), pulsos: 2, duracion_seg: 60, volumen_l: 6, estado: "completado" },
];
const CLONES_SEED = [
  { id: "cl1", sector_id: "s17", fecha: hoyA(10, 0), genetica: "Zkittlez", cantidad: 24, estado: "programado" },
  { id: "cl2", sector_id: "s17", fecha: hoyA(8, 30), genetica: "Gorilla Glue #4", cantidad: 12, estado: "completado" },
];
const FUMIGACION_SEED = [
  { id: "f1", sector_id: "s1", fecha: hoyA(19, 0), producto: "Aceite de neem", estado: "programado" },
  { id: "f2", sector_id: "s2", fecha: hoyA(6, 0), producto: "Bacillus thuringiensis", estado: "completado" },
];
const CAJA_SEED = [
  { id: "cj1", fecha: new Date().toISOString().slice(0, 10), tipo: "Insumo", item: "Macetas 20L", cantidad: 40, unidad: "u", costo_unitario: 1350, proveedor: "Vivero Sur", sector_id: "s1" },
  { id: "cj2", fecha: new Date().toISOString().slice(0, 10), tipo: "Servicio", item: "Service extractor", cantidad: 1, unidad: "u", costo_unitario: 18500, proveedor: "ElectroFrío", sector_id: "s2" },
  { id: "cj3", fecha: new Date(Date.now() - 86400000).toISOString().slice(0, 10), tipo: "Insumo", item: "Sensi Bloom A+B 4L", cantidad: 2, unidad: "pack", costo_unitario: 48000, proveedor: "GrowShop Norte", sector_id: "s2" },
];
const CAPITAL_INICIAL_SEED = 500000;
const APORTES_MENSUALES_SEED = [
  { id: "ap1", mes: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 7), monto: 250000 },
  { id: "ap2", mes: new Date().toISOString().slice(0, 7), monto: 300000 },
];
const LOGIN_DESACTIVADO = true; // true = entra directo al Dashboard (modo pruebas). Poner en false para reactivar el login.

const CATEGORIAS_GASTO = ["Insumos", "Reparaciones", "Nutrientes", "Electricidad", "Otros"];
const TIPOS_CULTIVO = ["Indoor - Coco", "Indoor - Sustrato", "Indoor - Hidroponia", "Propagación", "Secado", "Curado", "Soporte"];
const TIPOS_EQUIPO = ["Iluminación", "Ventilación", "Clima", "Riego", "Otro"];

const VARIABLES_SENSOR = [
  { key: "temperatura", label: "Temp", unidad: "°C", base: 24.5, amp: 1.8, color: "#C6DE44" },
  { key: "humedad", label: "Humedad", unidad: "%", base: 58, amp: 7, color: "#C6DE44" },
  { key: "vpd", label: "VPD", unidad: "kPa", base: 1.15, amp: 0.25, color: "#C6DE44" },
  { key: "ph", label: "pH", unidad: "", base: 6.0, amp: 0.15, color: "#C6DE44" },
  { key: "ec", label: "EC", unidad: "mS/cm", base: 1.9, amp: 0.25, color: "#C6DE44" },
  { key: "orp", label: "ORP", unidad: "mV", base: 420, amp: 35, color: "#C6DE44" },
  { key: "temp_agua", label: "Temp. agua", unidad: "°C", base: 21, amp: 1.2, color: "#C6DE44" },
  { key: "ppfd", label: "PPFD", unidad: "µmol", base: 650, amp: 180, color: "#C6DE44" },
];
const TEMPORALIDADES = [
  { key: "1h", horas: 1, puntos: 12 },
  { key: "24h", horas: 24, puntos: 24 },
  { key: "7d", horas: 168, puntos: 28 },
  { key: "30d", horas: 720, puntos: 30 },
];
function hashSemilla(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 1000;
  return h / 100;
}
function generarSerieVariables(horasTotales = 24, puntos = 24, semilla = 0) {
  const out = [];
  for (let i = puntos - 1; i >= 0; i--) {
    const ts = Date.now() - (i / (puntos - 1 || 1)) * horasTotales * 3600000;
    const ang = (ts / 3600000) * 0.2617 + semilla;
    const fila = {
      ts,
      t: horasTotales <= 1.5
        ? new Date(ts).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })
        : horasTotales <= 30
          ? new Date(ts).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })
          : new Date(ts).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" }),
    };
    VARIABLES_SENSOR.forEach((v) => {
      fila[v.key] = +(v.base + v.amp * Math.sin(ang + v.key.length) + (Math.random() - 0.5) * v.amp * 0.18).toFixed(2);
    });
    out.push(fila);
  }
  return out;
}
function generarSerieSensores() {
  return generarSerieVariables(24, 24);
}
const vpdFueraDeRango = (v) => v < 0.8 || v > 1.4;
const calcDailyKwh = (w, h) => (Number(w || 0) * Number(h || 0)) / 1000;
const calcCostPerGram = (gastoTotal, gramos) => (gramos > 0 ? (gastoTotal / gramos).toFixed(2) : null);
const calcGramsPerWatt = (gramos, watts) => (watts > 0 ? (gramos / watts).toFixed(2) : null);

/* ============================== UI KIT ============================== */
function Button({ children, variant = "default", size = "md", className = "", ...props }) {
  const variants = {
    default: { border: C.borderStrong, bg: C.surface2, fg: C.fg, shadow: "none" },
    primary: { border: "transparent", bg: C.primary, fg: C.primaryFg, shadow: "0 0 0 1px color-mix(in oklab, " + C.primary + " 35%, transparent), 0 2px 14px -4px color-mix(in oklab, " + C.primary + " 55%, transparent)" },
    accent: { border: C.accent, bg: "color-mix(in oklab, " + C.accent + " 14%, transparent)", fg: C.accent, shadow: "none" },
    ghost: { border: "transparent", bg: "transparent", fg: C.muted, shadow: "none" },
    danger: { border: "transparent", bg: C.destructive, fg: "#FFFFFF", shadow: "none" },
  };
  const v = variants[variant];
  const sizes = { sm: "h-8 px-2.5 text-xs", md: "h-10 px-3.5 text-[13px]", icon: "h-9 w-9 shrink-0" };
  return (
    <button {...props} className={`inline-flex select-none items-center justify-center gap-1.5 rounded-xl border font-medium transition-all disabled:opacity-50 ${sizes[size]} ${className}`}
      style={{ borderColor: v.border, backgroundColor: v.bg, color: v.fg, boxShadow: v.shadow }}>
      {children}
    </button>
  );
}
function Panel({ title, right, children, className = "" }) {
  return (
    <section className={`flex flex-col overflow-hidden rounded-2xl border ${className}`} style={{ borderColor: "color-mix(in oklab, " + C.border + " 80%, transparent)", backgroundColor: C.card }}>
      {(title || right) && (
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b px-3 py-2" style={{ borderColor: C.border, backgroundColor: C.surface }}>
          <h2 className="truncate text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>{title}</h2>
          <div className="flex shrink-0 items-center gap-1">{right}</div>
        </header>
      )}
      <div className="min-w-0 flex-1 p-3">{children}</div>
    </section>
  );
}
function Stat({ label, value, sub, tone = "default" }) {
  const color = tone === "ok" ? C.primary : tone === "warn" ? C.warning : tone === "bad" ? C.destructive : C.fg;
  return (
    <div className="rounded-xl border px-3 py-2" style={{ borderColor: C.border, backgroundColor: C.surface }}>
      <div className="truncate text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>{label}</div>
      <div className="mt-0.5 font-mono text-xl font-semibold tabular-nums" style={{ color, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div className="mt-0.5 font-mono text-[11px]" style={{ color: C.muted }}>{sub}</div>}
    </div>
  );
}
function StatMini({ label, value, sub, icon: Icono, tone = "default" }) {
  const color = tone === "ok" ? C.primary : tone === "warn" ? C.warning : tone === "bad" ? C.destructive : C.fg;
  return (
    <div className="flex flex-col gap-1 border-l-2 py-0.5 pl-3" style={{ borderColor: color }}>
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>
        {Icono && <Icono className="h-3 w-3" />} {label}
      </div>
      <div className="font-mono text-2xl font-semibold tabular-nums" style={{ color, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div className="font-mono text-[10.5px]" style={{ color: C.muted }}>{sub}</div>}
    </div>
  );
}
function Badge({ children, tone = "muted" }) {
  const tones = {
    muted: { b: C.borderStrong, bg: C.surface2, fg: C.muted },
    ok: { b: C.primary, bg: "color-mix(in oklab, " + C.primary + " 12%, transparent)", fg: C.primary },
    warn: { b: C.warning, bg: "color-mix(in oklab, " + C.warning + " 12%, transparent)", fg: C.warning },
    bad: { b: C.destructive, bg: "color-mix(in oklab, " + C.destructive + " 12%, transparent)", fg: C.destructive },
    info: { b: C.accent, bg: "color-mix(in oklab, " + C.accent + " 12%, transparent)", fg: C.accent },
  };
  const t = tones[tone];
  return <span className="inline-flex items-center rounded-lg border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider" style={{ borderColor: t.b, backgroundColor: t.bg, color: t.fg }}>{children}</span>;
}
function Field({ label, children }) {
  return <label className="block min-w-0"><span className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>{label}</span><div className="mt-1">{children}</div></label>;
}
const controlStyle = { height: 44, width: "100%", borderRadius: 10, border: `1px solid ${C.borderStrong}`, backgroundColor: C.input, color: C.fg, padding: "0 10px", fontSize: 13, outline: "none" };
function Input(props) { return <input {...props} style={{ ...controlStyle, ...props.style }} />; }
function Textarea(props) { return <textarea {...props} style={{ ...controlStyle, height: 80, padding: "10px", ...props.style }} />; }
function Select(props) { return <select {...props} style={{ ...controlStyle, ...props.style }} />; }
function Tabla({ cols, rows, onRow, vacio = "Sin registros" }) {
  if (!rows.length) return <p className="px-1 py-6 text-center text-xs" style={{ color: C.muted }}>{vacio}</p>;
  return (
    <div className="-mx-3 overflow-x-auto">
      <table className="w-full min-w-max border-collapse text-[12px]">
        <thead><tr className="border-b" style={{ borderColor: C.border }}>
          {cols.map((c) => <th key={c.key} className="px-3 py-1.5 text-left text-[10px] font-medium uppercase tracking-wider" style={{ color: C.muted }}>{c.label}</th>)}
        </tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i} onClick={() => onRow?.(r)} className={`border-b last:border-0 ${onRow ? "cursor-pointer" : ""}`} style={{ borderColor: "color-mix(in oklab, " + C.border + " 60%, transparent)" }}>
              {cols.map((c) => <td key={c.key} className="px-3 py-2 align-middle font-mono">{c.render ? c.render(r) : (r[c.key] ?? "—")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Modal({ open, onClose, title, breadcrumb, children, wide, acciones }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" style={{ backgroundColor: "rgba(10,12,16,0.72)", backdropFilter: "blur(2px)" }} onClick={onClose}>
      <div className={`flex max-h-screen w-full flex-col border sm:max-h-[88vh] sm:rounded-2xl ${wide ? "sm:max-w-4xl" : "sm:max-w-2xl"}`} style={{ borderColor: C.borderStrong, backgroundColor: C.card, height: "100dvh", boxShadow: "0 0 0 1px color-mix(in oklab, " + C.primary + " 12%, transparent), 0 20px 60px -20px rgba(0,0,0,0.6)" }} onClick={(e) => e.stopPropagation()}>
        <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b px-4 py-3" style={{ borderColor: C.border }}>
          <div className="min-w-0">
            {breadcrumb && (
              <div className="flex min-w-0 items-center gap-1 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>
                {breadcrumb.map((b, i) => <span key={i} className="flex items-center gap-1">{i > 0 && <ChevronRight className="h-3 w-3" />}<span className="truncate">{b}</span></span>)}
              </div>
            )}
            <h3 className="truncate font-mono text-base font-semibold">{title}</h3>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {acciones}
            <Button variant="ghost" size="icon" onClick={onClose}><X className="h-5 w-5" /></Button>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

const PIN_ELIMINAR_DEFECTO = "0000";
const ConfirmacionEliminarContext = createContext(null);

function ConfirmacionEliminarProvider({ children }) {
  const [pendiente, setPendiente] = useState(null); // { onConfirmar, mensaje }
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const pedirConfirmacion = (onConfirmar, mensaje = "Esta acción no se puede deshacer.") => {
    setPendiente({ onConfirmar, mensaje });
    setPin("");
    setError(false);
  };

  const confirmar = (e) => {
    e.preventDefault();
    if (pin === PIN_ELIMINAR_DEFECTO) {
      pendiente?.onConfirmar();
      setPendiente(null);
      setPin("");
      setError(false);
    } else {
      setError(true);
      setPin("");
    }
  };

  return (
    <ConfirmacionEliminarContext.Provider value={pedirConfirmacion}>
      {children}
      <Modal open={!!pendiente} onClose={() => setPendiente(null)} title="Confirmar eliminación" breadcrumb={["Seguridad", "PIN"]}>
        <form onSubmit={confirmar} className="grid gap-3">
          <p className="text-[12px]" style={{ color: C.muted }}>{pendiente?.mensaje}</p>
          <Field label="PIN de confirmación">
            <Input type="password" inputMode="numeric" pattern="[0-9]*" maxLength={4} autoFocus value={pin}
              onChange={(e) => { setPin(e.target.value.replace(/\D/g, "").slice(0, 4)); setError(false); }}
              style={{ letterSpacing: "0.3em", textAlign: "center", fontSize: 18 }} />
          </Field>
          {error && <p className="text-[11px]" style={{ color: C.destructive }}>PIN incorrecto. Probá de nuevo.</p>}
          <div className="flex gap-2">
            <Button type="submit" variant="danger" className="flex-1">Confirmar y eliminar</Button>
            <Button type="button" variant="default" onClick={() => setPendiente(null)}>Cancelar</Button>
          </div>
        </form>
      </Modal>
    </ConfirmacionEliminarContext.Provider>
  );
}
function useConfirmarEliminar() {
  const ctx = useContext(ConfirmacionEliminarContext);
  return ctx || ((cb) => cb());
}

/* ============================== CRUD GENÉRICO (reemplaza CrudPage.tsx + db.ts) ============================== */
function renderCampo(c, actual) {
  const v = actual?.[c.name];
  if (c.type === "select") return <Select name={c.name} defaultValue={v ?? ""}><option value="">—</option>{c.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</Select>;
  if (c.type === "textarea") return <Textarea name={c.name} defaultValue={v ?? ""} />;
  if (c.type === "checkbox") return <input type="checkbox" name={c.name} defaultChecked={!!v} className="h-6 w-6" style={{ accentColor: C.primary }} />;
  if (c.type === "datetime-local") return <Input type="datetime-local" name={c.name} defaultValue={v ? new Date(v).toISOString().slice(0, 16) : ""} />;
  if (c.type === "date") return <Input type="date" name={c.name} defaultValue={v ? String(v).slice(0, 10) : ""} />;
  return <Input type={c.type ?? "text"} step="any" name={c.name} defaultValue={v ?? ""} />;
}

function CrudSection({ titulo, entidad, datos, setDatos, campos, columnas, extra, detalle, onAuditoria, puedeEditar = true, colapsable = false, valoresPorDefecto = {} }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const [abierto, setAbierto] = useState(false);
  const [actual, setActual] = useState(null);
  const [avanzado, setAvanzado] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [colapsado, setColapsado] = useState(false);
  const visibles = campos.filter((c) => !c.avanzado);
  const ocultos = campos.filter((c) => c.avanzado);

  useEffect(() => {
    if (actual && !datos.some((d) => d.id === actual.id)) { setAbierto(false); setActual(null); }
  }, [datos]); // eslint-disable-line

  const filtrados = useMemo(() => {
    if (!busqueda.trim()) return datos;
    const q = busqueda.trim().toLowerCase();
    return datos.filter((r) => Object.values(r).some((v) => v != null && String(v).toLowerCase().includes(q)));
  }, [datos, busqueda]);

  const guardar = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const valores = {};
    for (const c of campos) {
      const raw = fd.get(c.name);
      if (c.type === "checkbox") valores[c.name] = raw === "on";
      else if (c.type === "number") valores[c.name] = raw === "" || raw == null ? null : Number(raw);
      else if (c.type === "datetime-local" || c.type === "date") valores[c.name] = raw ? new Date(String(raw)).getTime() : null;
      else valores[c.name] = raw === "" ? null : raw;
    }
    if (actual) {
      setDatos((prev) => prev.map((r) => (r.id === actual.id ? { ...r, ...valores } : r)));
      onAuditoria?.("editar", entidad, valores.nombre || valores.titulo || valores.codigo || actual.id);
    } else {
      const nuevo = { id: uid(), ...valores };
      for (const [k, v] of Object.entries(valoresPorDefecto)) { if (nuevo[k] == null) nuevo[k] = v; }
      setDatos((prev) => [...prev, nuevo]);
      onAuditoria?.("crear", entidad, valores.nombre || valores.titulo || valores.codigo || nuevo.id);
    }
    setAbierto(false); setActual(null);
  };
  const eliminar = () => {
    setDatos((prev) => prev.filter((r) => r.id !== actual.id));
    onAuditoria?.("borrar", entidad, actual.nombre || actual.titulo || actual.codigo || actual.id);
    setAbierto(false); setActual(null);
  };

  return (
    <>
      {extra}
      <Panel title={busqueda ? `${titulo} · ${filtrados.length} de ${datos.length}` : `${titulo} · ${datos.length} registros`} right={
        <div className="flex items-center gap-1.5">
          {!colapsado && <Input placeholder="Buscar…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={{ height: 32, width: 120 }} />}
          {!colapsado && puedeEditar && <Button size="sm" variant="accent" onClick={() => { setActual(null); setAvanzado(false); setAbierto(true); }}><Plus className="h-3.5 w-3.5" /> Nuevo</Button>}
          {colapsable && (
            <button onClick={() => setColapsado((v) => !v)} title={colapsado ? "Maximizar" : "Minimizar"} className="grid h-7 w-7 place-items-center rounded-lg border" style={{ borderColor: C.border, color: C.muted }}>
              {colapsado ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
            </button>
          )}
        </div>
      }>
        {!colapsado && (
          <Tabla cols={[...columnas, ...(puedeEditar ? [{ key: "_acc", label: "", render: () => <Pencil className="h-3.5 w-3.5" style={{ color: C.muted }} /> }] : [])]} rows={filtrados}
            vacio={busqueda ? "Sin resultados para la búsqueda" : "Sin registros"}
            onRow={puedeEditar ? (r) => { setActual(r); setAvanzado(false); setAbierto(true); } : undefined} />
        )}
      </Panel>

      <Modal open={abierto} onClose={() => setAbierto(false)} title={actual ? `Editar · ${actual.nombre ?? actual.codigo ?? actual.titulo ?? "registro"}` : `Nuevo en ${titulo}`} breadcrumb={[titulo, actual ? "Detalle" : "Alta"]}>
        <form onSubmit={guardar} className="grid gap-3">
          {visibles.map((c) => <Field key={c.name} label={c.label}>{renderCampo(c, actual)}</Field>)}
          {ocultos.length > 0 && <button type="button" className="text-left text-[10px] uppercase tracking-wider" style={{ color: C.accent }} onClick={() => setAvanzado((v) => !v)}>{avanzado ? "− Menos detalles" : "+ Más detalles"}</button>}
          {avanzado && ocultos.map((c) => <Field key={c.name} label={c.label}>{renderCampo(c, actual)}</Field>)}
          {actual && detalle && <div className="border-t pt-3" style={{ borderColor: C.border }}>{detalle(actual)}</div>}
          <div className="flex gap-2 pt-1">
            <Button type="submit" variant="primary" className="flex-1">Guardar</Button>
            {actual && <Button type="button" variant="danger" onClick={() => pedirConfirmacion(eliminar, `¿Eliminar "${actual.nombre ?? actual.codigo ?? actual.titulo ?? "este registro"}" de ${titulo}?`)}><Trash2 className="h-4 w-4" /></Button>}
          </div>
        </form>
      </Modal>
    </>
  );
}

/* ============================== MÓDULOS ============================== */
function resumenPuntajes(plantaId, puntajes) {
  const eventos = puntajes.filter((e) => e.planta_id === plantaId);
  const total = eventos.reduce((a, e) => a + e.valor, 0);
  const negativos = eventos.filter((e) => e.valor < 0).length;
  const positivos = eventos.filter((e) => e.valor > 0).length;
  return { total, negativos, positivos, evaluaciones: eventos.length };
}

const METRICAS_FIJAS = [
  { key: "temperatura", label: "Temp", dec: 1 },
  { key: "humedad", label: "Hum", dec: 0 },
  { key: "vpd", label: "VPD", dec: 2 },
];
const MEDIDORES_SEED = [
  { nombre: "mRack1", abrev: "RK1" }, { nombre: "mRack2", abrev: "RK2" },
  { nombre: "mRack3", abrev: "RK3" }, { nombre: "mRack4", abrev: "RK4" },
  { nombre: "mIsla5", abrev: "IS5" }, { nombre: "mIsla6", abrev: "IS6" },
];
const abreviar5 = (nombre) => ((nombre || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 5) || "—").toUpperCase();
const iconoPorSala = (sala) => (sala === "Floración" ? Flower2 : sala === "Vegetación" ? Leaf : sala === "Propagación" ? Dna : Boxes);
const colorPorSala = (sala) => (sala === "Floración" ? C.primary : sala === "Vegetación" ? C.accent : sala === "Propagación" ? C.warning : C.destructive);

function colorTipoRiego(r) {
  if (r.estado === "completado") return C.warning;
  if (r.tipo === "pulverizacion") return C.destructive;
  if (r.tipo === "automatico") return C.primary;
  return C.accent;
}
function etiquetaTipoRiego(tipo) {
  if (tipo === "pulverizacion") return "Pulverización";
  if (tipo === "automatico") return "Riego automático";
  return "Riego manual";
}

function abreviarTipoRiego(tipo) {
  if (tipo === "automatico") return "Auto";
  if (tipo === "pulverizacion") return "Pul";
  return "Man";
}

function AgendaRiego({ eventos, sectores }) {
  const eventosOrdenados = [...eventos].sort((a, b) => a.hora - b.hora);
  const porSector = sectores.filter((s) => eventos.some((r) => r.sector_id === s.id));
  if (!eventosOrdenados.length) return <p className="py-4 text-center text-xs" style={{ color: C.muted }}>Sin riegos programados hoy</p>;

  const celdas = porSector.flatMap((s) => [
    <div key={s.id + "-label"} className="flex items-center truncate border-t pr-2 text-[11px] font-medium" style={{ color: C.fg, borderColor: C.border }}>
      {s.nombre}
    </div>,
    ...eventosOrdenados.map((r) => (
      <div key={s.id + "-" + r.id} className="flex h-11 items-center justify-center border-t" style={{ borderColor: C.border }}>
        {r.sector_id === s.id && (
          <div title={`${s.nombre} · ${hora(r.hora)} · ${etiquetaTipoRiego(r.tipo)} · ${r.estado}`}
            className="flex h-7 w-7 items-center justify-center rounded-lg border-2 font-mono text-[9px] font-bold"
            style={{ backgroundColor: colorTipoRiego(r), borderColor: C.card, color: C.primaryFg }}>
            {abreviarTipoRiego(r.tipo)}
          </div>
        )}
      </div>
    )),
  ]);

  return (
    <div className="grid gap-3">
      <div className="-mx-3 overflow-x-auto">
        <div className="min-w-max px-3" style={{ display: "grid", gridTemplateColumns: `88px repeat(${eventosOrdenados.length}, 60px)`, columnGap: 3 }}>
          <div />
          {eventosOrdenados.map((r) => (
            <div key={r.id} className="pb-1.5 text-center font-mono text-[10px] font-semibold" style={{ color: colorTipoRiego(r) }}>
              {hora(r.hora)}
            </div>
          ))}
          {celdas}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-lg" style={{ backgroundColor: C.primary }} /> automático</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-lg" style={{ backgroundColor: C.accent }} /> manual</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-lg" style={{ backgroundColor: C.destructive }} /> pulverización</span>
        <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-lg" style={{ backgroundColor: C.warning }} /> completado</span>
      </div>
    </div>
  );
}

function FichaRiegoNueva({ db, set, log, onClose }) {
  const ahora = new Date();
  const guardar = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const sectorId = fd.get("sector_id");
    const tipo = fd.get("tipo");
    const [hh, mm] = String(fd.get("hora") || "00:00").split(":").map(Number);
    const detalle = String(fd.get("detalle") || "");
    const nuevo = { id: uid(), sector_id: sectorId, tipo, hora: hoyA(hh, mm), pulsos: 1, duracion_seg: 0, volumen_l: 0, estado: "completado", detalle };
    set.riegos((prev) => [...prev, nuevo]);
    log("crear", "riegos", `${etiquetaTipoRiego(tipo)}${detalle ? " · " + detalle.slice(0, 40) : ""}`);
    onClose();
  };
  return (
    <Modal open onClose={onClose} title="Nueva ficha" breadcrumb={["RiegoViewer", "Alta"]}>
      <form onSubmit={guardar} className="grid gap-3">
        <Field label="Sector"><Select name="sector_id" required><option value="">—</option>{db.sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</Select></Field>
        <Field label="Clasificación">
          <Select name="tipo" defaultValue="manual">
            <option value="manual">Riego manual</option>
            <option value="pulverizacion">Pulverización</option>
          </Select>
        </Field>
        <Field label="Hora"><Input type="time" name="hora" defaultValue={`${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`} required /></Field>
        <Field label="Detalle"><Textarea name="detalle" placeholder="Ej: producto usado, dosis, motivo, observaciones…" /></Field>
        <Button type="submit" variant="primary">Guardar en el historial</Button>
      </form>
    </Modal>
  );
}

function RiegoViewer({ db, set, log, onIrCalendario }) {
  const [formAbierto, setFormAbierto] = useState(false);
  const riegosHoy = db.riegos.filter((r) => esHoy(r.hora));
  return (
    <Panel title="RiegoViewer" className="md:col-span-2" right={
      <div className="flex items-center gap-1.5">
        <Button size="sm" variant="accent" onClick={() => setFormAbierto(true)}><Plus className="h-3.5 w-3.5" /> Riego manual</Button>
        <button onClick={onIrCalendario} title="Ir al calendario" className="grid h-8 w-8 place-items-center rounded-xl border" style={{ borderColor: C.accent, color: C.accent }}>
          <CalendarDays className="h-3.5 w-3.5" />
        </button>
      </div>
    }>
      <div className="mb-2 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Agenda de riegos — hoy</div>
      <AgendaRiego eventos={riegosHoy} sectores={db.sectores} />
      {formAbierto && <FichaRiegoNueva db={db} set={set} log={log} onClose={() => setFormAbierto(false)} />}
    </Panel>
  );
}

function HistorialParametros({ db }) {
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [filtroSectorId, setFiltroSectorId] = useState(null);
  const normalizar = (str) => (str || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const sectorFiltrado = db.sectores.find((s) => s.id === filtroSectorId) ?? null;
  const ordenColumnas = ["ph", "ec", "temp_agua", "temperatura", "humedad", "vpd"];
  const variablesVisibles = ordenColumnas.map((k) => VARIABLES_SENSOR.find((v) => v.key === k));
  const limpiar = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));
  const fechaCorta = (ts) => (ts ? new Date(ts).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" }) : "—");
  const horaCorta = (ts) => (ts ? new Date(ts).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false }) : "—");

  const filas = useMemo(() => {
    if (sectorFiltrado) {
      const medidor = sectorFiltrado.medidor_asignado || db.medidores.find((m) => normalizar(m.nombre) === normalizar(sectorFiltrado.nombre))?.nombre || null;
      const semilla = hashSemilla((medidor ?? sectorFiltrado.nombre) + "·" + fecha);
      const generadas = generarSerieVariables(24, 15, semilla);
      const manuales = db.mediciones.filter((m) => m.sector_id === sectorFiltrado.id).map((m) => ({ ...limpiar(m), ts: m.fecha }));
      return [...generadas, ...manuales].sort((a, b) => a.ts - b.ts).slice(-15).reverse().map((punto) => ({ sector: sectorFiltrado.nombre, ...punto }));
    }
    return db.sectores.map((s) => {
      const medidor = s.medidor_asignado || db.medidores.find((m) => normalizar(m.nombre) === normalizar(s.nombre))?.nombre || null;
      const semilla = hashSemilla((medidor ?? s.nombre) + "·" + fecha);
      const puntoGenerado = generarSerieVariables(1, 1, semilla)[0];
      const manualesDelDia = db.mediciones.filter((m) => m.sector_id === s.id && new Date(m.fecha).toISOString().slice(0, 10) === fecha).sort((a, b) => b.fecha - a.fecha);
      const punto = manualesDelDia.length ? { ...puntoGenerado, ...limpiar(manualesDelDia[0]), ts: manualesDelDia[0].fecha } : puntoGenerado;
      return { sector: s.nombre, ...punto };
    });
  }, [fecha, db.sectores, db.medidores, db.mediciones, sectorFiltrado]); // eslint-disable-line

  return (
    <Panel title="Historial de parámetros" right={
      <Input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} style={{ height: 32, width: 150, fontSize: 12 }} />
    }>
      <div className="mb-3 -mx-3 flex gap-3 overflow-x-auto px-3 pb-1" style={{ scrollSnapType: "x proximity" }}>
        {db.sectores.map((s) => {
          const activo = filtroSectorId === s.id;
          const color = colorPorSala(s.sala);
          const Icono = iconoPorSala(s.sala);
          return (
            <button key={s.id} onClick={() => setFiltroSectorId((prev) => (prev === s.id ? null : s.id))} title={`${s.nombre} · ${s.sala ?? "sin sala"}`} className="grid shrink-0 place-items-center gap-0.5 p-1" style={{ scrollSnapAlign: "start" }}>
              <Icono className="h-5 w-5" style={{ color: activo ? color : C.muted, opacity: activo ? 1 : 0.55 }} />
              <span className="font-mono text-[8px] font-bold tracking-wider" style={{ color: activo ? color : C.muted, opacity: activo ? 1 : 0.55 }}>{s.abreviacion || abreviar5(s.nombre)}</span>
            </button>
          );
        })}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>
        <span className="flex items-center gap-1"><Flower2 className="h-3 w-3" style={{ color: C.primary }} /> Floración</span>
        <span className="flex items-center gap-1"><Leaf className="h-3 w-3" style={{ color: C.accent }} /> Vegetación</span>
        <span className="flex items-center gap-1"><Dna className="h-3 w-3" style={{ color: C.warning }} /> Propagación</span>
      </div>
      <p className="mb-2 text-[11px]" style={{ color: C.muted }}>{sectorFiltrado ? `Últimas 15 mediciones de "${sectorFiltrado.nombre}" — tocá el ícono de nuevo para ver todos.` : "Un renglón por sector de cultivo — cada uno ya trae su medidor conectado."}</p>
      <div className="-mx-3 overflow-x-auto">
        <div className="max-h-[360px] overflow-y-auto">
          <table className="w-full min-w-max border-collapse text-[12px]">
            <thead className="sticky top-0" style={{ backgroundColor: C.card }}>
              <tr className="border-b" style={{ borderColor: C.border }}>
                {["Fecha", "Hora", "Sector", ...variablesVisibles.map((v) => v.label)].map((h) => (
                  <th key={h} className="px-2 py-1.5 text-left text-[10px] font-medium uppercase tracking-wider" style={{ color: C.muted }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((f, i) => (
                <tr key={(sectorFiltrado ? f.ts : f.sector) + "-" + i} className="border-b last:border-0" style={{ borderColor: "color-mix(in oklab, " + C.border + " 60%, transparent)" }}>
                  <td className="px-2 py-1.5 font-mono" style={{ color: sectorFiltrado && i === 0 ? C.primary : C.muted }}>{fechaCorta(f.ts)}</td>
                  <td className="px-2 py-1.5 font-mono" style={{ color: sectorFiltrado && i === 0 ? C.primary : C.muted }}>{horaCorta(f.ts)}</td>
                  <td className="px-2 py-1.5 font-mono font-medium">{f.sector}</td>
                  {variablesVisibles.map((v) => (
                    <td key={v.key} className="px-2 py-1.5 font-mono" style={{ color: C.muted }}>{num(f[v.key], v.key === "orp" ? 0 : 2)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Panel>
  );
}

const COCOS_1AL4_IDS = ["s6", "s8", "s9", "s10"];

function AgregarMedicionWidget({ db, set, log }) {
  const ahora = new Date();
  const sectoresIndividuales = db.sectores.filter((s) => !COCOS_1AL4_IDS.includes(s.id));
  const guardar = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const seleccion = fd.get("sector_id");
    const [hh, mm] = String(fd.get("hora") || "00:00").split(":").map(Number);
    const fecha = hoyA(hh, mm);
    const valoresBase = {
      ph: fd.get("ph") !== "" ? Number(fd.get("ph")) : undefined,
      ec: fd.get("ec") !== "" ? Number(fd.get("ec")) : undefined,
      temp_agua: fd.get("temp_agua") !== "" ? Number(fd.get("temp_agua")) : undefined,
    };
    const destinos = seleccion === "COCOS1AL4" ? COCOS_1AL4_IDS : [seleccion];
    const nuevas = destinos.map((sectorId) => ({ id: uid(), sector_id: sectorId, fecha, ...valoresBase }));
    set.mediciones((prev) => [...prev, ...nuevas]);
    const etiqueta = seleccion === "COCOS1AL4" ? "Cocos 1 al 4 (mismo tanque)" : db.sectores.find((s) => s.id === seleccion)?.nombre ?? "—";
    log("crear", "mediciones", `${etiqueta} · ${hora(fecha)}`);
    e.currentTarget.reset();
  };
  return (
    <Panel title="Agregar medición">
      <p className="mb-2 text-[11px]" style={{ color: C.muted }}>Cargá una medición manual — aparece como la última en Total Room para ese sector. Dejá un campo vacío si no lo medís.</p>
      <form onSubmit={guardar} className="grid gap-1.5">
        <div className="grid grid-cols-2 gap-1.5">
          <Field label="Sector">
            <Select name="sector_id" required style={{ height: 32, fontSize: 12 }}>
              <option value="">-</option>
              <option value="COCOS1AL4">Cocos 1 al 4</option>
              {sectoresIndividuales.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </Select>
          </Field>
          <Field label="Hora"><Input type="time" name="hora" defaultValue={`${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`} required style={{ height: 32, fontSize: 12 }} /></Field>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          <Field label="pH"><Input type="number" step="0.01" name="ph" placeholder="-" style={{ height: 32, fontSize: 12 }} /></Field>
          <Field label="EC"><Input type="number" step="0.01" name="ec" placeholder="-" style={{ height: 32, fontSize: 12 }} /></Field>
          <Field label="Temp. agua"><Input type="number" step="0.1" name="temp_agua" placeholder="-" style={{ height: 32, fontSize: 12 }} /></Field>
        </div>
        <Button type="submit" variant="accent" style={{ height: 32 }}>Guardar medición</Button>
      </form>
    </Panel>
  );
}

function TotalRoomWidget({ db, set, log }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const normalizar = (str) => (str || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const sectorDefecto = db.sectores.find((s) => s.activo)?.id ?? db.sectores[0]?.id ?? null;
  const [sectorId, setSectorId] = useState(sectorDefecto);
  const [mostrarGrafico, setMostrarGrafico] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [historialAbierto, setHistorialAbierto] = useState(false);

  // --- gráfico (antes RoomViewer) — ahora vive acá mismo ---
  const [variable, setVariable] = useState("temperatura");
  const [temporalidad, setTemporalidad] = useState("1h");
  const [gradId] = useState(() => "tr-" + uid());
  const [expandidoGrafico, setExpandidoGrafico] = useState(false);
  const [altura, setAltura] = useState(150);
  const [zoomX, setZoomX] = useState(1);
  const [zoomY, setZoomY] = useState(1);
  const arrastrando = useRef(false);
  const pinch = useRef(null);
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  const sector = db.sectores.find((s) => s.id === sectorId);
  const medidorAsignado = sector ? (sector.medidor_asignado || db.medidores.find((m) => normalizar(m.nombre) === normalizar(sector.nombre))?.nombre || null) : null;

  const elegirSector = (s) => setSectorId(s.id);

  const alternarEdicion = () => {
    if (modoEdicion) pedirConfirmacion(() => setModoEdicion(false), "¿Confirmar las conexiones sector → medidor?");
    else setModoEdicion(true);
  };

  const conectar = (secId, medidorNombre) => {
    set.sectores((prev) => prev.map((s) => (s.id === secId ? { ...s, medidor_asignado: medidorNombre || null } : s)));
    log("editar", "sectores", `${db.sectores.find((s) => s.id === secId)?.nombre} · medidor conectado`);
  };

  const tf = TEMPORALIDADES.find((t) => t.key === temporalidad);
  const semilla = useMemo(() => hashSemilla(medidorAsignado ?? "general"), [medidorAsignado]);
  useEffect(() => { setZoomX(1); setZoomY(1); }, [temporalidad, medidorAsignado]);
  useEffect(() => { setAltura(expandidoGrafico ? 320 : 150); }, [expandidoGrafico]);

  const horasEfectivas = Math.max(tf.horas / zoomX, tf.horas / 20);
  const puntosEfectivos = Math.min(220, Math.round(tf.puntos * zoomX));
  const serieGrafico = useMemo(() => generarSerieVariables(horasEfectivas, puntosEfectivos, semilla), [horasEfectivas, puntosEfectivos, semilla]); // eslint-disable-line
  const cfg = VARIABLES_SENSOR.find((v) => v.key === variable);
  const decimales = METRICAS_FIJAS.find((m) => m.key === variable)?.dec ?? 2;

  const iniciarArrastre = (e) => {
    e.preventDefault();
    arrastrando.current = true;
    const y0 = e.touches ? e.touches[0].clientY : e.clientY;
    const altura0 = altura;
    const mover = (ev) => {
      if (!arrastrando.current) return;
      if (ev.cancelable) ev.preventDefault();
      const y = ev.touches ? ev.touches[0].clientY : ev.clientY;
      setAltura(Math.min(480, Math.max(70, altura0 + (y - y0))));
    };
    const soltar = () => {
      arrastrando.current = false;
      window.removeEventListener("mousemove", mover);
      window.removeEventListener("mouseup", soltar);
      window.removeEventListener("touchmove", mover);
      window.removeEventListener("touchend", soltar);
    };
    window.addEventListener("mousemove", mover);
    window.addEventListener("mouseup", soltar);
    window.addEventListener("touchmove", mover, { passive: false });
    window.addEventListener("touchend", soltar);
  };
  const onTouchStartChart = (e) => {
    if (e.touches.length === 2) {
      const [a, b] = e.touches;
      pinch.current = { distX: Math.abs(a.clientX - b.clientX) || 1, distY: Math.abs(a.clientY - b.clientY) || 1, zoomX0: zoomX, zoomY0: zoomY };
    }
  };
  const onTouchMoveChart = (e) => {
    if (e.touches.length === 2 && pinch.current) {
      e.preventDefault();
      const [a, b] = e.touches;
      const distX = Math.abs(a.clientX - b.clientX) || 1;
      const distY = Math.abs(a.clientY - b.clientY) || 1;
      setZoomX(clamp(pinch.current.zoomX0 * (distX / pinch.current.distX), 1, 16));
      setZoomY(clamp(pinch.current.zoomY0 * (distY / pinch.current.distY), 1, 8));
    }
  };
  const onTouchEndChart = (e) => { if (e.touches.length < 2) pinch.current = null; };
  const onWheelChart = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
    if (e.shiftKey) setZoomY((z) => clamp(z * factor, 1, 8));
    else setZoomX((z) => clamp(z * factor, 1, 16));
  };
  const resetZoom = () => { setZoomX(1); setZoomY(1); };

  const valoresVar = serieGrafico.map((f) => f[variable]).filter((v) => v != null);
  const valoresOrdenados = [...valoresVar].sort((a, b) => a - b);
  const stats = valoresOrdenados.length ? {
    min: valoresOrdenados[0], max: valoresOrdenados[valoresOrdenados.length - 1],
    prom: valoresOrdenados.reduce((a, v) => a + v, 0) / valoresOrdenados.length,
  } : null;
  let dominioY = ["auto", "auto"];
  if (zoomY > 1 && valoresVar.length) {
    const mn = Math.min(...valoresVar), mx = Math.max(...valoresVar);
    const centro = (mn + mx) / 2;
    const mitad = Math.max((mx - mn) / 2, 0.01) / zoomY;
    dominioY = [centro - mitad, centro + mitad];
  }
  const zoomeado = zoomX > 1.02 || zoomY > 1.02;

  const manualesSector = sector ? db.mediciones.filter((m) => m.sector_id === sector.id).map((m) => ({ ...m, ts: m.fecha })) : [];
  const combinada = [...serieGrafico, ...manualesSector].sort((a, b) => a.ts - b.ts);
  const ultMed = combinada.at(-1);
  const ultimas4 = combinada.slice(-4).reverse();
  const variablesVisibles = VARIABLES_SENSOR.filter((v) => ["ph", "ec", "temp_agua"].includes(v.key));
  const hayContenido = sector && medidorAsignado;

  return (
    <Panel title="Total Room" className="md:col-span-2" right={
      <div className="flex items-center gap-1.5">
        {hayContenido && (
          <button onClick={() => setMostrarGrafico((v) => !v)} title={mostrarGrafico ? "Ocultar gráfico" : "Mostrar gráfico"}
            className="grid h-9 w-9 place-items-center rounded-xl border" style={{ borderColor: mostrarGrafico ? C.primary : C.border, backgroundColor: mostrarGrafico ? "color-mix(in oklab, " + C.primary + " 12%, transparent)" : "transparent", color: mostrarGrafico ? C.primary : C.muted }}>
            <TrendingUp className="h-4 w-4" />
          </button>
        )}
        {hayContenido && (
          <button onClick={() => setExpandidoGrafico((v) => !v)} title={expandidoGrafico ? "Reducir gráfico" : "Ampliar gráfico"}
            className="grid h-9 w-9 place-items-center rounded-xl border" style={{ borderColor: C.border, color: C.muted }}>
            {expandidoGrafico ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        )}
        <button onClick={alternarEdicion} title={modoEdicion ? "Cerrar edición (pide PIN)" : "Conectar sectores con medidores"}
          className="grid h-9 w-9 place-items-center rounded-xl border" style={{ borderColor: modoEdicion ? C.primary : C.border, backgroundColor: modoEdicion ? "color-mix(in oklab, " + C.primary + " 12%, transparent)" : "transparent", color: modoEdicion ? C.primary : C.muted }}>
          <Pencil className="h-4 w-4" />
        </button>
      </div>
    }>
      {hayContenido && <div className="mb-1.5 text-[10px] uppercase tracking-wider" style={{ color: C.primary }}>{sector.nombre} · {medidorAsignado}</div>}

      <div className="mb-3 -mx-3 flex gap-3 overflow-x-auto px-3 pb-1" style={{ scrollSnapType: "x proximity" }}>
        {db.sectores.map((s) => {
          const activo = s.id === sectorId;
          const color = colorPorSala(s.sala);
          const Icono = iconoPorSala(s.sala);
          return (
            <button key={s.id} onClick={() => elegirSector(s)} title={`${s.nombre} · ${s.sala ?? "sin sala"}`} className="grid shrink-0 place-items-center gap-0.5 p-1" style={{ scrollSnapAlign: "start" }}>
              <Icono className="h-5 w-5" style={{ color: activo ? color : C.muted, opacity: activo ? 1 : 0.55 }} />
              <span className="font-mono text-[8px] font-bold tracking-wider" style={{ color: activo ? color : C.muted, opacity: activo ? 1 : 0.55 }}>{s.abreviacion || abreviar5(s.nombre)}</span>
            </button>
          );
        })}
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>
        <Flower2 className="h-3 w-3" style={{ color: C.primary }} />
        <Leaf className="h-3 w-3" style={{ color: C.accent }} />
        <Dna className="h-3 w-3" style={{ color: C.warning }} />
      </div>

      {hayContenido && (
        <div className="mb-3 grid grid-cols-3 gap-1.5">
          {variablesVisibles.map((v) => (
            <div key={v.key} className="rounded-lg border px-1.5 py-1" style={{ borderColor: C.border, backgroundColor: C.surface }}>
              <div className="truncate text-[8px] uppercase tracking-wider" style={{ color: C.muted }}>{v.label}</div>
              <div className="font-mono text-[13px] font-semibold tabular-nums" style={{ color: v.color }}>{num(ultMed?.[v.key], 2)}</div>
            </div>
          ))}
        </div>
      )}

      {modoEdicion && (
        <div className="mb-3 grid gap-2 rounded-xl border p-3" style={{ borderColor: C.border, backgroundColor: C.surface }}>
          <div className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Conectar cada sector con su medidor más cercano</div>
          {db.sectores.map((s) => (
            <div key={s.id} className="flex items-center gap-2">
              <span className="w-28 shrink-0 truncate text-[12px]">{s.nombre}</span>
              <Select value={s.medidor_asignado ?? ""} onChange={(e) => conectar(s.id, e.target.value)} style={{ height: 36 }}>
                <option value="">Sin conectar (usa coincidencia de nombre)</option>
                {db.medidores.map((m) => <option key={m.nombre} value={m.nombre}>{m.nombre}</option>)}
              </Select>
            </div>
          ))}
        </div>
      )}

      {!sector ? (
        <p className="py-6 text-center text-xs" style={{ color: C.muted }}>No hay sectores de cultivo creados todavía.</p>
      ) : !medidorAsignado ? (
        <p className="rounded-xl border py-6 text-center text-xs" style={{ borderColor: C.border, backgroundColor: C.surface, color: C.muted }}>
          "{sector.nombre}" todavía no tiene medidor conectado. Tocá el ícono de editar arriba para conectarlo.
        </p>
      ) : (
        <div className="grid gap-3">
          <div className="grid grid-cols-3 gap-2">
            {METRICAS_FIJAS.map((m) => {
              const cfgM = VARIABLES_SENSOR.find((v) => v.key === m.key);
              const val = serieGrafico.at(-1)?.[m.key];
              const activo = variable === m.key;
              return (
                <button key={m.key} onClick={() => setVariable(m.key)} className="rounded-lg border px-2 py-1.5 text-left transition-colors"
                  style={{ borderColor: activo ? C.primary : C.border, backgroundColor: activo ? "color-mix(in oklab, " + C.primary + " 10%, transparent)" : "transparent" }}>
                  <div className="text-[9px] uppercase tracking-wider" style={{ color: activo ? C.primary : C.muted }}>{m.label}</div>
                  <div className="font-mono text-base font-bold tabular-nums" style={{ color: activo ? C.primary : C.muted }}>{num(val, m.dec)}<span className="ml-0.5 text-[10px] font-normal">{cfgM.unidad}</span></div>
                </button>
              );
            })}
          </div>

          {mostrarGrafico && (
            <div className="relative rounded-lg" style={{ height: altura, touchAction: "none" }}
              onTouchStart={onTouchStartChart} onTouchMove={onTouchMoveChart} onTouchEnd={onTouchEndChart} onWheel={onWheelChart}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={serieGrafico} margin={{ right: -12, top: 4 }}>
                  <defs>
                    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={cfg.color} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={cfg.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={C.border} strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="t" tick={{ fill: C.muted, fontSize: 9 }} interval={Math.max(0, Math.ceil(serieGrafico.length / 6) - 1)} axisLine={{ stroke: C.border }} tickLine={false} />
                  <YAxis orientation="right" tick={{ fill: C.muted, fontSize: 9 }} domain={dominioY} axisLine={false} tickLine={false} width={34} />
                  <Tooltip contentStyle={{ backgroundColor: C.surface2, border: `1px solid ${C.border}`, fontSize: 11 }} labelStyle={{ color: C.muted }} formatter={(v) => [`${v}${cfg.unidad}`, cfg.label]} />
                  <Area type="monotone" dataKey={variable} stroke={cfg.color} strokeWidth={1.75} fill={`url(#${gradId})`} dot={false} isAnimationActive={false} />
                  {!zoomeado && <Brush dataKey="t" height={16} stroke={cfg.color} fill={C.surface2} travellerWidth={8} tickFormatter={() => ""} />}
                </AreaChart>
              </ResponsiveContainer>
              {zoomeado && (
                <button onClick={resetZoom} title="Restablecer zoom" className="absolute right-1 top-1 z-10 flex items-center gap-1 rounded-lg border px-1.5 py-0.5 font-mono text-[9px] font-semibold"
                  style={{ borderColor: C.primary, backgroundColor: C.card, color: C.primary }}>
                  {zoomX.toFixed(1)}×{zoomY > 1.02 ? ` / ${zoomY.toFixed(1)}×` : ""} <X className="h-2.5 w-2.5" />
                </button>
              )}
              <div onMouseDown={iniciarArrastre} onTouchStart={iniciarArrastre} title="Arrastrá esta zona para cambiar el tamaño del gráfico"
                className="absolute inset-x-0 bottom-0 z-10 flex h-4 cursor-ns-resize items-end justify-center" style={{ touchAction: "none" }}>
                <div className="mb-1 h-1 w-8 rounded-lg" style={{ backgroundColor: C.borderStrong }} />
              </div>
            </div>
          )}

          {stats && (
            <div className="border-t pt-2" style={{ borderColor: C.border }}>
              <div className="mb-2 flex justify-center gap-0.5 rounded-xl border p-0.5" style={{ borderColor: C.border, backgroundColor: C.surface2 }}>
                {TEMPORALIDADES.map((t) => (
                  <button key={t.key} onClick={() => setTemporalidad(t.key)} className="flex-1 rounded-lg px-2 py-1 font-mono text-[10px] font-medium transition-colors"
                    style={{ backgroundColor: temporalidad === t.key ? C.card : "transparent", color: temporalidad === t.key ? C.primary : C.muted }}>
                    {t.key}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[["MÍN", stats.min, C.fg], ["PROMEDIO", stats.prom, C.muted], ["MÁX", stats.max, C.fg]].map(([l, v, color]) => (
                  <div key={l}>
                    <div className="text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>{l}</div>
                    <div className="font-mono text-[13px] font-semibold" style={{ color }}>{num(v, decimales)}</div>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 h-0.5 w-full rounded-full" style={{ backgroundColor: C.primary }} />
            </div>
          )}

          <div className="border-t pt-3" style={{ borderColor: C.border }}>
            <div className="mt-1">
              <button onClick={() => setHistorialAbierto((v) => !v)} className="mb-1.5 flex items-center gap-1.5 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>
                {historialAbierto ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />} {historialAbierto ? "Ocultar historial" : "Ver historial"} · últimas 4 mediciones
              </button>
              {historialAbierto && (
              <div className="-mx-3 overflow-x-auto">
                <table className="w-full min-w-max border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b" style={{ borderColor: C.border }}>
                      <th className="px-2 py-1 text-left text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>Fecha</th>
                      <th className="px-2 py-1 text-left text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>Hora</th>
                      {variablesVisibles.map((v) => (
                        <th key={v.key} className="px-2 py-1 text-left text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>{v.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ultimas4.map((fila, i) => (
                      <tr key={i} className="border-b last:border-0" style={{ borderColor: "color-mix(in oklab, " + C.border + " 60%, transparent)" }}>
                        <td className="px-2 py-1 font-mono" style={{ color: i === 0 ? C.primary : C.muted }}>{fila.ts ? new Date(fila.ts).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" }) : "—"}</td>
                        <td className="px-2 py-1 font-mono" style={{ color: C.fg }}>{fila.ts ? new Date(fila.ts).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false }) : "—"}</td>
                        {variablesVisibles.map((v) => (
                          <td key={v.key} className="px-2 py-1 font-mono" style={{ color: i === 0 ? v.color : C.muted }}>{num(fila[v.key], v.key === "orp" ? 0 : 2)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}

function MonitoreoView({ db, set, log }) {
  return (
    <div className="grid gap-3">
      <AgregarMedicionWidget db={db} set={set} log={log} />
      <HistorialParametros db={db} />
      <TotalRoomWidget db={db} set={set} log={log} />
    </div>
  );
}

function MonitoreoDelDia({ db }) {
  const tareasHoy = db.tareas.filter((t) => esHoy(t.fecha_hora));
  const clonesHoy = db.clones.filter((c) => esHoy(c.fecha));
  const fumigHoy = db.fumigaciones.filter((f) => esHoy(f.fecha));
  const items = [
    { icon: CalendarDays, label: "Calendario de cultivo", color: C.primary, lista: tareasHoy.map((t) => t.titulo) },
    { icon: Sprout, label: "Calendario de clones", color: C.accent, lista: clonesHoy.map((c) => `${c.cantidad} · ${c.genetica}`) },
    { icon: Ban, label: "Calendario de fumigación", color: C.warning, lista: fumigHoy.map((f) => f.producto) },
  ];
  return (
    <Panel title="Monitoreo del día" className="md:col-span-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {items.map((it) => (
          <div key={it.label} className="rounded-xl border p-3" style={{ borderColor: C.border, backgroundColor: C.surface }}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5 truncate text-[10px] uppercase tracking-wider" style={{ color: C.muted }}><it.icon className="h-3.5 w-3.5 shrink-0" style={{ color: it.color }} /> <span className="truncate">{it.label}</span></span>
              <span className="shrink-0 font-mono text-lg font-bold" style={{ color: it.color }}>{it.lista.length}</span>
            </div>
            {it.lista.length ? (
              <ul className="grid gap-0.5">
                {it.lista.slice(0, 3).map((x, i) => <li key={i} className="truncate text-[11px]" style={{ color: C.muted }}>· {x}</li>)}
              </ul>
            ) : <p className="text-[11px]" style={{ color: C.muted }}>Sin actividad hoy</p>}
          </div>
        ))}
      </div>
    </Panel>
  );
}

function DashboardView({ db, set, log, irA }) {
  const { sectores, plantas, tareas, acceso, usuarios } = db;
  const [editandoId, setEditandoId] = useState(null);
  const [tareaFormAbierta, setTareaFormAbierta] = useState(false);
  const serieClima = useMemo(() => generarSerieVariables(24, 24), []);
  const ultVpd = serieClima.at(-1);
  const alertas = [];
  if (ultVpd && vpdFueraDeRango(ultVpd.vpd)) alertas.push({ t: "VPD fuera de banda", d: `${num(ultVpd.vpd, 2)} kPa · óptimo 0.80 – 1.40` });
  tareas.filter((t) => t.estado === "vencida" || (t.estado === "pendiente" && t.fecha_hora < Date.now())).forEach((t) => alertas.push({ t: "Tarea vencida", d: `${t.titulo} · ${fechaHora(t.fecha_hora)}` }));

  const adentro = acceso.filter((a) => !a.hora_egreso);
  const rankingNegativo = [...plantas].sort((a, b) => (a.vitalidad ?? 100) - (b.vitalidad ?? 100)).slice(0, 6);
  rankingNegativo.filter((p) => (p.vitalidad ?? 100) < 50).forEach((p) => alertas.push({ t: "Planta requiere atención", d: `${p.codigo} · ${p.vitalidad ?? 100}% de vitalidad` }));
  const plantaEditando = plantas.find((p) => p.id === editandoId);

  const guardarDiagnostico = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const texto = String(fd.get("diagnostico") || "");
    set.plantas((prev) => prev.map((p) => (p.id === editandoId ? { ...p, diagnostico: texto } : p)));
    log("editar", "plantas", `${plantaEditando?.codigo} · diagnóstico`);
    setEditandoId(null);
  };

  const guardarTarea = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nueva = {
      id: uid(), titulo: String(fd.get("titulo") || ""), sector_id: fd.get("sector_id") || null,
      responsable_id: fd.get("responsable_id") || null,
      fecha_hora: fd.get("fecha_hora") ? new Date(String(fd.get("fecha_hora"))).getTime() : Date.now(),
      estado: "pendiente", descripcion: String(fd.get("descripcion") || ""), alarma_activa: true,
    };
    set.tareas((prev) => [...prev, nueva]);
    log("crear", "tareas", nueva.titulo);
    setTareaFormAbierta(false);
  };

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <Panel title="Próximas tareas" className="md:col-span-2" right={
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="accent" onClick={() => setTareaFormAbierta(true)}><Plus className="h-3.5 w-3.5" /> Tarea</Button>
          <button onClick={() => irA("calendario")} title="Ir al calendario" className="grid h-8 w-8 place-items-center rounded-xl border" style={{ borderColor: C.accent, color: C.accent }}>
            <CalendarDays className="h-3.5 w-3.5" />
          </button>
        </div>
      }>
        <Tabla cols={[
          { key: "titulo", label: "Tarea" },
          { key: "fecha_hora", label: "Cuándo", render: (r) => fechaHora(r.fecha_hora) },
          { key: "estado", label: "Estado", render: (r) => <Badge tone={r.estado === "vencida" ? "bad" : r.estado === "completada" ? "ok" : "muted"}>{r.estado}</Badge> },
        ]} rows={tareas.filter((t) => esHoy(t.fecha_hora)).sort((a, b) => a.fecha_hora - b.fecha_hora)} vacio="Sin tareas para hoy" />
      </Panel>

      <TotalRoomWidget db={db} set={set} log={log} />

      <MonitoreoDelDia db={db} />

      <Panel title="Alertas activas">
        {alertas.length ? (
          <ul className="grid gap-1.5">
            {alertas.slice(0, 6).map((a, i) => (
              <li key={i} className="flex items-start gap-2 rounded-xl border px-2.5 py-2" style={{ borderColor: "color-mix(in oklab, " + C.destructive + " 30%, transparent)", backgroundColor: "color-mix(in oklab, " + C.destructive + " 8%, transparent)" }}>
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: C.destructive }} />
                <div className="min-w-0"><div className="font-mono text-[12px] font-semibold" style={{ color: C.destructive }}>{a.t}</div><div className="truncate text-[11px]" style={{ color: C.muted }}>{a.d}</div></div>
              </li>
            ))}
          </ul>
        ) : <p className="py-4 text-center text-xs" style={{ color: C.muted }}>Sin alertas activas</p>}
      </Panel>

      <RiegoViewer db={db} set={set} log={log} onIrCalendario={() => irA("calendario")} />

      {tareaFormAbierta && (
        <Modal open onClose={() => setTareaFormAbierta(false)} title="Nueva tarea" breadcrumb={["Próximas tareas", "Alta"]}>
          <form onSubmit={guardarTarea} className="grid gap-3">
            <Field label="Título"><Input name="titulo" required /></Field>
            <Field label="Sector"><Select name="sector_id"><option value="">—</option>{sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</Select></Field>
            <Field label="Responsable"><Select name="responsable_id"><option value="">—</option>{usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</Select></Field>
            <Field label="Fecha y hora"><Input type="datetime-local" name="fecha_hora" /></Field>
            <Field label="Descripción"><Textarea name="descripcion" /></Field>
            <Button type="submit" variant="primary">Guardar tarea</Button>
          </form>
        </Modal>
      )}

      <Panel title="Ranking de plantas — requieren atención" className="md:col-span-2">
        <p className="mb-2 text-[11px]" style={{ color: C.muted }}>Ordenadas por vitalidad — lidera la tabla la planta con menos salud. Tocá el diagnóstico para agregar una nota.</p>
        <Tabla cols={[
          { key: "codigo", label: "Planta" },
          { key: "genetica", label: "Genética" },
          { key: "sector_id", label: "Sector", render: (r) => sectores.find((s) => s.id === r.sector_id)?.nombre ?? "—" },
          { key: "vitalidad", label: "Vitalidad", render: (r) => {
            const v = r.vitalidad ?? 100;
            return <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-14 overflow-hidden rounded-full" style={{ backgroundColor: C.surface2 }}><div className="h-full rounded-full" style={{ width: `${v}%`, backgroundColor: colorVitalidad(v) }} /></div>
              <span className="font-mono text-[11px]" style={{ color: colorVitalidad(v) }}>{v}%</span>
            </div>;
          } },
          { key: "estrellas", label: "★", render: (r) => <span style={{ color: C.warning }}>{r.estrellas ?? 0}</span> },
          { key: "diagnostico", label: "Diagnóstico", render: (r) => (
            <button onClick={() => setEditandoId(r.id)} className="max-w-[180px] truncate text-left underline decoration-dotted underline-offset-2" style={{ color: r.diagnostico ? C.fg : C.muted }}>
              {r.diagnostico || "+ Agregar diagnóstico"}
            </button>
          ) },
        ]} rows={rankingNegativo} />
      </Panel>

      <Panel title="Quién está adentro" className="md:col-span-2">
        {adentro.length ? (
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {adentro.map((a) => {
              const u = usuarios.find((x) => x.id === a.usuario_id);
              const s = sectores.find((x) => x.id === a.sector_id);
              return <li key={a.id} className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2" style={{ borderColor: C.border, backgroundColor: C.surface }}>
                <span className="truncate font-mono text-[12px]">{u?.nombre ?? "—"}</span>
                <span className="shrink-0 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>{s?.nombre} · desde {new Date(a.hora_ingreso).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })}</span>
              </li>;
            })}
          </ul>
        ) : <p className="py-4 text-center text-xs" style={{ color: C.muted }}>Nadie en planta</p>}
      </Panel>

      <Modal open={!!editandoId} onClose={() => setEditandoId(null)} title={plantaEditando ? `Diagnóstico · ${plantaEditando.codigo}` : ""} breadcrumb={["Ranking", "Diagnóstico"]}>
        <form onSubmit={guardarDiagnostico} className="grid gap-3">
          <Field label="Descripción breve del status">
            <Textarea name="diagnostico" defaultValue={plantaEditando?.diagnostico ?? ""} placeholder="Ej: hojas amarillas en la base, posible falta de N" />
          </Field>
          <Button type="submit" variant="primary">Guardar</Button>
        </form>
      </Modal>
    </div>
  );
}

const ICONOS_TIPO = {
  "Indoor - Coco": Sprout, "Indoor - Sustrato": Sprout, "Indoor - Hidroponia": Sprout,
  "Propagación": Boxes, "Secado": Package, "Curado": Package, "Soporte": Wrench,
};

function BarraOcupacion({ actual, capacidad }) {
  if (!capacidad) return <div className="text-[11px]" style={{ color: C.muted }}>Sin cupo de plantas — sector de soporte</div>;
  const pct = Math.min(100, Math.round((actual / capacidad) * 100));
  const color = pct >= 100 ? C.destructive : pct >= 80 ? C.warning : C.primary;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between font-mono text-[11px]" style={{ color: C.muted }}>
        <span>{actual} / {capacidad} plantas</span><span>{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: C.surface2 }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function SectorCard({ s, ocupados, equiposCount, onEdit }) {
  const Icono = ICONOS_TIPO[s.tipo_cultivo] || Boxes;
  return (
    <button onClick={() => onEdit(s)} className="flex flex-col gap-2.5 rounded-xl border p-3 text-left transition-all hover:brightness-110" style={{ borderColor: C.border, backgroundColor: C.card, opacity: s.activo ? 1 : 0.72 }}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: s.activo ? "color-mix(in oklab, " + C.primary + " 15%, transparent)" : C.surface2, color: s.activo ? C.primary : C.muted }}>
            <Icono className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate font-mono text-[13px] font-semibold">{s.nombre}</div>
            <div className="truncate text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>{s.tipo_cultivo}</div>
          </div>
        </div>
      </div>
      <BarraOcupacion actual={ocupados} capacidad={s.capacidad} />
      <div className="flex items-center justify-between border-t pt-2 font-mono text-[11px]" style={{ borderColor: C.border, color: C.muted }}>
        <span className="flex items-center gap-1"><Ruler className="h-3 w-3" /> {s.area_m2 ? `${s.area_m2} m²` : "—"}</span>
        <span className="flex items-center gap-1"><Wrench className="h-3 w-3" /> {equiposCount} equipos</span>
      </div>
    </button>
  );
}

function Tabs({ tabs, actual, onCambiar }) {
  return (
    <div className="flex gap-1 border-b" style={{ borderColor: C.border }}>
      {tabs.map((t) => (
        <button key={t.id} onClick={() => onCambiar(t.id)} className="flex items-center gap-1.5 border-b-2 px-3 py-2 text-[12px] font-medium transition-colors"
          style={{ borderColor: actual === t.id ? C.primary : "transparent", color: actual === t.id ? C.primary : C.muted, textShadow: actual === t.id ? "0 0 12px color-mix(in oklab, " + C.primary + " 45%, transparent)" : "none" }}>
          <t.icon className="h-3.5 w-3.5" /> {t.label}
        </button>
      ))}
    </div>
  );
}

function colorVitalidad(v) {
  const n = Number(v ?? 100);
  return n >= 70 ? C.primary : n >= 40 ? C.accent : C.destructive;
}

function IndicadorFrente({ frente }) {
  if (!frente) return null;
  const pos = {
    arriba: { top: 4, left: "50%", transform: "translateX(-50%)" },
    abajo: { bottom: 4, left: "50%", transform: "translateX(-50%)" },
    izquierda: { left: 4, top: "50%", transform: "translateY(-50%) rotate(-90deg)" },
    derecha: { right: 4, top: "50%", transform: "translateY(-50%) rotate(90deg)" },
  }[frente];
  if (!pos) return null;
  return (
    <div className="absolute z-10 flex items-center gap-1 whitespace-nowrap rounded-lg border px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider" style={{ ...pos, position: "absolute", borderColor: C.primary, backgroundColor: C.card, color: C.primary }}>
      <ChevronRight className="h-2.5 w-2.5 -rotate-90" /> Frente
    </div>
  );
}

function SlotPlanta({ planta, seleccionada, onClick }) {
  if (!planta) {
    return (
      <button onClick={onClick} title="Agregar planta acá" className="flex aspect-square items-center justify-center rounded-xl border border-dashed transition-colors hover:brightness-125"
        style={{ borderColor: C.borderStrong, color: C.muted, backgroundColor: "color-mix(in oklab, " + C.surface + " 60%, transparent)" }}>
        <Plus className="h-5 w-5" />
      </button>
    );
  }
  const color = colorVitalidad(planta.vitalidad);
  return (
    <button onClick={onClick} title={planta.codigo} className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border p-1 shadow-sm transition-transform hover:z-10 hover:scale-110"
      style={{ borderColor: seleccionada ? C.fg : color, borderWidth: seleccionada ? 2 : 1, backgroundColor: seleccionada ? "color-mix(in oklab, " + C.fg + " 18%, transparent)" : "color-mix(in oklab, " + color + " 16%, transparent)" }}>
      <Sprout className="h-6 w-6" style={{ color }} strokeWidth={2.25} />
      <span className="truncate font-mono text-[9px] font-semibold leading-none" style={{ color }}>{String(planta.codigo).replace(/^#/, "").slice(-6)}</span>
    </button>
  );
}

function CampoNumero({ label, valorInicial, min = 0, ancho: w = 90, onCommit }) {
  return (
    <Field label={label}>
      <Input type="number" min={min} defaultValue={valorInicial}
        onBlur={(e) => onCommit(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
        style={{ height: 40, width: w }} />
    </Field>
  );
}

function BarraVitalidad({ vitalidad = 100, estrellas = 0, onBajar, onSubir, tamano = "normal" }) {
  const v = Math.max(0, Math.min(100, vitalidad));
  const color = colorVitalidad(v);
  const alto = tamano === "chico" ? "h-6 w-6" : "h-7 w-7";
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>
        <span>Vitalidad</span>
        <span className="font-mono font-semibold" style={{ color }}>{v}%</span>
      </div>
      <div className="flex items-center gap-1.5">
        {onBajar && (
          <button onClick={onBajar} title="-5% vitalidad" className={`grid ${alto} shrink-0 place-items-center rounded-lg border`} style={{ borderColor: C.destructive, color: C.destructive }}>
            <ChevronRight className="h-3.5 w-3.5 rotate-[135deg]" />
          </button>
        )}
        <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: C.surface2 }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${v}%`, backgroundColor: color }} />
        </div>
        {onSubir && (
          <button onClick={onSubir} title="+1 estrella" className={`grid ${alto} shrink-0 place-items-center rounded-lg border`} style={{ borderColor: C.primary, color: C.primary }}>
            <ChevronRight className="h-3.5 w-3.5 -rotate-45" />
          </button>
        )}
      </div>
      <div className="flex items-center gap-1 text-[11px] font-semibold" style={{ color: C.warning }}>
        {"★".repeat(Math.min(estrellas, 10))}{estrellas > 10 ? ` +${estrellas - 10}` : ""}{estrellas === 0 && <span style={{ color: C.muted, fontWeight: 400 }}>Sin estrellas todavía</span>}
      </div>
    </div>
  );
}

function DetallePlantaLateral({ planta, modoEdicion, sectores, onGuardar, onQuitar }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const [editar, setEditar] = useState(false);
  useEffect(() => { setEditar(false); }, [planta?.id, modoEdicion]);

  if (!planta) {
    return (
      <div className="grid h-full min-h-[220px] place-items-center rounded-xl border p-4 text-center" style={{ borderColor: C.border, backgroundColor: C.surface }}>
        <p className="text-xs" style={{ color: C.muted }}>Tocá una planta del dibujo para ver sus datos acá.</p>
      </div>
    );
  }

  const bajarVitalidad = () => onGuardar({ ...planta, vitalidad: Math.max(0, (planta.vitalidad ?? 100) - 5) });
  const sumarEstrella = () => onGuardar({ ...planta, estrellas: (planta.estrellas ?? 0) + 1 });

  return (
    <div className="rounded-xl border p-3" style={{ borderColor: C.border, backgroundColor: C.surface }}>
      <div className="mb-2 font-mono text-sm font-semibold">{planta.codigo}</div>
      {!editar ? (
        <div className="grid gap-3">
          <BarraVitalidad vitalidad={planta.vitalidad ?? 100} estrellas={planta.estrellas ?? 0} onBajar={bajarVitalidad} onSubir={sumarEstrella} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Ubicación" value={sectores.find((s) => s.id === planta.sector_id)?.nombre ?? "—"} />
            <Stat label="Genética" value={planta.genetica || "—"} />
            <Stat label="Altura" value={`${planta.altura_cm ?? 0} cm`} />
            <Stat label="Nodos" value={planta.nodos ?? 0} />
          </div>
          {planta.notas && <p className="rounded-lg border px-2.5 py-2 text-[12px]" style={{ borderColor: C.border, backgroundColor: C.card, color: C.muted }}>{planta.notas}</p>}
          {modoEdicion ? (
            <div className="flex gap-2">
              <Button variant="primary" className="flex-1" onClick={() => setEditar(true)}><Pencil className="h-3.5 w-3.5" /> Editar</Button>
              <Button variant="danger" onClick={() => pedirConfirmacion(() => onQuitar(planta), `¿Quitar la planta ${planta.codigo}?`)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ) : (
            <p className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Activá "Editar" arriba para modificar, mover o quitar esta planta.</p>
          )}
        </div>
      ) : (
        <form onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          onGuardar({ ...planta, sector_id: fd.get("sector_id"), genetica: fd.get("genetica"), altura_cm: Number(fd.get("altura_cm") || 0), nodos: Number(fd.get("nodos") || 0), notas: fd.get("notas") });
          setEditar(false);
        }} className="grid gap-3">
          <Field label="Ubicación">
            <Select name="sector_id" defaultValue={planta.sector_id ?? ""}>
              {sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </Select>
          </Field>
          <Field label="Genética"><Input name="genetica" defaultValue={planta.genetica ?? ""} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Altura (cm)"><Input type="number" name="altura_cm" defaultValue={planta.altura_cm ?? 0} /></Field>
            <Field label="Nodos"><Input type="number" name="nodos" defaultValue={planta.nodos ?? 0} /></Field>
          </div>
          <Field label="Notas"><Textarea name="notas" defaultValue={planta.notas ?? ""} /></Field>
          <Button type="submit" variant="primary">Guardar</Button>
        </form>
      )}
    </div>
  );
}

function EditorSala({ db, set, log }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const [sectorId, setSectorId] = useState(db.sectores[0]?.id ?? "");
  const [plantaSeleccionadaId, setPlantaSeleccionadaId] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  const sector = db.sectores.find((s) => s.id === sectorId);
  const plantasSector = db.plantas.filter((p) => p.sector_id === sectorId);
  const plantaSeleccionada = plantasSector.find((p) => p.id === plantaSeleccionadaId) ?? null;

  if (!sector) return <p className="py-8 text-center text-xs" style={{ color: C.muted }}>Todavía no hay sectores de cultivo creados.</p>;

  const ancho = sector.ancho_m ?? Math.max(2, Math.round(Math.sqrt(sector.area_m2 || 9)));
  const largo = sector.largo_m ?? Math.max(2, Math.round((sector.area_m2 || 9) / ancho));
  const capacidad = Math.max(sector.capacidad || 0, plantasSector.length, 1);
  const columnasAuto = Math.max(1, Math.ceil(Math.sqrt(capacidad * (ancho / largo || 1))));
  const columnas = sector.columnas_editor ?? columnasAuto;
  const filasAuto = Math.max(1, Math.ceil(capacidad / columnas));
  const filas = Math.max(sector.filas_editor ?? filasAuto, Math.ceil(plantasSector.length / columnas));
  const slots = Array.from({ length: filas * columnas }, (_, i) => plantasSector[i] ?? null);
  const gridPersonalizada = sector.columnas_editor != null || sector.filas_editor != null;

  const actualizarSector = (patch) => set.sectores((prev) => prev.map((s) => (s.id === sectorId ? { ...s, ...patch } : s)));

  const ubicAbrev = sector.abreviacion || abreviar5(sector.nombre);
  const abrevGenetica = (g) => (g || "").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "GEN";
  const nombrePlanta = (n, genetica = "Sin definir") => `${ubicAbrev}-${abrevGenetica(genetica)}-${String(n).padStart(4, "0")}`;

  const agregarUna = () => {
    const nueva = { id: uid(), codigo: nombrePlanta(plantasSector.length + 1), sector_id: sectorId, lote_id: null, genetica: "Sin definir", altura_cm: 10, nodos: 2, vitalidad: 100, estrellas: 0, notas: "" };
    set.plantas((prev) => [...prev, nueva]);
    log("crear", "plantas", nueva.codigo);
  };
  const llenarSala = () => {
    const faltan = capacidad - plantasSector.length;
    if (faltan <= 0) return;
    const nuevas = Array.from({ length: faltan }, (_, i) => ({ id: uid(), codigo: nombrePlanta(plantasSector.length + i + 1), sector_id: sectorId, lote_id: null, genetica: "Sin definir", altura_cm: 10, nodos: 2, vitalidad: 100, estrellas: 0, notas: "" }));
    set.plantas((prev) => [...prev, ...nuevas]);
    log("crear", "plantas", `+${faltan} en ${sector.nombre}`);
  };
  const vaciarSala = () => {
    if (!plantasSector.length) return;
    set.plantas((prev) => prev.filter((p) => p.sector_id !== sectorId));
    log("borrar", "plantas", `todas en ${sector.nombre}`);
    setPlantaSeleccionadaId(null);
  };
  const quitarPlanta = (p) => {
    set.plantas((prev) => prev.filter((x) => x.id !== p.id));
    log("borrar", "plantas", p.codigo);
    setPlantaSeleccionadaId(null);
  };
  const guardarPlanta = (actualizada) => {
    set.plantas((prev) => prev.map((p) => (p.id === actualizada.id ? actualizada : p)));
    log("editar", "plantas", actualizada.codigo);
  };

  const alternarEdicion = () => {
    if (modoEdicion) {
      pedirConfirmacion(() => setModoEdicion(false), "¿Confirmar los cambios realizados en esta sala?");
    } else {
      setModoEdicion(true);
    }
  };
  const salirSinGuardar = () => setModoEdicion(false);

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Sector de cultivo">
            <Select value={sectorId} onChange={(e) => { setSectorId(e.target.value); setPlantaSeleccionadaId(null); }} style={{ height: 40, width: 200 }}>
              {db.sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </Select>
          </Field>
        </div>
        <div className="flex items-center gap-2">
          {modoEdicion && (
            <Button size="sm" variant="default" onClick={salirSinGuardar}>Salir sin guardar</Button>
          )}
          <button onClick={alternarEdicion} title={modoEdicion ? "Cerrar edición (pide PIN)" : "Editar sala"}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border" style={{ borderColor: modoEdicion ? C.primary : C.border, backgroundColor: modoEdicion ? "color-mix(in oklab, " + C.primary + " 12%, transparent)" : "transparent", color: modoEdicion ? C.primary : C.muted }}>
            <Pencil className="h-4 w-4" />
          </button>
        </div>
      </div>

      {modoEdicion && (
        <div className="grid gap-3 rounded-xl border p-3" style={{ borderColor: C.border, backgroundColor: C.surface }}>
          <div className="flex flex-wrap items-end gap-3">
            <CampoNumero key={sectorId + "-ancho"} label="Ancho (m)" min="1" valorInicial={ancho} ancho={80}
              onCommit={(v) => { const n = Math.max(1, Number(v) || ancho); actualizarSector({ ancho_m: n, area_m2: n * largo }); }} />
            <CampoNumero key={sectorId + "-largo"} label="Largo (m)" min="1" valorInicial={largo} ancho={80}
              onCommit={(v) => { const n = Math.max(1, Number(v) || largo); actualizarSector({ largo_m: n, area_m2: ancho * n }); }} />
            <CampoNumero key={sectorId + "-cap"} label="Cantidad de plantas" min="0" valorInicial={sector.capacidad ?? 0} ancho={100}
              onCommit={(v) => actualizarSector({ capacidad: Math.max(0, Number(v) || 0) })} />
            <CampoNumero key={sectorId + "-col"} label="Columnas (grilla)" min="1" valorInicial={columnas} ancho={90}
              onCommit={(v) => actualizarSector({ columnas_editor: Math.max(1, Number(v) || columnas) })} />
            <CampoNumero key={sectorId + "-fil"} label="Filas (grilla)" min="1" valorInicial={filas} ancho={90}
              onCommit={(v) => actualizarSector({ filas_editor: Math.max(1, Number(v) || filas) })} />
            {gridPersonalizada && (
              <Button size="sm" variant="default" onClick={() => actualizarSector({ columnas_editor: null, filas_editor: null })}>
                Auto
              </Button>
            )}
            <Field label="Marcar frente">
              <Select value={sector.frente ?? ""} onChange={(e) => actualizarSector({ frente: e.target.value || null })} style={{ height: 40, width: 130 }}>
                <option value="">Sin marcar</option>
                <option value="arriba">Arriba</option>
                <option value="abajo">Abajo</option>
                <option value="izquierda">Izquierda</option>
                <option value="derecha">Derecha</option>
              </Select>
            </Field>
            <span className="pb-2.5 font-mono text-[11px]" style={{ color: C.muted }}>{ancho * largo} m² · {plantasSector.length}/{capacidad} plantas</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="accent" onClick={agregarUna}><Plus className="h-3.5 w-3.5" /> Agregar una planta</Button>
            <Button size="sm" variant="default" onClick={llenarSala} disabled={plantasSector.length >= capacidad}>Llenar sala</Button>
            <Button size="sm" variant="danger" onClick={() => pedirConfirmacion(vaciarSala, "¿Vaciar todas las plantas de esta sala?")} disabled={!plantasSector.length}><Trash2 className="h-3.5 w-3.5" /> Vaciar sala</Button>
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-[1fr_260px]">
        <div className="grid content-start gap-3">
          <div className="relative rounded-2xl border-2 p-3" style={{
            borderColor: C.borderStrong, backgroundColor: C.bg,
            backgroundImage: `linear-gradient(to right, color-mix(in oklab, ${C.border} 60%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, ${C.border} 60%, transparent) 1px, transparent 1px)`,
            backgroundSize: "16px 16px",
            boxShadow: "inset 0 0 0 1px color-mix(in oklab, " + C.border + " 40%, transparent)",
          }}>
            <IndicadorFrente frente={sector.frente} />
            <div className="mb-2 flex items-center justify-between font-mono text-[10px]" style={{ color: C.muted }}>
              <span>{sector.nombre} · {ancho} × {largo} m</span>
              <span>{columnas} × {filas}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${columnas}, minmax(0,1fr))`, gridTemplateRows: `repeat(${filas}, 1fr)`, gap: 5, width: `min(100%, ${columnas * 40}px)`, margin: "0 auto" }}>
              {slots.map((p, i) => <SlotPlanta key={p?.id ?? "empty-" + i} planta={p} onClick={() => (p ? setPlantaSeleccionadaId(p.id) : agregarUna())} />)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: C.primary }} /> vitalidad ≥ 70%</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: C.accent }} /> vitalidad 40–70%</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: C.destructive }} /> vitalidad &lt; 40%</span>
            <span className="flex items-center gap-1.5"><Plus className="h-3 w-3" /> casilla vacía — click para agregar</span>
          </div>
        </div>

        <DetallePlantaLateral planta={plantaSeleccionada} modoEdicion={modoEdicion} sectores={db.sectores} onGuardar={guardarPlanta} onQuitar={quitarPlanta} />
      </div>
    </div>
  );
}

function LineaTemporal({ lote }) {
  if (!lote) return <p className="py-4 text-center text-xs" style={{ color: C.muted }}>Sin lote activo asociado a este sector.</p>;
  const idx = ETAPAS.indexOf(lote.etapa);
  return (
    <div>
      <div className="mb-2 text-[11px]" style={{ color: C.muted }}>{lote.nombre} · {lote.genetica}</div>
      <div className="flex items-center overflow-x-auto pb-1">
        {ETAPAS.map((e, i) => (
          <div key={e} className="flex items-center">
            <div className="flex flex-col items-center gap-1 px-1">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[9px]"
                style={{ borderColor: i <= idx ? C.primary : C.borderStrong, backgroundColor: i <= idx ? "color-mix(in oklab, " + C.primary + " 20%, transparent)" : "transparent", color: i <= idx ? C.primary : C.muted }}>
                {i < idx ? "✓" : ""}
              </div>
              <span className="whitespace-nowrap text-[9px] uppercase tracking-wider" style={{ color: i === idx ? C.primary : C.muted, fontWeight: i === idx ? 700 : 400 }}>{e}</span>
            </div>
            {i < ETAPAS.length - 1 && <div className="h-px w-6 shrink-0" style={{ backgroundColor: i < idx ? C.primary : C.border }} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function CalendarioNutricion({ sector, db, set, log }) {
  const nutricion = db.dietas.find((d) => d.id === sector.dieta_id);
  const dias = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  return (
    <div className="grid gap-3">
      <Field label="Nutrición asignada a este sector">
        <Select value={sector.dieta_id ?? ""} onChange={(e) => {
          const val = e.target.value || null;
          set.sectores((prev) => prev.map((s) => (s.id === sector.id ? { ...s, dieta_id: val } : s)));
          log("editar", "sectores", `${sector.nombre} · nutrición`);
        }}>
          <option value="">Sin asignar</option>
          {db.dietas.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
        </Select>
      </Field>
      {nutricion ? (
        <div className="grid gap-2 rounded-xl border p-3" style={{ borderColor: C.border, backgroundColor: C.surface }}>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[13px] font-semibold">{nutricion.nombre}</span>
            <Badge tone="info">{nutricion.etapa}</Badge>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="EC objetivo" value={nutricion.ec_objetivo} />
            <Stat label="pH objetivo" value={nutricion.ph_objetivo} />
          </div>
          <div>
            <div className="mb-1 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Componentes</div>
            <p className="text-[12px]" style={{ color: C.muted }}>{nutricion.componentes}</p>
          </div>
        </div>
      ) : <p className="py-4 text-center text-xs" style={{ color: C.muted }}>Sin nutrición asignada a este sector todavía.</p>}
      <div>
        <div className="mb-1.5 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Programación semanal de riego</div>
        <div className="grid grid-cols-7 gap-1">
          {dias.map((d, i) => {
            const programado = nutricion ? i % 2 === 0 : false;
            return (
              <div key={d} className="flex flex-col items-center gap-1 rounded-xl border py-2" style={{ borderColor: programado ? C.primary : C.border, backgroundColor: programado ? "color-mix(in oklab, " + C.primary + " 10%, transparent)" : "transparent" }}>
                <span className="text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>{d}</span>
                {programado ? <Sprout className="h-3.5 w-3.5" style={{ color: C.primary }} /> : <span className="h-3.5 w-3.5" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SectorCalendario({ db, set, log, sector }) {
  const [abierto, setAbierto] = useState(false);
  const tareasSector = [...db.tareas].filter((t) => t.sector_id === sector.id).sort((a, b) => a.fecha_hora - b.fecha_hora);

  const agregar = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nueva = {
      id: uid(), sector_id: sector.id, titulo: fd.get("titulo"), descripcion: fd.get("descripcion") || "",
      fecha_hora: fd.get("fecha_hora") ? new Date(String(fd.get("fecha_hora"))).getTime() : Date.now(),
      responsable_id: fd.get("responsable_id") || null, estado: "pendiente", alarma_activa: true,
    };
    set.tareas((prev) => [...prev, nueva]);
    log("crear", "tareas", nueva.titulo);
    e.currentTarget.reset();
    setAbierto(false);
  };

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px]" style={{ color: C.muted }}>Es el mismo calendario general, filtrado a {sector.nombre}.</p>
        <Button size="sm" variant="accent" onClick={() => setAbierto((v) => !v)}><Plus className="h-3.5 w-3.5" /> Nueva tarea</Button>
      </div>
      {abierto && (
        <form onSubmit={agregar} className="grid gap-2 rounded-xl border p-3" style={{ borderColor: C.border, backgroundColor: C.surface }}>
          <Field label="Título"><Input name="titulo" required /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Fecha y hora"><Input type="datetime-local" name="fecha_hora" /></Field>
            <Field label="Responsable">
              <Select name="responsable_id"><option value="">—</option>{db.usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</Select>
            </Field>
          </div>
          <Button type="submit" variant="primary">Guardar tarea</Button>
        </form>
      )}
      <Tabla cols={[
        { key: "titulo", label: "Tarea" },
        { key: "fecha_hora", label: "Cuándo", render: (r) => fechaHora(r.fecha_hora) },
        { key: "responsable_id", label: "Responsable", render: (r) => db.usuarios.find((u) => u.id === r.responsable_id)?.nombre ?? "—" },
        { key: "estado", label: "Estado", render: (r) => <Badge tone={r.estado === "vencida" ? "bad" : r.estado === "completada" ? "ok" : "muted"}>{r.estado}</Badge> },
      ]} rows={tareasSector} vacio="Sin tareas cargadas para este sector" />
    </div>
  );
}

function VisorSala({ medidorId }) {
  if (!medidorId) {
    return <p className="rounded-xl border py-6 text-center text-xs" style={{ borderColor: C.border, backgroundColor: C.surface, color: C.muted }}>Sin medidor asignado — elegí uno en "Editar".</p>;
  }
  const semilla = hashSemilla(medidorId);
  const serie = generarSerieVariables(24, 24, semilla);
  const ult = serie.at(-1);
  const ultimas4 = serie.slice(-4).reverse();
  const variablesHistorial = VARIABLES_SENSOR.filter((v) => ["ph", "ec", "orp", "temp_agua"].includes(v.key));
  return (
    <div className="grid gap-3">
      <div className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Medidor asignado: <span style={{ color: C.primary }}>{medidorId}</span></div>
      <div className="grid grid-cols-3 gap-2">
        {METRICAS_FIJAS.map((m) => {
          const cfgM = VARIABLES_SENSOR.find((v) => v.key === m.key);
          return (
            <div key={m.key} className="rounded-lg border px-2 py-1.5" style={{ borderColor: C.border, backgroundColor: C.surface }}>
              <div className="text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>{m.label}</div>
              <div className="font-mono text-base font-bold tabular-nums" style={{ color: C.primary }}>{num(ult?.[m.key], m.dec)}<span className="ml-0.5 text-[10px] font-normal">{cfgM.unidad}</span></div>
            </div>
          );
        })}
      </div>
      <div>
        <div className="mb-1.5 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Historial · últimas 4 mediciones</div>
        <div className="-mx-3 overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-[11px]">
            <thead>
              <tr className="border-b" style={{ borderColor: C.border }}>
                <th className="px-2 py-1 text-left text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>Hora</th>
                {variablesHistorial.map((v) => (
                  <th key={v.key} className="px-2 py-1 text-left text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>{v.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ultimas4.map((fila, i) => (
                <tr key={i} className="border-b last:border-0" style={{ borderColor: "color-mix(in oklab, " + C.border + " 60%, transparent)" }}>
                  <td className="px-2 py-1 font-mono" style={{ color: C.fg }}>{fila.ts ? new Date(fila.ts).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) : "—"}</td>
                  {variablesHistorial.map((v) => (
                    <td key={v.key} className="px-2 py-1 font-mono" style={{ color: i === 0 ? v.color : C.muted }}>{num(fila[v.key], v.key === "orp" ? 0 : 2)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SectorAccordionItem({ s, expandido, onToggle, ocupados, equiposCount, db, set, log, onEditar }) {
  const Icono = ICONOS_TIPO[s.tipo_cultivo] || Boxes;
  const normalizar = (str) => (str || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const medidorAsignado = s.medidor_asignado || db.medidores.find((m) => normalizar(m.nombre) === normalizar(s.nombre))?.nombre || null;
  const tareasSector = db.tareas.filter((t) => t.sector_id === s.id).sort((a, b) => a.fecha_hora - b.fecha_hora).slice(0, 4);
  return (
    <div className="overflow-hidden rounded-xl border transition-colors" style={{ borderColor: expandido ? C.primary : C.border, backgroundColor: C.card }}>
      <div className="flex w-full items-center gap-2.5 px-3 py-2.5">
        <button onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: s.activo ? "color-mix(in oklab, " + C.primary + " 15%, transparent)" : C.surface2, color: s.activo ? C.primary : C.muted }}>
            <Icono className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate font-mono text-[13px] font-semibold">{s.nombre}</div>
            <div className="truncate text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>{s.tipo_cultivo} · {ocupados}/{s.capacidad || "—"} plantas</div>
          </div>
        </button>
        <button onClick={() => onEditar(s)} title="Editar sala" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={{ color: C.muted }}>
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button onClick={onToggle} className="shrink-0">
          <ChevronRight className="h-4 w-4 transition-transform" style={{ color: C.muted, transform: expandido ? "rotate(90deg)" : "none" }} />
        </button>
      </div>

      {expandido && (
        <div className="grid gap-3 border-t p-3" style={{ borderColor: C.border }}>
          <div>
            <div className="mb-1.5 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Próximas tareas</div>
            {tareasSector.length ? (
              <ul className="grid gap-1.5">
                {tareasSector.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5" style={{ borderColor: C.border, backgroundColor: C.surface }}>
                    <span className="min-w-0 flex-1 truncate text-[12px]">{t.titulo}</span>
                    <span className="shrink-0 font-mono text-[10px]" style={{ color: C.muted }}>{fechaHora(t.fecha_hora)}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="py-2 text-center text-xs" style={{ color: C.muted }}>Sin tareas asignadas a esta sala</p>}
          </div>

          <VisorSala medidorId={medidorAsignado} />
        </div>
      )}
    </div>
  );
}

function SalaViewer({ db, set, log }) {
  const [sectorId, setSectorId] = useState(db.sectores[0]?.id ?? "");
  const [seleccionadas, setSeleccionadas] = useState(new Set());
  const [diagnostico, setDiagnostico] = useState("");

  useEffect(() => { setSeleccionadas(new Set()); }, [sectorId]);

  const sector = db.sectores.find((s) => s.id === sectorId);
  const plantasSector = db.plantas.filter((p) => p.sector_id === sectorId);
  const ancho = sector?.ancho_m ?? Math.max(2, Math.round(Math.sqrt(sector?.area_m2 || 9)));
  const largo = sector?.largo_m ?? Math.max(2, Math.round((sector?.area_m2 || 9) / ancho));
  const capacidad = Math.max(sector?.capacidad || 0, plantasSector.length, 1);
  const columnasAuto = Math.max(1, Math.ceil(Math.sqrt(capacidad * (ancho / largo || 1))));
  const columnas = sector?.columnas_editor ?? columnasAuto;
  const filasAuto = Math.max(1, Math.ceil(capacidad / columnas));
  const filas = Math.max(sector?.filas_editor ?? filasAuto, Math.ceil(plantasSector.length / columnas));
  const slots = Array.from({ length: filas * columnas }, (_, i) => plantasSector[i] ?? null);

  const toggleSeleccion = (p) => setSeleccionadas((prev) => {
    const next = new Set(prev);
    if (next.has(p.id)) next.delete(p.id); else next.add(p.id);
    return next;
  });
  const seleccionarTodo = () => setSeleccionadas(new Set(plantasSector.map((p) => p.id)));

  const agregarUna = () => {
    if (!sector) return;
    const ubicAbrev = sector.abreviacion || abreviar5(sector.nombre);
    const codigo = `${ubicAbrev}-GEN-${String(plantasSector.length + 1).padStart(4, "0")}`;
    const nueva = { id: uid(), codigo, sector_id: sectorId, lote_id: null, genetica: "Sin definir", altura_cm: 10, nodos: 2, vitalidad: 100, estrellas: 0, notas: "" };
    set.plantas((prev) => [...prev, nueva]);
    log("crear", "plantas", nueva.codigo);
  };

  const aplicarDiagnostico = () => {
    if (!diagnostico.trim() || !seleccionadas.size) return;
    set.plantas((prev) => prev.map((p) => (seleccionadas.has(p.id) ? { ...p, diagnostico: diagnostico.trim() } : p)));
    log("editar", "plantas", `Diagnóstico grupal · ${seleccionadas.size} planta(s)`);
    setDiagnostico("");
  };
  const bajarGrupo = () => {
    set.plantas((prev) => prev.map((p) => (seleccionadas.has(p.id) ? { ...p, vitalidad: Math.max(0, (p.vitalidad ?? 100) - 5) } : p)));
    log("editar", "plantas", `-5% vitalidad grupal · ${seleccionadas.size} planta(s)`);
  };
  const subirGrupo = () => {
    set.plantas((prev) => prev.map((p) => (seleccionadas.has(p.id) ? { ...p, estrellas: (p.estrellas ?? 0) + 1 } : p)));
    log("editar", "plantas", `+1 estrella grupal · ${seleccionadas.size} planta(s)`);
  };

  return (
    <Panel title="Sala Viewer" right={
      <button onClick={seleccionarTodo} title="Seleccionar todo" className="grid h-8 w-8 place-items-center rounded-lg border" style={{ borderColor: C.border, color: C.muted }}>
        <LayoutGrid className="h-4 w-4" />
      </button>
    }>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Select value={sectorId} onChange={(e) => setSectorId(e.target.value)} style={{ height: 36, width: 190 }}>
          {db.sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
        </Select>
        {seleccionadas.size > 0 && (
          <>
            <span className="text-[11px]" style={{ color: C.muted }}>{seleccionadas.size} seleccionada(s)</span>
            <button onClick={() => setSeleccionadas(new Set())} className="text-[11px] underline decoration-dotted" style={{ color: C.accent }}>Limpiar</button>
          </>
        )}
      </div>

      {sector ? (
        <div className="relative rounded-2xl border-2 p-3" style={{
          borderColor: C.borderStrong, backgroundColor: C.bg,
          backgroundImage: `linear-gradient(to right, color-mix(in oklab, ${C.border} 60%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, ${C.border} 60%, transparent) 1px, transparent 1px)`,
          backgroundSize: "16px 16px",
          boxShadow: "inset 0 0 0 1px color-mix(in oklab, " + C.border + " 40%, transparent)",
        }}>
          <IndicadorFrente frente={sector.frente} />
          <div className="mb-2 flex items-center justify-between font-mono text-[10px]" style={{ color: C.muted }}>
            <span>{sector.nombre} · {ancho} × {largo} m</span>
            <span>{columnas} × {filas}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${columnas}, minmax(0,1fr))`, gridTemplateRows: `repeat(${filas}, 1fr)`, gap: 5, width: `min(100%, ${columnas * 40}px)`, margin: "0 auto" }}>
            {slots.map((p, i) => (
              <SlotPlanta key={p?.id ?? "vacio-" + i} planta={p} seleccionada={!!p && seleccionadas.has(p.id)} onClick={() => (p ? toggleSeleccion(p) : agregarUna())} />
            ))}
          </div>
        </div>
      ) : <p className="py-6 text-center text-xs" style={{ color: C.muted }}>No hay sectores de cultivo todavía.</p>}

      {seleccionadas.size > 0 && (
        <div className="mt-3 grid gap-2 rounded-xl border p-3" style={{ borderColor: C.primary, backgroundColor: C.surface }}>
          <div className="text-[10px] uppercase tracking-wider" style={{ color: C.primary }}>Acción grupal · {seleccionadas.size} planta(s)</div>
          <div className="flex flex-wrap gap-2">
            <Button variant="default" onClick={bajarGrupo}><span style={{ color: C.destructive }}>▼</span> -5% vitalidad</Button>
            <Button variant="default" onClick={subirGrupo}><span style={{ color: C.warning }}>▲</span> +1 estrella</Button>
          </div>
          <div className="flex gap-2">
            <Input value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} placeholder="Diagnóstico para el grupo…" style={{ height: 36 }} />
            <Button variant="primary" onClick={aplicarDiagnostico}>Aplicar</Button>
          </div>
        </div>
      )}
    </Panel>
  );
}

const EDIFICIO_CELDA_PX = 20;
const EDIFICIO_COLS = 30;
const EDIFICIO_FILAS_CELDAS = 18;

const EDIFICIO_ESCALA_M = 0.5; // cada celda = 0,5m x 0,5m

const PALETA_PISOS = {
  pb: ["#8CF26B", "#4CD137", "#2E8B22"],
  p1: ["#FF8CE8", "#E040B8", "#A01C82"],
  techo: ["#8CE8FF", "#37B8D1", "#1C7C8B"],
};
const colorPisoTono = (piso, tono) => (PALETA_PISOS[piso] ?? PALETA_PISOS.pb)[(tono ?? 2) - 1];

function FormaNuevoEspacio({ db, piso, onGuardar }) {
  const [tipo, setTipo] = useState("sector");
  const [sectorId, setSectorId] = useState("");
  const [tono, setTono] = useState(2);
  const redondearMedio = (m) => Math.max(0.5, Math.round(Number(m || 1) / EDIFICIO_ESCALA_M) * EDIFICIO_ESCALA_M);
  const sectorElegido = db.sectores.find((s) => s.id === sectorId);
  const anchoInicial = redondearMedio(sectorElegido?.ancho_m ?? 1);
  const largoInicial = redondearMedio(sectorElegido?.largo_m ?? 1);

  return (
    <div className="mt-3 grid gap-3 rounded-xl border p-3" style={{ borderColor: C.primary, backgroundColor: C.surface }}>
      <div className="text-[10px] uppercase tracking-wider" style={{ color: C.primary }}>Agregar espacio al plano · cada celda = {EDIFICIO_ESCALA_M}m × {EDIFICIO_ESCALA_M}m</div>
      <form onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const ancho = redondearMedio(fd.get("ancho"));
        const largo = redondearMedio(fd.get("largo"));
        const w = Math.max(1, Math.round(ancho / EDIFICIO_ESCALA_M));
        const h = Math.max(1, Math.round(largo / EDIFICIO_ESCALA_M));
        if (tipo === "sala") {
          const nombre = fd.get("sala");
          if (!nombre) return;
          onGuardar({ tipo: "sala", nombre, sala: nombre, w, h, tono });
        } else if (tipo === "sector") {
          const s = db.sectores.find((x) => x.id === sectorId);
          if (!s) return;
          onGuardar({ tipo: "sector", nombre: s.nombre, sala: s.sala, w, h, tono });
        } else {
          const nombre = String(fd.get("nombre") || "").trim();
          if (!nombre) return;
          onGuardar({ tipo: "otro", nombre, sala: null, w, h, tono });
        }
      }} className="grid gap-3">
        <Field label="Tipo de espacio">
          <Select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="sector">Sector de cultivo</option>
            <option value="sala">Sala (Floración / Vegetación / Propagación…)</option>
            <option value="otro">Otro espacio</option>
          </Select>
        </Field>
        {tipo === "sala" && (
          <Field label="Sala"><Select name="sala">{SALAS.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
        )}
        {tipo === "sector" && (
          <Field label="Sector de cultivo">
            <Select name="sector_id" value={sectorId} onChange={(e) => setSectorId(e.target.value)}>
              <option value="">—</option>
              {db.sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </Select>
          </Field>
        )}
        {tipo === "otro" && (
          <Field label="Nombre del espacio"><Input name="nombre" placeholder="Ej: Depósito, Oficina, Baño…" /></Field>
        )}
        <div className="grid grid-cols-2 gap-2">
          <Field label="Ancho (m)"><Input key={sectorId + "-a"} type="number" step={EDIFICIO_ESCALA_M} min={EDIFICIO_ESCALA_M} name="ancho" defaultValue={anchoInicial} /></Field>
          <Field label="Largo (m)"><Input key={sectorId + "-l"} type="number" step={EDIFICIO_ESCALA_M} min={EDIFICIO_ESCALA_M} name="largo" defaultValue={largoInicial} /></Field>
        </div>
        <Field label="Tono (dentro del color de este piso)">
          <div className="flex gap-2">
            {[1, 2, 3].map((t) => (
              <button key={t} type="button" onClick={() => setTono(t)} className="h-8 w-8 rounded-lg border-2"
                style={{ backgroundColor: colorPisoTono(piso, t), borderColor: tono === t ? C.fg : "transparent" }} />
            ))}
          </div>
        </Field>
        <p className="text-[10px]" style={{ color: C.muted }}>Las medidas se aproximan a pasos de {EDIFICIO_ESCALA_M}m para calzar con la grilla.{tipo === "sector" && sectorElegido ? ` Tomadas de "${sectorElegido.nombre}" (${sectorElegido.ancho_m ?? "?"}×${sectorElegido.largo_m ?? "?"}m real).` : ""}</p>
        <Button type="submit" variant="primary">Colocar en el plano</Button>
      </form>
    </div>
  );
}

function seRectangulosSuperponen(a, b) {
  return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
}

function BloqueEdificio({ bloque, seleccionado, soloVista, colorForzado, tapaOtro, onSeleccionar, onMover }) {
  const arrastrando = useRef(false);
  const color = colorForzado ?? (bloque.tipo === "otro" ? C.muted : colorPorSala(bloque.sala));

  const iniciarArrastre = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onSeleccionar(bloque.id);
    if (soloVista || bloque.bloqueado) return;
    arrastrando.current = true;
    const x0 = e.touches ? e.touches[0].clientX : e.clientX;
    const y0 = e.touches ? e.touches[0].clientY : e.clientY;
    const origX = bloque.x, origY = bloque.y;
    const mover = (ev) => {
      if (!arrastrando.current) return;
      if (ev.cancelable) ev.preventDefault();
      const x = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const y = ev.touches ? ev.touches[0].clientY : ev.clientY;
      const dCol = Math.round((x - x0) / EDIFICIO_CELDA_PX);
      const dFila = Math.round((y - y0) / EDIFICIO_CELDA_PX);
      onMover(bloque.id, origX + dCol, origY + dFila);
    };
    const soltar = () => {
      arrastrando.current = false;
      window.removeEventListener("mousemove", mover);
      window.removeEventListener("mouseup", soltar);
      window.removeEventListener("touchmove", mover);
      window.removeEventListener("touchend", soltar);
    };
    window.addEventListener("mousemove", mover);
    window.addEventListener("mouseup", soltar);
    window.addEventListener("touchmove", mover, { passive: false });
    window.addEventListener("touchend", soltar);
  };

  return (
    <div onMouseDown={iniciarArrastre} onTouchStart={iniciarArrastre} title={`${bloque.nombre} · ${bloque.w * EDIFICIO_ESCALA_M}×${bloque.h * EDIFICIO_ESCALA_M}m${bloque.bloqueado ? " · bloqueado" : ""}`}
      className="absolute flex items-center justify-center overflow-hidden rounded-md border-2 text-center"
      style={{
        left: bloque.x * EDIFICIO_CELDA_PX, top: bloque.y * EDIFICIO_CELDA_PX,
        width: bloque.w * EDIFICIO_CELDA_PX - 2, height: bloque.h * EDIFICIO_CELDA_PX - 2,
        borderColor: seleccionado ? C.fg : color,
        borderStyle: tapaOtro ? "dotted" : "solid",
        backgroundColor: "color-mix(in oklab, " + color + " 22%, transparent)",
        boxShadow: seleccionado ? "0 0 0 2px " + C.fg : "none",
        cursor: soloVista ? "default" : bloque.bloqueado ? "not-allowed" : "move",
        touchAction: "none",
      }}>
      {bloque.bloqueado && <Lock className="absolute right-0.5 top-0.5 h-2 w-2" style={{ color }} />}
      <span className="truncate px-0.5 font-mono text-[8px] font-bold leading-tight" style={{ color }}>{bloque.nombre}</span>
    </div>
  );
}

const PISOS_EDIFICIO = [
  { key: "pb", label: "Planta Baja" },
  { key: "p1", label: "Primer Piso" },
  { key: "techo", label: "Techo" },
];

function EdificioWidget({ db, set, log }) {
  const [pisoActivo, setPisoActivo] = useState("pb");
  const [seleccionId, setSeleccionId] = useState(null);
  const [formAbierto, setFormAbierto] = useState(false);
  const [generandoPdf, setGenerandoPdf] = useState(false);
  const [vistaCombinada, setVistaCombinada] = useState(false);
  const contenedorRef = useRef(null);
  const bloques = db.edificio;
  const bloquesPiso = bloques.filter((b) => (b.piso ?? "pb") === pisoActivo);
  const seleccionado = !vistaCombinada ? (bloquesPiso.find((b) => b.id === seleccionId) ?? null) : null;

  const agregarBloque = (datos) => {
    const nuevo = { id: uid(), x: 0, y: 0, w: 2, h: 2, piso: pisoActivo, bloqueado: false, ...datos };
    set.edificio((prev) => [...prev, nuevo]);
    log("crear", "edificio", `${datos.nombre} · ${PISOS_EDIFICIO.find((p) => p.key === pisoActivo)?.label}`);
    setFormAbierto(false);
    setSeleccionId(nuevo.id);
  };
  const moverBloque = (id, x, y) => {
    set.edificio((prev) => prev.map((b) => {
      if (b.id !== id || b.bloqueado) return b;
      const nx = Math.max(0, Math.min(EDIFICIO_COLS - b.w, x));
      const ny = Math.max(0, Math.min(EDIFICIO_FILAS_CELDAS - b.h, y));
      return { ...b, x: nx, y: ny };
    }));
  };
  const rotarBloque = (id) => {
    set.edificio((prev) => prev.map((b) => (b.id === id ? { ...b, w: b.h, h: b.w, x: Math.min(b.x, EDIFICIO_COLS - b.h), y: Math.min(b.y, EDIFICIO_FILAS_CELDAS - b.w) } : b)));
    log("editar", "edificio", "rotar espacio");
  };
  const alternarBloqueo = (id) => {
    set.edificio((prev) => prev.map((b) => (b.id === id ? { ...b, bloqueado: !b.bloqueado } : b)));
    log("editar", "edificio", "bloquear/desbloquear espacio");
  };
  const cambiarTono = (id, tono) => {
    set.edificio((prev) => prev.map((b) => (b.id === id ? { ...b, tono } : b)));
  };
  const borrarBloque = (id) => {
    set.edificio((prev) => prev.filter((b) => b.id !== id));
    log("borrar", "edificio", bloques.find((b) => b.id === id)?.nombre);
    setSeleccionId(null);
  };

  const descargarPdf = async () => {
    setGenerandoPdf(true);
    const pisoOriginal = pisoActivo;
    const combinadaOriginal = vistaCombinada;
    setVistaCombinada(false);
    try {
      const { jsPDF } = await import("jspdf");
      const html2canvas = (await import("html2canvas")).default;
      const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
      for (let i = 0; i < PISOS_EDIFICIO.length; i++) {
        setPisoActivo(PISOS_EDIFICIO[i].key);
        await new Promise((resolve) => setTimeout(resolve, 80)); // esperar el repintado de este piso
        const el = contenedorRef.current;
        if (!el) continue;
        const canvas = await html2canvas(el, { backgroundColor: C.bg, scale: 2 });
        const img = canvas.toDataURL("image/png");
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        const ratio = Math.min((pageW - 60) / canvas.width, (pageH - 90) / canvas.height);
        const w = canvas.width * ratio, h = canvas.height * ratio;
        if (i > 0) pdf.addPage();
        pdf.setFontSize(14);
        pdf.text(`Edificio · ${PISOS_EDIFICIO[i].label}`, 30, 30);
        pdf.setFontSize(9);
        pdf.text(`Escala: 1 celda = ${EDIFICIO_ESCALA_M}m × ${EDIFICIO_ESCALA_M}m · ${new Date().toLocaleDateString("es-AR")}`, 30, 46);
        pdf.addImage(img, "PNG", 30, 60, w, h);
      }
      pdf.save("edificio.pdf");
    } catch (err) {
      alert("Para exportar a PDF hacen falta las librerías jspdf y html2canvas (npm install jspdf html2canvas) en el proyecto.");
    } finally {
      setPisoActivo(pisoOriginal);
      setVistaCombinada(combinadaOriginal);
      setGenerandoPdf(false);
    }
  };

  return (
    <Panel title="Edificio" right={
      <div className="flex items-center gap-1.5">
        <button onClick={() => { setVistaCombinada((v) => !v); setSeleccionId(null); }} title={vistaCombinada ? "Ver piso por piso" : "Ver los tres pisos juntos"}
          className="grid h-8 w-8 place-items-center rounded-xl border" style={{ borderColor: vistaCombinada ? C.primary : C.border, backgroundColor: vistaCombinada ? "color-mix(in oklab, " + C.primary + " 12%, transparent)" : "transparent", color: vistaCombinada ? C.primary : C.muted }}>
          <Layers className="h-4 w-4" />
        </button>
        <Button size="sm" variant="default" onClick={descargarPdf} disabled={generandoPdf}>
          {generandoPdf ? "Generando…" : <><Receipt className="h-3.5 w-3.5" /> PDF</>}
        </Button>
        <Button size="sm" variant="accent" onClick={() => setFormAbierto((v) => !v)} disabled={vistaCombinada}><Plus className="h-3.5 w-3.5" /> Espacio</Button>
      </div>
    }>
      {vistaCombinada ? (
        <div className="mb-2 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PALETA_PISOS.pb[1] }} /> Planta Baja</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PALETA_PISOS.p1[1] }} /> Primer Piso</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PALETA_PISOS.techo[1] }} /> Techo</span>
          <span>· vista de solo lectura, cada tono distingue un espacio dentro del piso</span>
        </div>
      ) : (
        <div className="mb-2 flex w-fit gap-0.5 rounded-xl border p-0.5" style={{ borderColor: C.border, backgroundColor: C.surface2 }}>
          {PISOS_EDIFICIO.map((p) => (
            <button key={p.key} onClick={() => { setPisoActivo(p.key); setSeleccionId(null); }} className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors"
              style={{ backgroundColor: pisoActivo === p.key ? C.card : "transparent", color: pisoActivo === p.key ? C.primary : C.muted }}>
              {p.label}
            </button>
          ))}
        </div>
      )}
      <p className="mb-2 text-[11px]" style={{ color: C.muted }}>{vistaCombinada ? "Los tres pisos superpuestos, discriminados por color." : "Arrastrá los bloques para ubicarlos en este piso · cada celda = " + EDIFICIO_ESCALA_M + "m × " + EDIFICIO_ESCALA_M + "m. Tocá uno para rotarlo, bloquearlo o quitarlo."}</p>
      <div className="-mx-3 overflow-auto px-3" style={{ maxHeight: 340 }}>
        <div ref={contenedorRef} onClick={() => setSeleccionId(null)} className="relative rounded-xl border-2" style={{
          borderColor: C.borderStrong, backgroundColor: C.bg,
          width: EDIFICIO_COLS * EDIFICIO_CELDA_PX, height: EDIFICIO_FILAS_CELDAS * EDIFICIO_CELDA_PX,
          backgroundImage: `linear-gradient(to right, color-mix(in oklab, ${C.border} 50%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, ${C.border} 50%, transparent) 1px, transparent 1px)`,
          backgroundSize: `${EDIFICIO_CELDA_PX}px ${EDIFICIO_CELDA_PX}px`,
        }}>
          {!vistaCombinada && (
            <div className="pointer-events-none absolute left-1.5 top-1.5 z-10 rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider" style={{ backgroundColor: C.card, color: C.primary }}>
              {PISOS_EDIFICIO.find((p) => p.key === pisoActivo)?.label}
            </div>
          )}
          {(vistaCombinada ? bloques : bloquesPiso).map((b, i, arr) => (
            <BloqueEdificio key={b.id} bloque={b} seleccionado={b.id === seleccionId} soloVista={vistaCombinada}
              colorForzado={vistaCombinada ? colorPisoTono(b.piso ?? "pb", b.tono) : null}
              tapaOtro={vistaCombinada && arr.slice(0, i).some((otro) => seRectangulosSuperponen(b, otro))}
              onSeleccionar={setSeleccionId} onMover={moverBloque} />
          ))}
        </div>
      </div>

      {seleccionado && (
        <div className="mt-2 grid gap-2 rounded-xl border p-2" style={{ borderColor: C.primary, backgroundColor: C.surface }}>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] font-semibold">{seleccionado.nombre} · {seleccionado.w * EDIFICIO_ESCALA_M}×{seleccionado.h * EDIFICIO_ESCALA_M}m</span>
            <div className="flex shrink-0 gap-1.5">
              <button onClick={() => alternarBloqueo(seleccionado.id)} title={seleccionado.bloqueado ? "Desbloquear" : "Bloquear en su lugar"} className="grid h-8 w-8 place-items-center rounded-lg border" style={{ borderColor: seleccionado.bloqueado ? C.primary : C.border, color: seleccionado.bloqueado ? C.primary : C.muted }}>
                {seleccionado.bloqueado ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              </button>
              <button onClick={() => rotarBloque(seleccionado.id)} title="Rotar" className="grid h-8 w-8 place-items-center rounded-lg border" style={{ borderColor: C.border, color: C.muted }}><RotateCcw className="h-4 w-4" /></button>
              <button onClick={() => borrarBloque(seleccionado.id)} title="Quitar" className="grid h-8 w-8 place-items-center rounded-lg border" style={{ borderColor: C.destructive, color: C.destructive }}><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Tono:</span>
            {[1, 2, 3].map((t) => (
              <button key={t} onClick={() => cambiarTono(seleccionado.id, t)} className="h-6 w-6 rounded-md border-2"
                style={{ backgroundColor: colorPisoTono(seleccionado.piso ?? "pb", t), borderColor: (seleccionado.tono ?? 2) === t ? C.fg : "transparent" }} />
            ))}
          </div>
        </div>
      )}

      {formAbierto && !vistaCombinada && <FormaNuevoEspacio db={db} piso={pisoActivo} onGuardar={agregarBloque} />}
    </Panel>
  );
}

function SectoresView({ db, set, log }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const [pestana, setPestana] = useState("tarjetas");
  const [abierto, setAbierto] = useState(false);
  const [actual, setActual] = useState(null);
  const [avanzado, setAvanzado] = useState(false);
  const [expandidoId, setExpandidoId] = useState(null);
  const [salasColapsadas, setSalasColapsadas] = useState(() => new Set(["Floración", "Vegetación", "Propagación"]));

  const ocup = useMemo(() => {
    const m = new Map();
    db.plantas.forEach((p) => { if (p.sector_id) m.set(p.sector_id, (m.get(p.sector_id) || 0) + 1); });
    return m;
  }, [db.plantas]);
  const equiposPorSector = useMemo(() => {
    const m = new Map();
    db.equipos.forEach((e) => { if (e.sector_id) m.set(e.sector_id, (m.get(e.sector_id) || 0) + 1); });
    return m;
  }, [db.equipos]);

  const visibles = db.sectores;

  const campos = [
    { name: "nombre", label: "Nombre" },
    { name: "sala", label: "Ubicación (Sala)", type: "select", options: SALAS.map((s) => ({ value: s, label: s })) },
    { name: "tipo_cultivo", label: "Tipo de cultivo", type: "select", options: TIPOS_CULTIVO.map((t) => ({ value: t, label: t })) },
    { name: "capacidad", label: "Capacidad (plantas)", type: "number" },
    { name: "medidor_asignado", label: "Medidor más cercano", type: "select", options: db.medidores.map((m) => ({ value: m.nombre, label: m.nombre })) },
    { name: "area_m2", label: "Área (m²)", type: "number", avanzado: true },
    { name: "activo", label: "Sector de cultivo activo", type: "checkbox" },
  ];
  const abrirNuevo = () => { setActual(null); setAvanzado(false); setAbierto(true); };
  const abrirEditar = (s) => { setActual(s); setAvanzado(false); setAbierto(true); };
  const guardar = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const valores = {
      nombre: String(fd.get("nombre") || ""),
      sala: fd.get("sala") || null,
      tipo_cultivo: String(fd.get("tipo_cultivo") || ""),
      capacidad: Number(fd.get("capacidad") || 0),
      medidor_asignado: fd.get("medidor_asignado") || null,
      area_m2: Number(fd.get("area_m2") || 0),
      activo: fd.get("activo") === "on",
    };
    if (actual) {
      set.sectores((prev) => prev.map((s) => (s.id === actual.id ? { ...s, ...valores } : s)));
      log("editar", "sectores", valores.nombre);
    } else {
      const nuevo = { id: uid(), ...valores };
      set.sectores((prev) => [...prev, nuevo]);
      log("crear", "sectores", valores.nombre);
    }
    setAbierto(false); setActual(null);
  };
  const eliminar = () => {
    set.sectores((prev) => prev.filter((s) => s.id !== actual.id));
    log("borrar", "sectores", actual.nombre);
    setAbierto(false); setActual(null);
  };

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-1 border-b" style={{ borderColor: C.border }}>
        <div className="flex gap-1">
          {[{ id: "tarjetas", label: "Salas de cultivo", icon: Boxes }, { id: "editor", label: "Editor de sala", icon: LayoutGrid }].map((t) => (
            <button key={t.id} onClick={() => setPestana(t.id)} className="flex items-center gap-1.5 border-b-2 px-3 py-2 text-[12px] font-medium transition-colors"
              style={{ borderColor: pestana === t.id ? C.primary : "transparent", color: pestana === t.id ? C.primary : C.muted, textShadow: pestana === t.id ? "0 0 12px color-mix(in oklab, " + C.primary + " 45%, transparent)" : "none" }}>
              <t.icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          ))}
        </div>
        <button onClick={abrirNuevo} className="flex items-center gap-1.5 border-b-2 px-3 py-2 text-[12px] font-medium transition-colors" style={{ borderColor: "transparent", color: C.accent }}>
          <Plus className="h-3.5 w-3.5" /> Nuevo sector de cultivo
        </button>
      </div>

      {pestana === "tarjetas" ? (
        <>
          {visibles.length ? (
            <div className="grid gap-4">
              {[...SALAS, null].map((salaNombre) => {
                const items = visibles.filter((s) => (s.sala ?? null) === salaNombre);
                if (!items.length) return null;
                const colapsada = salasColapsadas.has(salaNombre);
                return (
                  <div key={salaNombre ?? "sin-asignar"} className="grid gap-2">
                    <button onClick={() => setSalasColapsadas((prev) => {
                      const next = new Set(prev);
                      if (next.has(salaNombre)) next.delete(salaNombre); else next.add(salaNombre);
                      return next;
                    })} className="flex items-center gap-2 text-left">
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 transition-transform" style={{ color: C.muted, transform: colapsada ? "none" : "rotate(90deg)" }} />
                      <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: C.primary }}>{salaNombre ?? "Sin sala asignada"}</span>
                      <span className="h-px flex-1" style={{ backgroundColor: C.border }} />
                      <span className="font-mono text-[10px]" style={{ color: C.muted }}>{items.length}</span>
                    </button>
                    {!colapsada && items.map((s) => (
                      <SectorAccordionItem key={s.id} s={s} expandido={expandidoId === s.id} onToggle={() => setExpandidoId((cur) => (cur === s.id ? null : s.id))}
                        ocupados={ocup.get(s.id) || 0} equiposCount={equiposPorSector.get(s.id) || 0} db={db} set={set} log={log} onEditar={abrirEditar} />
                    ))}
                  </div>
                );
              })}
            </div>
          ) : <p className="py-8 text-center text-xs" style={{ color: C.muted }}>Sin sectores de cultivo creados todavía</p>}

          <Modal open={abierto} onClose={() => setAbierto(false)} title={actual ? `Editar · ${actual.nombre}` : "Nuevo sector"} breadcrumb={["Sectores", actual ? "Editar" : "Alta"]}>
            <form onSubmit={guardar} className="grid gap-3">
              {campos.filter((c) => !c.avanzado).map((c) => <Field key={c.name} label={c.label}>{renderCampo(c, actual)}</Field>)}
              <button type="button" className="text-left text-[10px] uppercase tracking-wider" style={{ color: C.accent }} onClick={() => setAvanzado((v) => !v)}>{avanzado ? "− Menos detalles" : "+ Más detalles"}</button>
              {avanzado && campos.filter((c) => c.avanzado).map((c) => <Field key={c.name} label={c.label}>{renderCampo(c, actual)}</Field>)}
              <div className="flex gap-2 pt-1">
                <Button type="submit" variant="primary" className="flex-1">Guardar</Button>
                {actual && <Button type="button" variant="danger" onClick={() => pedirConfirmacion(eliminar, `¿Eliminar la sala "${actual.nombre}"?`)}><Trash2 className="h-4 w-4" /></Button>}
              </div>
            </form>
          </Modal>
        </>
      ) : (
        <EditorSala db={db} set={set} log={log} />
      )}

      <SalaViewer db={db} set={set} log={log} />
      <EdificioWidget db={db} set={set} log={log} />
    </div>
  );
}

function PlantasView({ db, set, log }) {
  const opcionesSector = db.sectores.map((s) => ({ value: s.id, label: s.nombre }));
  const opcionesLote = db.lotes.map((l) => ({ value: l.id, label: l.nombre }));

  const finalizarCiclo = (r, carpetaId) => {
    const archivada = { ...r, carpeta_id: carpetaId, fecha_finalizacion: Date.now() };
    set.plantasHistorial((prev) => [...prev, archivada]);
    set.plantas((prev) => prev.filter((p) => p.id !== r.id));
    log("editar", "plantas", `${r.codigo} · finalizada`);
  };

  return (
    <div className="grid gap-3">
      <CrudSection titulo="Ciclo actual" entidad="plantas" datos={db.plantas} setDatos={set.plantas} onAuditoria={log} colapsable
        columnas={[
          { key: "codigo", label: "Planta" },
          { key: "genetica", label: "Genética" },
          { key: "sector_id", label: "Sector", render: (r) => db.sectores.find((s) => s.id === r.sector_id)?.nombre ?? "—" },
          { key: "sexo", label: "Sexo", render: (r) => r.sexo ? <Badge tone="info">{r.sexo}</Badge> : "—" },
          { key: "floracion_dias", label: "Floración", render: (r) => (r.floracion_dias ? `${r.floracion_dias} d` : "—") },
          { key: "vitalidad", label: "Vitalidad", render: (r) => <Badge tone={(r.vitalidad ?? 100) >= 70 ? "ok" : (r.vitalidad ?? 100) >= 40 ? "muted" : "bad"}>{r.vitalidad ?? 100}% · {r.estrellas ?? 0}★</Badge> },
        ]}
        campos={[
          { name: "codigo", label: "Código" },
          { name: "genetica", label: "Genética" },
          { name: "banco", label: "Banco" },
          { name: "sector_id", label: "Sector", type: "select", options: opcionesSector },
          { name: "origen", label: "Origen", type: "select", options: [{ value: "Clon", label: "Clon" }, { value: "Semilla", label: "Semilla" }] },
          { name: "sexo", label: "Sexo", type: "select", options: [{ value: "Reg", label: "Regular" }, { value: "Fem", label: "Feminizada" }] },
          { name: "fecha_incorporacion", label: "Fecha de incorporación", type: "date" },
          { name: "floracion_dias", label: "Floración (días aprox.)", type: "number" },
          { name: "altura_cm", label: "Altura (cm)", type: "number" },
          { name: "nodos", label: "Nodos", type: "number" },
          { name: "descripcion", label: "Descripción", type: "textarea", avanzado: true },
          { name: "lote_id", label: "Lote", type: "select", options: opcionesLote, avanzado: true },
          { name: "notas", label: "Notas", type: "textarea", avanzado: true },
        ]}
        detalle={(r) => {
          const eventos = PLANTA_EVENTOS_SEED.filter((e) => e.planta_id === r.id).sort((a, b) => b.fecha - a.fecha);
          return (
            <div className="grid gap-3">
              <div>
                <div className="mb-2 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Timeline unificado</div>
                {eventos.length ? (
                  <ul className="grid gap-1.5">
                    {eventos.map((e) => (
                      <li key={e.id} className="flex items-start gap-2 rounded-xl border px-2.5 py-2" style={{ borderColor: e.problema ? "color-mix(in oklab, " + C.destructive + " 30%, transparent)" : C.border, backgroundColor: C.surface }}>
                        {e.problema && <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: C.destructive }} />}
                        <div className="min-w-0"><div className="font-mono text-[12px] font-semibold">{e.titulo}</div><div className="truncate text-[11px]" style={{ color: C.muted }}>{e.descripcion} · {fecha(e.fecha)}</div></div>
                      </li>
                    ))}
                  </ul>
                ) : <p className="py-2 text-center text-xs" style={{ color: C.muted }}>Sin eventos registrados</p>}
              </div>
              <div className="border-t pt-3" style={{ borderColor: C.border }}>
                <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); const cid = fd.get("carpeta_id"); if (cid) finalizarCiclo(r, cid); }} className="grid gap-2">
                  <Field label="Finalizar ciclo (corte/cosecha) y archivar en">
                    <Select name="carpeta_id" required>
                      <option value="">Elegí una carpeta del historial…</option>
                      {db.historialCarpetas.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </Select>
                  </Field>
                  <Button type="submit" variant="default">Finalizar y archivar</Button>
                </form>
              </div>
            </div>
          );
        }}
      />
      <HistorialPlantasWidget db={db} set={set} log={log} />
    </div>
  );
}

function HistorialPlantasWidget({ db, set, log }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const [carpetaId, setCarpetaId] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [nuevaCarpeta, setNuevaCarpeta] = useState(false);
  const [editandoCarpeta, setEditandoCarpeta] = useState(null);
  const [popup, setPopup] = useState(null);

  const carpetas = db.historialCarpetas;
  const plantas = db.plantasHistorial.filter((p) => {
    if (carpetaId && p.carpeta_id !== carpetaId) return false;
    if (busqueda.trim() && !((p.codigo || "") + " " + (p.genetica || "")).toLowerCase().includes(busqueda.toLowerCase())) return false;
    return true;
  });

  const crearCarpeta = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nombre = String(fd.get("nombre") || "").trim();
    if (!nombre) return;
    const nueva = { id: uid(), nombre, creada: Date.now() };
    set.historialCarpetas((prev) => [...prev, nueva]);
    log("crear", "historial_carpetas", nombre);
    e.currentTarget.reset();
    setNuevaCarpeta(false);
  };
  const renombrarCarpeta = (e, id) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nombre = String(fd.get("nombre") || "").trim();
    if (!nombre) return;
    set.historialCarpetas((prev) => prev.map((c) => (c.id === id ? { ...c, nombre } : c)));
    log("editar", "historial_carpetas", nombre);
    setEditandoCarpeta(null);
  };
  const eliminarCarpeta = (c) => {
    set.historialCarpetas((prev) => prev.filter((x) => x.id !== c.id));
    log("borrar", "historial_carpetas", c.nombre);
    if (carpetaId === c.id) setCarpetaId(null);
  };

  return (
    <Panel title="Historial de plantas" right={
      <Button size="sm" variant="accent" onClick={() => setNuevaCarpeta((v) => !v)}><Plus className="h-3.5 w-3.5" /> Carpeta</Button>
    }>
      {nuevaCarpeta && (
        <form onSubmit={crearCarpeta} className="mb-3 flex gap-2">
          <Input name="nombre" placeholder="Ej: Plantas 2027" required style={{ height: 36 }} autoFocus />
          <Button type="submit" variant="primary">Crear</Button>
        </form>
      )}

      <Input placeholder="Buscar en el historial…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} style={{ height: 36 }} />

      <div className="my-3 flex flex-wrap items-center gap-1.5">
        <button onClick={() => setCarpetaId(null)} className="rounded-lg border px-2.5 py-1.5 text-[11px] font-medium" style={{ borderColor: !carpetaId ? C.primary : C.border, color: !carpetaId ? C.primary : C.muted }}>
          Todas ({db.plantasHistorial.length})
        </button>
        {carpetas.map((c) => {
          const cant = db.plantasHistorial.filter((p) => p.carpeta_id === c.id).length;
          return editandoCarpeta === c.id ? (
            <form key={c.id} onSubmit={(e) => renombrarCarpeta(e, c.id)} className="flex items-center gap-1">
              <Input name="nombre" defaultValue={c.nombre} style={{ height: 32, width: 130 }} autoFocus />
              <Button size="sm" type="submit" variant="default">OK</Button>
              <button type="button" onClick={() => pedirConfirmacion(() => eliminarCarpeta(c), `¿Eliminar la carpeta "${c.nombre}" y sus ${cant} planta(s)?`)} title="Eliminar carpeta" className="p-1.5"><Trash2 className="h-3.5 w-3.5" style={{ color: C.destructive }} /></button>
            </form>
          ) : (
            <div key={c.id} className="flex items-center gap-1 rounded-lg border pl-2.5 pr-1" style={{ borderColor: carpetaId === c.id ? C.primary : C.border }}>
              <button onClick={() => setCarpetaId(c.id)} className="flex items-center gap-1.5 py-1.5 text-[11px] font-medium" style={{ color: carpetaId === c.id ? C.primary : C.muted }}>
                <Package className="h-3 w-3" /> {c.nombre} ({cant})
              </button>
              <button onClick={() => setEditandoCarpeta(c.id)} title="Editar carpeta" className="p-1"><Pencil className="h-3 w-3" style={{ color: C.muted }} /></button>
            </div>
          );
        })}
      </div>

      <Tabla cols={[
        { key: "codigo", label: "Planta" },
        { key: "genetica", label: "Genética" },
        { key: "carpeta_id", label: "Carpeta", render: (p) => carpetas.find((c) => c.id === p.carpeta_id)?.nombre ?? "—" },
        { key: "fecha_finalizacion", label: "Finalizada", render: (p) => fecha(p.fecha_finalizacion) },
        { key: "vitalidad", label: "Vitalidad", render: (p) => `${p.vitalidad ?? 100}% · ${p.estrellas ?? 0}★` },
      ]} rows={plantas} onRow={(p) => setPopup(p)} vacio={busqueda ? "Sin resultados para la búsqueda" : "Todavía no hay plantas archivadas acá"} />

      <Modal open={!!popup} onClose={() => setPopup(null)} title={popup?.codigo} breadcrumb={["Historial", "Detalle"]}>
        {popup && (
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Genética" value={popup.genetica || "—"} />
              <Stat label="Vitalidad final" value={`${popup.vitalidad ?? 100}%`} />
              <Stat label="Estrellas" value={`${popup.estrellas ?? 0}★`} />
              <Stat label="Altura" value={`${popup.altura_cm ?? 0} cm`} />
              <Stat label="Finalizada" value={fecha(popup.fecha_finalizacion)} />
            </div>
            {popup.notas && <p className="rounded-xl border px-2.5 py-2 text-[12px]" style={{ borderColor: C.border, backgroundColor: C.surface, color: C.muted }}>{popup.notas}</p>}
          </div>
        )}
      </Modal>
    </Panel>
  );
}

function GeneticasView({ db, set, log }) {
  return (
    <CrudSection titulo="Genéticas" entidad="geneticas" datos={db.geneticas} setDatos={set.geneticas} onAuditoria={log}
      columnas={[
        { key: "nombre", label: "Genética" },
        { key: "tipo", label: "Tipo", render: (g) => <Badge tone="info">{g.tipo}</Badge> },
        { key: "comentarios", label: "Comentarios", render: (g) => <span className="block max-w-[240px] truncate">{g.comentarios || "—"}</span> },
      ]}
      campos={[
        { name: "nombre", label: "Nombre de la genética" },
        { name: "tipo", label: "Tipo", type: "select", options: [{ value: "Índica", label: "Índica" }, { value: "Sativa", label: "Sativa" }, { value: "Híbrida", label: "Híbrida" }] },
        { name: "comentarios", label: "Comentarios y detalles de interés", type: "textarea" },
      ]}
    />
  );
}

function DietasView({ db, set, log }) {
  return (
    <CrudSection titulo="Nutrición" entidad="dietas" datos={db.dietas} setDatos={set.dietas} onAuditoria={log}
      columnas={[
        { key: "nombre", label: "Receta" },
        { key: "etapa", label: "Etapa", render: (r) => <Badge tone="info">{r.etapa}</Badge> },
        { key: "ec_objetivo", label: "EC obj." },
        { key: "ph_objetivo", label: "pH obj." },
        { key: "marca_referencia", label: "Marca" },
      ]}
      campos={[
        { name: "nombre", label: "Nombre de la receta" },
        { name: "etapa", label: "Etapa", type: "select", options: ETAPAS.map((e) => ({ value: e, label: e })) },
        { name: "ec_objetivo", label: "EC objetivo", type: "number" },
        { name: "ph_objetivo", label: "pH objetivo", type: "number" },
        { name: "marca_referencia", label: "Marca de referencia" },
        { name: "componentes", label: "Componentes (nutriente + dosis ml/L)", type: "textarea" },
      ]}
    />
  );
}

function EquiposView({ db, set, log }) {
  const opcionesSector = db.sectores.map((s) => ({ value: s.id, label: s.nombre }));
  const columnas = [
    { key: "nombre", label: "Equipo", render: (r) => <span className="flex items-center gap-1.5"><Wrench className="h-3.5 w-3.5" style={{ color: C.muted }} /> {r.nombre}</span> },
    { key: "tipo", label: "Tipo" },
    { key: "sector_id", label: "Sector", render: (r) => db.sectores.find((s) => s.id === r.sector_id)?.nombre ?? "—" },
    { key: "watts", label: "Consumo", render: (r) => `${num(calcDailyKwh(r.watts, r.horas_dia), 1)} kWh/día` },
  ];
  const campos = [
    { name: "nombre", label: "Nombre" },
    { name: "tipo", label: "Tipo", type: "select", options: TIPOS_EQUIPO.map((t) => ({ value: t, label: t })) },
    { name: "sala", label: "Sala", type: "select", options: SALAS.map((s) => ({ value: s, label: s })) },
    { name: "sector_id", label: "Sector de cultivo (opcional)", type: "select", options: opcionesSector, avanzado: true },
    { name: "watts", label: "Watts", type: "number" },
    { name: "amps", label: "Amps", avanzado: true, type: "number" },
    { name: "horas_dia", label: "Horas por día", type: "number" },
    { name: "activo", label: "Equipo activo", type: "checkbox" },
  ];
  const detalle = (r) => {
    const log_ = MANTENIMIENTO_SEED.filter((m) => m.equipo_id === r.id);
    return <div><div className="mb-2 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Historial de mantenimiento</div>
      <Tabla cols={[{ key: "fecha", label: "Fecha", render: (m) => fecha(m.fecha) }, { key: "descripcion", label: "Descripción" }, { key: "costo", label: "Costo", render: (m) => money(m.costo) }]} rows={log_} /></div>;
  };

  return (
    <div className="grid gap-4">
      {SALAS.map((sala) => (
        <div key={sala}>
          <div className="mb-1.5 flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: C.primary }}>{sala}</span>
            <span className="h-px flex-1" style={{ backgroundColor: C.border }} />
          </div>
          <CrudSection titulo={sala} entidad="equipos" datos={db.equipos.filter((e) => e.sala === sala)} setDatos={set.equipos} onAuditoria={log}
            columnas={columnas} campos={campos} detalle={detalle} />
        </div>
      ))}
    </div>
  );
}

function InventarioView({ db, set, log }) {
  return (
    <CrudSection titulo="Inventario" entidad="nutrientes" datos={db.nutrientes} setDatos={set.nutrientes} onAuditoria={log}
      columnas={[
        { key: "nombre", label: "Insumo" },
        { key: "marca", label: "Marca" },
        { key: "stock_actual", label: "Stock", render: (r) => <span className="flex items-center gap-1.5">{r.stock_actual} {r.unidad}{r.stock_actual < r.stock_minimo && <Badge tone="warn">bajo</Badge>}</span> },
        { key: "costo_unitario", label: "Costo unit.", render: (r) => money(r.costo_unitario) },
      ]}
      campos={[
        { name: "nombre", label: "Nombre" },
        { name: "tipo", label: "Tipo" },
        { name: "marca", label: "Marca" },
        { name: "stock_actual", label: "Stock actual", type: "number" },
        { name: "unidad", label: "Unidad" },
        { name: "costo_unitario", label: "Costo unitario", type: "number", avanzado: true },
        { name: "stock_minimo", label: "Stock mínimo (alerta)", type: "number", avanzado: true },
      ]}
    />
  );
}

function CalendarioRiegoWidget({ db, set, log }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const [formAbierto, setFormAbierto] = useState(false);
  const filas = [...db.riegos].sort((a, b) => a.hora - b.hora);

  const agregar = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const hh = Math.min(23, Math.max(0, Number(fd.get("hh") || 0)));
    const mm = Math.min(59, Math.max(0, Number(fd.get("mm") || 0)));
    const ss = Math.min(59, Math.max(0, Number(fd.get("ss") || 0)));
    const sectorId = fd.get("sector_id");
    const d = new Date(); d.setHours(hh, mm, ss, 0);
    const nuevo = { id: uid(), sector_id: sectorId, tipo: fd.get("tipo"), hora: d.getTime(), pulsos: Math.max(1, Number(fd.get("pulsos") || 1)), duracion_seg: Number(fd.get("duracion_seg") || 0), volumen_l: Number(fd.get("volumen_l") || 0), estado: "programado" };
    set.riegos((prev) => [...prev, nuevo]);
    log("crear", "riegos", `${db.sectores.find((s) => s.id === sectorId)?.nombre} · ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`);
    e.currentTarget.reset();
    setFormAbierto(false);
  };
  const eliminar = (r) => {
    set.riegos((prev) => prev.filter((x) => x.id !== r.id));
    log("borrar", "riegos", hora(r.hora));
  };

  return (
    <Panel title="Calendario de riego" right={<Button size="sm" variant="accent" onClick={() => setFormAbierto((v) => !v)}><Plus className="h-3.5 w-3.5" /> Programar</Button>}>
      <p className="mb-2.5 text-[11px]" style={{ color: C.muted }}>Comparte los datos con el RiegoViewer del Dashboard — programá acá el detalle fino (hora, minuto, segundo y pulsos) por sector.</p>
      {formAbierto && (
        <form onSubmit={agregar} className="mb-3 grid grid-cols-2 gap-2 rounded-xl border p-3 sm:grid-cols-4" style={{ borderColor: C.border, backgroundColor: C.surface }}>
          <Field label="Sector"><Select name="sector_id" required><option value="">—</option>{db.sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</Select></Field>
          <Field label="Tipo"><Select name="tipo" defaultValue="automatico"><option value="automatico">Automático</option><option value="manual">Manual</option></Select></Field>
          <Field label="Hora (0-23)"><Input type="number" name="hh" min="0" max="23" defaultValue={8} /></Field>
          <Field label="Minuto"><Input type="number" name="mm" min="0" max="59" defaultValue={0} /></Field>
          <Field label="Segundo"><Input type="number" name="ss" min="0" max="59" defaultValue={0} /></Field>
          <Field label="Pulsos"><Input type="number" name="pulsos" min="1" defaultValue={1} /></Field>
          <Field label="Duración por pulso (seg)"><Input type="number" name="duracion_seg" defaultValue={90} /></Field>
          <Field label="Volumen (L)"><Input type="number" name="volumen_l" defaultValue={10} /></Field>
          <Button type="submit" variant="primary" className="col-span-2 sm:col-span-4">Guardar programación</Button>
        </form>
      )}
      <Tabla cols={[
        { key: "hora", label: "Hora", render: (r) => new Date(r.hora).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) },
        { key: "sector_id", label: "Sector", render: (r) => db.sectores.find((s) => s.id === r.sector_id)?.nombre ?? "—" },
        { key: "tipo", label: "Tipo", render: (r) => <Badge tone={r.tipo === "automatico" ? "info" : "muted"}>{r.tipo}</Badge> },
        { key: "pulsos", label: "Pulsos" },
        { key: "duracion_seg", label: "Duración", render: (r) => `${r.duracion_seg}s` },
        { key: "estado", label: "Estado", render: (r) => <Badge tone={r.estado === "completado" ? "ok" : "warn"}>{r.estado}</Badge> },
        { key: "_del", label: "", render: (r) => <button onClick={() => pedirConfirmacion(() => eliminar(r), "¿Eliminar este riego programado?")} aria-label="Eliminar"><Trash2 className="h-3.5 w-3.5" style={{ color: C.destructive }} /></button> },
      ]} rows={filas} vacio="Sin riegos programados" />
    </Panel>
  );
}

function ClonesWidget({ db, set, log }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const clones = db.clonesSeguimiento;
  const listos = clones.filter((c) => c.dias.every(Boolean));

  const agregarClon = () => {
    const nuevo = { id: uid(), nombre: `Clon ${clones.length + 1}`, genetica: "Sin definir", dias: Array(15).fill(false) };
    set.clonesSeguimiento((prev) => [...prev, nuevo]);
    log("crear", "clonesSeguimiento", nuevo.nombre);
  };
  const toggleDia = (id, i) => {
    set.clonesSeguimiento((prev) => prev.map((c) => (c.id === id ? { ...c, dias: c.dias.map((v, idx) => (idx === i ? !v : v)) } : c)));
  };
  const editarCampo = (id, campo, valor) => {
    set.clonesSeguimiento((prev) => prev.map((c) => (c.id === id ? { ...c, [campo]: valor } : c)));
  };
  const borrarClon = (id) => {
    const c = clones.find((x) => x.id === id);
    set.clonesSeguimiento((prev) => prev.filter((x) => x.id !== id));
    log("borrar", "clonesSeguimiento", c?.nombre ?? "");
  };
  const moverA = (clon, sectorId, sectorLabel) => {
    const sector = db.sectores.find((s) => s.id === sectorId);
    const ubicAbrev = sector?.abreviacion || abreviar5(sector?.nombre ?? "SEC");
    const abrevGen = (clon.genetica || "").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "GEN";
    const codigo = `${ubicAbrev}-${abrevGen}-${String(db.plantas.filter((p) => p.sector_id === sectorId).length + 1).padStart(4, "0")}`;
    const nuevaPlanta = { id: uid(), codigo, sector_id: sectorId, lote_id: null, genetica: clon.genetica, altura_cm: 5, nodos: 1, vitalidad: 100, estrellas: 0, notas: `Enraizado desde seguimiento de clones (${clon.nombre})` };
    set.plantas((prev) => [...prev, nuevaPlanta]);
    set.clonesSeguimiento((prev) => prev.filter((c) => c.id !== clon.id));
    log("crear", "plantas", `${nuevaPlanta.codigo} · desde clon "${clon.nombre}" → ${sectorLabel}`);
  };

  return (
    <Panel title="Clones" right={
      <Button size="sm" variant="accent" onClick={agregarClon}><Plus className="h-3.5 w-3.5" /> Clon</Button>
    }>
      <p className="mb-2 text-[11px]" style={{ color: C.muted }}>Marcá cada día hasta que enraíce. Cuando estén los 15 días tildados, el clon aparece abajo como listo para mover.</p>
      <div className="-mx-3 overflow-x-auto">
        <table className="w-full min-w-max border-collapse text-[11px]">
          <thead>
            <tr className="border-b" style={{ borderColor: C.border }}>
              <th className="px-2 py-1.5 text-left text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>Planta</th>
              <th className="px-2 py-1.5 text-left text-[9px] uppercase tracking-wider" style={{ color: C.muted }}>Genética</th>
              {Array.from({ length: 15 }, (_, i) => (
                <th key={i} className="px-1 py-1.5 text-center text-[9px] font-mono" style={{ color: C.muted }}>{i + 1}</th>
              ))}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {clones.map((c) => {
              const completo = c.dias.every(Boolean);
              return (
                <tr key={c.id} className="border-b last:border-0" style={{ borderColor: "color-mix(in oklab, " + C.border + " 60%, transparent)" }}>
                  <td className="px-2 py-1">
                    <input defaultValue={c.nombre} onBlur={(e) => editarCampo(c.id, "nombre", e.target.value)} className="w-24 rounded bg-transparent font-mono text-[11px] outline-none" style={{ color: C.fg }} />
                  </td>
                  <td className="px-2 py-1">
                    <input defaultValue={c.genetica} onBlur={(e) => editarCampo(c.id, "genetica", e.target.value)} className="w-24 rounded bg-transparent text-[11px] outline-none" style={{ color: C.muted }} />
                  </td>
                  {c.dias.map((marcado, i) => (
                    <td key={i} className="px-0.5 py-1 text-center">
                      <button onClick={() => toggleDia(c.id, i)} className="grid h-6 w-6 place-items-center rounded-md border"
                        style={{ borderColor: marcado ? C.primary : C.border, backgroundColor: marcado ? "color-mix(in oklab, " + C.primary + " 20%, transparent)" : "transparent", color: C.primary }}>
                        {marcado ? "✓" : ""}
                      </button>
                    </td>
                  ))}
                  <td className="px-1 py-1">
                    {completo ? <Badge tone="ok">Listo</Badge> : <button onClick={() => pedirConfirmacion(() => borrarClon(c.id), `¿Quitar "${c.nombre}" del seguimiento?`)}><Trash2 className="h-3.5 w-3.5" style={{ color: C.destructive }} /></button>}
                  </td>
                </tr>
              );
            })}
            {!clones.length && (
              <tr><td colSpan={18} className="py-6 text-center text-xs" style={{ color: C.muted }}>Sin clones en seguimiento — sumá uno con "+ Clon"</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 border-t pt-3" style={{ borderColor: C.border }}>
        <div className="mb-1.5 text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>Clones listos · {listos.length}</div>
        {listos.length ? (
          <ul className="grid gap-1.5">
            {listos.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-2.5 py-2" style={{ borderColor: C.primary, backgroundColor: C.surface }}>
                <span className="text-[12px] font-semibold">{c.nombre} <span className="font-normal" style={{ color: C.muted }}>· {c.genetica}</span></span>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="accent" onClick={() => moverA(c, "s14", "RackVeg")}>→ Vege</Button>
                  <Button size="sm" variant="accent" onClick={() => moverA(c, "s18", "Clones en 500ml")}>→ Clones 500ml</Button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="py-2 text-center text-xs" style={{ color: C.muted }}>Sin clones listos todavía</p>}
      </div>
    </Panel>
  );
}

function CalendarioView({ db, set, log }) {
  const opcionesSector = db.sectores.map((s) => ({ value: s.id, label: s.nombre }));
  const opcionesUsuario = db.usuarios.map((u) => ({ value: u.id, label: u.nombre }));
  return (
    <div className="grid gap-3">
      <CrudSection titulo="Calendario / Tareas" entidad="tareas" datos={[...db.tareas].sort((a, b) => a.fecha_hora - b.fecha_hora)} setDatos={set.tareas} onAuditoria={log}
        columnas={[
          { key: "titulo", label: "Tarea" },
          { key: "sector_id", label: "Sector", render: (r) => db.sectores.find((s) => s.id === r.sector_id)?.nombre ?? "—" },
          { key: "responsable_id", label: "Responsable", render: (r) => db.usuarios.find((u) => u.id === r.responsable_id)?.nombre ?? "—" },
          { key: "fecha_hora", label: "Cuándo", render: (r) => fechaHora(r.fecha_hora) },
          { key: "estado", label: "Estado", render: (r) => <Badge tone={r.estado === "vencida" ? "bad" : r.estado === "completada" ? "ok" : "muted"}>{r.estado}</Badge> },
        ]}
        campos={[
          { name: "titulo", label: "Título" },
          { name: "descripcion", label: "Descripción de la tarea", type: "textarea" },
          { name: "sala", label: "Sala", type: "select", options: SALAS.map((s) => ({ value: s, label: s })) },
          { name: "sector_id", label: "Sector", type: "select", options: opcionesSector },
          { name: "responsable_id", label: "Responsable", type: "select", options: opcionesUsuario },
          { name: "fecha_hora", label: "Fecha y hora", type: "datetime-local" },
          { name: "estado", label: "Estado", type: "select", options: [{ value: "pendiente", label: "Pendiente" }, { value: "en_progreso", label: "En progreso" }, { value: "completada", label: "Completada" }, { value: "vencida", label: "Vencida" }] },
        ]}
        valoresPorDefecto={{ estado: "pendiente", alarma_activa: true }}
      />
      <CalendarioRiegoWidget db={db} set={set} log={log} />
      <ClonesWidget db={db} set={set} log={log} />
    </div>
  );
}

function AccesoView({ db, set, log }) {
  const adentro = db.acceso.filter((a) => !a.hora_egreso);
  return (
    <div className="grid gap-3">
      <Panel title={`Quién está adentro · ${adentro.length}`}>
        {adentro.length ? (
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {adentro.map((a) => {
              const u = db.usuarios.find((x) => x.id === a.usuario_id);
              const s = db.sectores.find((x) => x.id === a.sector_id);
              return <li key={a.id} className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2" style={{ borderColor: C.border, backgroundColor: C.surface }}>
                <span className="font-mono text-[12px]">{u?.nombre}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>{s?.nombre} · {new Date(a.hora_ingreso).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false })}</span>
                  <Button size="sm" variant="default" onClick={() => { set.acceso((prev) => prev.map((x) => x.id === a.id ? { ...x, hora_egreso: Date.now() } : x)); log("editar", "control_acceso", u?.nombre + " · egreso"); }}>Marcar egreso</Button>
                </div>
              </li>;
            })}
          </ul>
        ) : <p className="py-4 text-center text-xs" style={{ color: C.muted }}>Nadie en planta</p>}
      </Panel>
      <CrudSection titulo="Registro de accesos" entidad="control_acceso" datos={db.acceso} setDatos={set.acceso} onAuditoria={log}
        columnas={[
          { key: "usuario_id", label: "Usuario", render: (r) => db.usuarios.find((u) => u.id === r.usuario_id)?.nombre ?? "—" },
          { key: "sector_id", label: "Sector", render: (r) => db.sectores.find((s) => s.id === r.sector_id)?.nombre ?? "—" },
          { key: "hora_ingreso", label: "Ingreso", render: (r) => fechaHora(r.hora_ingreso) },
          { key: "hora_egreso", label: "Egreso", render: (r) => r.hora_egreso ? fechaHora(r.hora_egreso) : <Badge tone="ok">adentro</Badge> },
        ]}
        campos={[
          { name: "usuario_id", label: "Usuario", type: "select", options: db.usuarios.map((u) => ({ value: u.id, label: u.nombre })) },
          { name: "sector_id", label: "Sector", type: "select", options: db.sectores.map((s) => ({ value: s.id, label: s.nombre })) },
          { name: "hora_ingreso", label: "Hora de ingreso", type: "datetime-local" },
          { name: "hora_egreso", label: "Hora de egreso", type: "datetime-local", avanzado: true },
        ]}
      />
    </div>
  );
}

function CeldaTexto({ valor, onCommit, ancho = 100, tipo = "text", placeholder }) {
  return (
    <input
      defaultValue={valor}
      type={tipo}
      placeholder={placeholder}
      onBlur={(e) => onCommit(tipo === "number" ? Number(e.target.value || 0) : e.target.value)}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
      className="w-full rounded-lg px-1 py-1 font-mono text-[12px] outline-none"
      style={{ width: ancho, color: C.fg, backgroundColor: "transparent" }}
    />
  );
}

function CajaFila({ f, db, onChange, onDelete }) {
  const subtotal = Number(f.cantidad || 0) * Number(f.costo_unitario || 0);
  return (
    <tr className="border-b last:border-0" style={{ borderColor: "color-mix(in oklab, " + C.border + " 60%, transparent)" }}>
      <td className="px-1.5 py-1">
        <input type="date" defaultValue={f.fecha} onBlur={(e) => onChange("fecha", e.target.value)}
          className="rounded-lg bg-transparent px-1 py-1 font-mono text-[12px] outline-none" style={{ color: C.fg, width: 118 }} />
      </td>
      <td className="px-1.5 py-1">
        <select defaultValue={f.tipo} onChange={(e) => onChange("tipo", e.target.value)}
          className="rounded-lg bg-transparent px-1 py-1 font-mono text-[12px] outline-none" style={{ color: C.fg }}>
          <option value="Insumo">Insumo</option>
          <option value="Servicio">Servicio</option>
        </select>
      </td>
      <td className="px-1.5 py-1"><CeldaTexto valor={f.item} onCommit={(v) => onChange("item", v)} ancho={150} placeholder="Ítem…" /></td>
      <td className="px-1.5 py-1">
        <select defaultValue={f.sector_id ?? ""} onChange={(e) => onChange("sector_id", e.target.value || null)}
          className="rounded-lg bg-transparent px-1 py-1 font-mono text-[12px] outline-none" style={{ color: C.fg }}>
          <option value="">—</option>
          {db.sectores.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
        </select>
      </td>
      <td className="px-1.5 py-1"><CeldaTexto valor={f.cantidad} tipo="number" onCommit={(v) => onChange("cantidad", v)} ancho={55} /></td>
      <td className="px-1.5 py-1"><CeldaTexto valor={f.unidad} onCommit={(v) => onChange("unidad", v)} ancho={55} /></td>
      <td className="px-1.5 py-1"><CeldaTexto valor={f.costo_unitario} tipo="number" onCommit={(v) => onChange("costo_unitario", v)} ancho={85} /></td>
      <td className="px-1.5 py-1"><CeldaTexto valor={f.proveedor} onCommit={(v) => onChange("proveedor", v)} ancho={120} placeholder="Proveedor…" /></td>
      <td className="px-1.5 py-1 text-right font-mono font-semibold" style={{ color: C.primary }}>{money(subtotal)}</td>
      <td className="px-1.5 py-1"><button onClick={onDelete} aria-label="Eliminar ítem"><Trash2 className="h-3.5 w-3.5" style={{ color: C.destructive }} /></button></td>
    </tr>
  );
}

function BalanceMensual({ db, set, log }) {
  const meses = Array.from(new Set([
    ...db.caja.map((f) => (f.fecha || "").slice(0, 7)),
    ...db.aportesMensuales.map((a) => a.mes),
  ].filter(Boolean))).sort();

  let acumulado = Number(db.capitalInicial || 0);
  const filas = meses.map((mes) => {
    const gasto = db.caja.filter((f) => (f.fecha || "").slice(0, 7) === mes).reduce((a, f) => a + Number(f.cantidad || 0) * Number(f.costo_unitario || 0), 0);
    const aporte = db.aportesMensuales.filter((a) => a.mes === mes).reduce((a, x) => a + Number(x.monto || 0), 0);
    const inicio = acumulado;
    acumulado = inicio + aporte - gasto;
    return { mes, gasto, aporte, inicio, fin: acumulado };
  });

  const actualizarAporte = (mes, valor) => {
    set.aportesMensuales((prev) => {
      const existe = prev.find((a) => a.mes === mes);
      if (existe) return prev.map((a) => (a.mes === mes ? { ...a, monto: Number(valor) || 0 } : a));
      return [...prev, { id: uid(), mes, monto: Number(valor) || 0 }];
    });
    log("editar", "aportes_mensuales", mes);
  };
  const agregarMes = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const mes = fd.get("mes");
    if (!mes) return;
    set.aportesMensuales((prev) => (prev.some((a) => a.mes === mes) ? prev : [...prev, { id: uid(), mes, monto: 0 }]));
    e.currentTarget.reset();
  };

  return (
    <Panel title="Balance mensual">
      <div className="mb-3 flex flex-wrap items-end gap-3">
        <Field label="Capital inicial">
          <Input type="number" defaultValue={db.capitalInicial}
            onBlur={(e) => { set.capitalInicial(Number(e.target.value) || 0); log("editar", "capital_inicial", e.target.value); }}
            style={{ height: 36, width: 150 }} />
        </Field>
        <form onSubmit={agregarMes} className="flex items-end gap-2">
          <Field label="Agregar mes al historial"><Input type="month" name="mes" style={{ height: 36 }} /></Field>
          <Button type="submit" variant="default">+ Mes</Button>
        </form>
      </div>

      {filas.length ? (
        <div className="-mx-3 overflow-x-auto">
          <table className="w-full min-w-max border-collapse text-[12px]">
            <thead>
              <tr className="border-b" style={{ borderColor: C.border }}>
                {["Mes", "Aporte", "Gastos", "Saldo final"].map((h) => (
                  <th key={h} className="px-2 py-1.5 text-left text-[10px] font-medium uppercase tracking-wider" style={{ color: C.muted }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.mes} className="border-b last:border-0" style={{ borderColor: "color-mix(in oklab, " + C.border + " 60%, transparent)" }}>
                  <td className="px-2 py-1.5 font-mono">{f.mes}</td>
                  <td className="px-2 py-1.5">
                    <input type="number" defaultValue={f.aporte} onBlur={(e) => actualizarAporte(f.mes, e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
                      className="w-24 rounded-lg px-1 py-1 font-mono text-[12px] outline-none" style={{ color: C.primary, backgroundColor: "transparent" }} />
                  </td>
                  <td className="px-2 py-1.5 font-mono" style={{ color: C.muted }}>{money(f.gasto)}</td>
                  <td className="px-2 py-1.5 font-mono font-semibold" style={{ color: f.fin >= 0 ? C.fg : C.destructive }}>{money(f.fin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="py-6 text-center text-xs" style={{ color: C.muted }}>Todavía no hay meses en el historial</p>}
    </Panel>
  );
}

function CajaView({ db, set, log }) {
  const pedirConfirmacion = useConfirmarEliminar();
  const filas = [...db.caja].sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  const total = filas.reduce((a, f) => a + Number(f.cantidad || 0) * Number(f.costo_unitario || 0), 0);

  const agregarFila = () => {
    const nueva = { id: uid(), fecha: new Date().toISOString().slice(0, 10), tipo: "Insumo", item: "", cantidad: 1, unidad: "u", costo_unitario: 0, proveedor: "", sector_id: null };
    set.caja((prev) => [...prev, nueva]);
    log("crear", "caja", "nuevo ítem");
  };
  const actualizarFila = (id, campo, valor) => {
    set.caja((prev) => prev.map((f) => (f.id === id ? { ...f, [campo]: valor } : f)));
  };
  const eliminarFila = (id) => {
    set.caja((prev) => prev.filter((f) => f.id !== id));
    log("borrar", "caja", id);
  };

  return (
    <div className="grid gap-3">
      <Panel title="Caja" right={<Button size="sm" variant="accent" onClick={agregarFila}><Plus className="h-3.5 w-3.5" /> Agregar ítem</Button>}>
        {filas.length ? (
          <div className="-mx-3 overflow-x-auto">
            <table className="w-full min-w-max border-collapse text-[12px]">
              <thead>
                <tr className="border-b" style={{ borderColor: C.border }}>
                  {["Fecha", "Tipo", "Ítem", "Sector", "Cant.", "Unidad", "Costo unit.", "Proveedor", "Subtotal", ""].map((h) => (
                    <th key={h} className="px-1.5 py-1.5 text-left text-[10px] font-medium uppercase tracking-wider" style={{ color: C.muted }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <CajaFila key={f.id} f={f} db={db} onChange={(campo, v) => actualizarFila(f.id, campo, v)} onDelete={() => pedirConfirmacion(() => eliminarFila(f.id), `¿Eliminar "${f.item || "este ítem"}" de la caja?`)} />
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="py-8 text-center text-xs" style={{ color: C.muted }}>Sin ítems cargados — tocá "Agregar ítem" para empezar</p>}
      </Panel>

      <div className="flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: C.border, backgroundColor: C.surface }}>
        <span className="text-[10px] uppercase tracking-wider" style={{ color: C.muted }}>{filas.length} ítems cargados</span>
        <span className="font-mono text-lg font-bold" style={{ color: C.primary }}>{money(total)}</span>
      </div>

      <BalanceMensual db={db} set={set} log={log} />
    </div>
  );
}

function FinanzasView({ db, set, log }) {
  const gastoTotal = db.gastos.reduce((a, g) => a + Number(g.monto), 0);
  const porCategoria = CATEGORIAS_GASTO.map((c) => ({ categoria: c, monto: db.gastos.filter((g) => g.categoria === c).reduce((a, g) => a + Number(g.monto), 0) }));
  return (
    <div className="grid gap-3">
      <Panel title="Resumen financiero">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          <Stat label="Gasto acumulado" value={money(gastoTotal)} tone="ok" />
          <Stat label="Registros" value={db.gastos.length} />
          <Stat label="Mayor categoría" value={porCategoria.sort((a, b) => b.monto - a.monto)[0]?.categoria ?? "—"} />
          <Stat label="Sectores con gasto" value={new Set(db.gastos.map((g) => g.sector_id).filter(Boolean)).size} />
        </div>
        <ResponsiveContainer width="100%" height={140} className="mt-3">
          <BarChart data={porCategoria}>
            <XAxis dataKey="categoria" tick={{ fill: C.muted, fontSize: 10 }} />
            <YAxis tick={{ fill: C.muted, fontSize: 10 }} />
            <Tooltip contentStyle={{ backgroundColor: C.surface2, border: `1px solid ${C.border}`, fontSize: 11 }} />
            <Bar dataKey="monto" fill={C.chart2} radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
      <CrudSection titulo="Gastos" entidad="gastos" datos={db.gastos} setDatos={set.gastos} onAuditoria={log}
        columnas={[
          { key: "descripcion", label: "Descripción" },
          { key: "categoria", label: "Categoría", render: (r) => <Badge tone="info">{r.categoria}</Badge> },
          { key: "monto", label: "Monto", render: (r) => money(r.monto) },
          { key: "fecha", label: "Fecha", render: (r) => fecha(r.fecha) },
          { key: "sector_id", label: "Sector", render: (r) => db.sectores.find((s) => s.id === r.sector_id)?.nombre ?? "—" },
        ]}
        campos={[
          { name: "descripcion", label: "Descripción" },
          { name: "categoria", label: "Categoría", type: "select", options: CATEGORIAS_GASTO.map((c) => ({ value: c, label: c })) },
          { name: "monto", label: "Monto ($)", type: "number" },
          { name: "fecha", label: "Fecha", type: "date" },
          { name: "sector_id", label: "Sector (opcional)", type: "select", options: db.sectores.map((s) => ({ value: s.id, label: s.nombre })), avanzado: true },
        ]}
      />
    </div>
  );
}

function TelegramView({ cfg, setCfg }) {
  const eventos = [
    { key: "tareas_vencidas", label: "Tareas vencidas" },
    { key: "mantenimiento_equipos", label: "Mantenimiento de equipos" },
    { key: "alertas_sensores", label: "Alertas de sensores" },
    { key: "gastos_grandes", label: "Gastos grandes" },
  ];
  return (
    <Panel title="Bot de Telegram">
      <div className="grid max-w-md gap-3">
        <Field label="Chat ID"><Input value={cfg.chat_id ?? ""} onChange={(e) => setCfg({ ...cfg, chat_id: e.target.value })} placeholder="-100XXXXXXXXXX" /></Field>
        <Field label="Bot activo">
          <button type="button" onClick={() => setCfg({ ...cfg, bot_activo: !cfg.bot_activo })} className="inline-flex h-9 items-center rounded-xl border px-3 text-[12px]" style={{ borderColor: C.borderStrong, backgroundColor: cfg.bot_activo ? "color-mix(in oklab, " + C.primary + " 15%, transparent)" : C.surface2, color: cfg.bot_activo ? C.primary : C.muted }}>
            {cfg.bot_activo ? "Activado" : "Desactivado"}
          </button>
        </Field>
        <Field label="Eventos que notifica">
          <div className="grid gap-1.5">
            {eventos.map((ev) => (
              <label key={ev.key} className="flex items-center gap-2 text-[12px]">
                <input type="checkbox" checked={cfg.eventos_activos.includes(ev.key)} onChange={(e) => setCfg({ ...cfg, eventos_activos: e.target.checked ? [...cfg.eventos_activos, ev.key] : cfg.eventos_activos.filter((x) => x !== ev.key) })} className="h-5 w-5" style={{ accentColor: C.primary }} />
                {ev.label}
              </label>
            ))}
          </div>
        </Field>
      </div>
    </Panel>
  );
}

function ConfiguracionView({ sesion, cambiarRol }) {
  return (
    <Panel title="Configuración">
      <div className="grid max-w-md gap-3">
        <Stat label="Usuario" value={sesion.nombre} sub={sesion.email} />
        <Field label="Rol (demo — cambiar para probar accesos)">
          <div className="flex gap-2">
            <Button variant={sesion.rol === "admin" ? "primary" : "default"} onClick={() => cambiarRol("admin")}>Admin</Button>
            <Button variant={sesion.rol === "operario" ? "primary" : "default"} onClick={() => cambiarRol("operario")}>Operario</Button>
          </div>
        </Field>
        <p className="text-[11px]" style={{ color: C.muted }}>La pestaña Auditoría solo es visible para el rol Admin — es la misma restricción que aplica la RLS de Supabase en la app real.</p>
      </div>
    </Panel>
  );
}

function AuditoriaView({ db, sesion }) {
  if (sesion.rol !== "admin") {
    return <Panel title="Auditoría"><div className="flex flex-col items-center gap-2 py-8 text-center"><Ban className="h-6 w-6" style={{ color: C.muted }} /><p className="text-xs" style={{ color: C.muted }}>Esta sección es exclusiva del rol Admin.</p></div></Panel>;
  }
  return (
    <Panel title={`Auditoría · ${db.auditoria.length} eventos`}>
      <Tabla cols={[
        { key: "usuario_nombre", label: "Usuario" },
        { key: "accion", label: "Acción", render: (r) => <Badge tone={r.accion === "borrar" ? "bad" : r.accion === "crear" ? "ok" : "muted"}>{r.accion}</Badge> },
        { key: "entidad_afectada", label: "Entidad" },
        { key: "entidad_id", label: "Registro" },
        { key: "timestamp", label: "Cuándo", render: (r) => fechaHora(r.timestamp) },
      ]} rows={[...db.auditoria].sort((a, b) => b.timestamp - a.timestamp)} />
    </Panel>
  );
}

/* ============================== NAV / SHELL ============================== */
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "monitoreo", label: "Monitoreo", icon: Activity },
  { id: "sectores", label: "Salas", icon: Boxes },
  { id: "plantas", label: "Plantas", icon: Sprout },
  { id: "geneticas", label: "Genéticas", icon: Dna },
  { id: "dietas", label: "Nutrición", icon: FlaskConical },
  { id: "equipos", label: "Equipos", icon: Wrench },
  { id: "inventario", label: "Inventario", icon: Package },
  { id: "calendario", label: "Calendario / Tareas", icon: CalendarDays },
  { id: "acceso", label: "Control de Acceso", icon: DoorOpen },
  { id: "finanzas", label: "Finanzas", icon: Wallet },
  { id: "caja", label: "Caja", icon: Receipt },
  { id: "telegram", label: "Bot de Telegram", icon: Send },
  { id: "configuracion", label: "Configuración", icon: Settings },
];

function AuthView({ onLogin }) {
  return (
    <div className="grid min-h-screen place-items-center p-4" style={{ backgroundColor: C.bg, color: C.fg, fontFamily: "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif", fontSize: 13 }}>
      <div className="w-full max-w-sm rounded-2xl border p-6" style={{ borderColor: C.borderStrong, backgroundColor: C.card }}>
        <div className="mb-4 flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg" style={{ backgroundColor: C.primary, color: C.primaryFg }}><Sprout className="h-5 w-5" /></div>
          <span className="font-mono text-base font-bold tracking-tight">TerpsManager</span>
        </div>
        <p className="mb-4 text-[12px]" style={{ color: C.muted }}>Modo sandbox: sin conexión real a Supabase. Elegí un usuario de prueba para entrar.</p>
        <div className="grid gap-2">
          {USUARIOS_SEED.map((u) => (
            <button key={u.id} onClick={() => onLogin(u)} className="flex items-center justify-between rounded-xl border px-3 py-2.5 text-left" style={{ borderColor: C.borderStrong, backgroundColor: C.surface2 }}>
              <span className="font-mono text-[13px]">{u.nombre}</span>
              <Badge tone={u.rol === "admin" ? "ok" : "muted"}>{u.rol}</Badge>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TerpsManagerApp() {
  return (
    <ConfirmacionEliminarProvider>
      <AppInterno />
    </ConfirmacionEliminarProvider>
  );
}

function AppInterno() {
  const [sesion, setSesion] = useState(LOGIN_DESACTIVADO ? USUARIOS_SEED[0] : null);
  const [vista, setVista] = useState("dashboard");

  const [sectores, setSectores] = useState(SECTORES_SEED);
  const [plantas, setPlantas] = useState(PLANTAS_SEED);
  const [lotes] = useState(LOTES_SEED);
  const [dietas, setDietas] = useState(DIETAS_SEED);
  const [equipos, setEquipos] = useState(EQUIPOS_SEED);
  const [nutrientes, setNutrientes] = useState(NUTRIENTES_SEED);
  const [tareas, setTareas] = useState(TAREAS_SEED);
  const [gastos, setGastos] = useState(GASTOS_SEED);
  const [acceso, setAcceso] = useState(ACCESO_SEED);
  const [usuarios] = useState(USUARIOS_SEED);
  const [auditoria, setAuditoria] = useState(AUDITORIA_SEED);
  const [puntajes, setPuntajes] = useState(PUNTAJES_SEED);
  const [riegos, setRiegos] = useState(RIEGOS_SEED);
  const [clones] = useState(CLONES_SEED);
  const [fumigaciones] = useState(FUMIGACION_SEED);
  const [caja, setCaja] = useState(CAJA_SEED);
  const [capitalInicial, setCapitalInicial] = useState(CAPITAL_INICIAL_SEED);
  const [medidores, setMedidores] = useState(MEDIDORES_SEED);
  const [mediciones, setMediciones] = useState([]);
  const [edificio, setEdificio] = useState([]);
  const [clonesSeguimiento, setClonesSeguimiento] = useState(() => [
    { id: "cs1", nombre: "Clon 1", genetica: "Zkittlez", dias: Array.from({ length: 15 }, (_, i) => i < 6) },
    { id: "cs2", nombre: "Clon 2", genetica: "Gorilla Glue #4", dias: Array(15).fill(true) },
  ]);
  const [aportesMensuales, setAportesMensuales] = useState(APORTES_MENSUALES_SEED);
  const [historialCarpetas, setHistorialCarpetas] = useState(HISTORIAL_CARPETAS_SEED);
  const [plantasHistorial, setPlantasHistorial] = useState(PLANTAS_HISTORIAL_SEED);
  const [geneticas, setGeneticas] = useState(GENETICAS_SEED);
  const [telegramCfg, setTelegramCfg] = useState({ chat_id: "", bot_activo: false, eventos_activos: ["tareas_vencidas", "mantenimiento_equipos", "alertas_sensores", "gastos_grandes"] });

  const db = { sectores, plantas, lotes, dietas, equipos, nutrientes, tareas, gastos, acceso, usuarios, auditoria, puntajes, riegos, clones, fumigaciones, caja, historialCarpetas, plantasHistorial, geneticas, capitalInicial, aportesMensuales, medidores, mediciones, edificio, clonesSeguimiento };
  const set = { sectores: setSectores, plantas: setPlantas, dietas: setDietas, equipos: setEquipos, nutrientes: setNutrientes, tareas: setTareas, gastos: setGastos, acceso: setAcceso, riegos: setRiegos, caja: setCaja, historialCarpetas: setHistorialCarpetas, plantasHistorial: setPlantasHistorial, geneticas: setGeneticas, capitalInicial: setCapitalInicial, aportesMensuales: setAportesMensuales, medidores: setMedidores, mediciones: setMediciones, edificio: setEdificio, clonesSeguimiento: setClonesSeguimiento };

  const registrarAuditoria = (accion, entidad, entidadId) => {
    setAuditoria((prev) => [...prev, { id: uid(), usuario_nombre: sesion?.nombre ?? "—", accion, entidad_afectada: entidad, entidad_id: String(entidadId ?? ""), timestamp: Date.now() }]);
  };

  if (!sesion) return <AuthView onLogin={setSesion} />;

  const nav = sesion.rol === "admin" ? [...NAV, { id: "auditoria", label: "Auditoría", icon: ShieldCheck }] : NAV;

  return (
    <div className="flex min-h-screen w-full flex-col" style={{ backgroundColor: C.bg, color: C.fg, fontFamily: "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif", fontSize: 13 }}>
      <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b px-3" style={{ borderColor: C.border, backgroundColor: C.surface }}>
        <span className="flex min-w-0 items-center gap-2">
          <div className="grid h-6 w-6 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: C.primary, color: C.primaryFg }}><Sprout className="h-4 w-4" /></div>
          <span className="truncate font-mono text-[13px] font-semibold">{nav.find((n) => n.id === vista)?.label}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="hidden text-[11px] sm:inline" style={{ color: C.muted }}>{sesion.nombre} · {sesion.rol}</span>
          <button onClick={() => setSesion(null)} aria-label="Salir" title="Salir" className="grid h-8 w-8 place-items-center rounded-lg" style={{ color: C.muted }}>
            <LogOut className="h-4 w-4" />
          </button>
        </span>
      </header>

      <main className="min-w-0 flex-1 p-2.5 pb-24 sm:p-3 sm:pb-24">
        {vista === "dashboard" && <DashboardView db={db} set={set} log={registrarAuditoria} irA={setVista} />}
        {vista === "monitoreo" && <MonitoreoView db={db} set={set} log={registrarAuditoria} />}
        {vista === "sectores" && <SectoresView db={db} set={set} log={registrarAuditoria} />}
        {vista === "plantas" && <PlantasView db={db} set={set} log={registrarAuditoria} />}
        {vista === "geneticas" && <GeneticasView db={db} set={set} log={registrarAuditoria} />}
        {vista === "dietas" && <DietasView db={db} set={set} log={registrarAuditoria} />}
        {vista === "equipos" && <EquiposView db={db} set={set} log={registrarAuditoria} />}
        {vista === "inventario" && <InventarioView db={db} set={set} log={registrarAuditoria} />}
        {vista === "calendario" && <CalendarioView db={db} set={set} log={registrarAuditoria} />}
        {vista === "acceso" && <AccesoView db={db} set={set} log={registrarAuditoria} />}
        {vista === "finanzas" && <FinanzasView db={db} set={set} log={registrarAuditoria} />}
        {vista === "caja" && <CajaView db={db} set={set} log={registrarAuditoria} />}
        {vista === "telegram" && <TelegramView cfg={telegramCfg} setCfg={setTelegramCfg} />}
        {vista === "configuracion" && <ConfiguracionView sesion={sesion} cambiarRol={(r) => setSesion({ ...sesion, rol: r })} />}
        {vista === "auditoria" && <AuditoriaView db={db} sesion={sesion} />}
      </main>

      {/* Menú de pestañas — sidebar horizontal fijo en la parte inferior */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex overflow-x-auto border-t" style={{ borderColor: C.border, backgroundColor: C.surface, paddingBottom: "env(safe-area-inset-bottom)" }}>
        {nav.map((n) => (
          <button key={n.id} onClick={() => setVista(n.id)}
            className="flex min-h-[52px] shrink-0 flex-col items-center justify-center gap-1 px-3.5 py-2 transition-colors"
            style={{ color: vista === n.id ? C.primary : C.muted, borderTop: vista === n.id ? `2px solid ${C.primary}` : "2px solid transparent" }}>
            <n.icon className="h-5 w-5" />
            <span className="whitespace-nowrap text-[9px] font-medium">{n.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
