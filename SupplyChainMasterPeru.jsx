
/**
 * SUPPLY CHAIN MASTER PERÚ — Transport Challenge
 * Módulo 9: Gestión de Transporte
 * Desarrollado para Logística Andina S.A.C.
 *
 * Tecnologías: React + Recharts + Lucide Icons + Tailwind CSS
 * Dirigido a: Estudiantes universitarios de Gestión de Cadena de Suministro
 */

import { useState, useEffect, useRef } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, RadarChart, Radar,
  PolarGrid, PolarAngleAxis
} from "recharts";
import {
  Truck, Ship, Plane, Train, MapPin, Package, TrendingUp,
  TrendingDown, Award, AlertTriangle, CheckCircle, Zap,
  BarChart2, Clock, DollarSign, Leaf, Star, RefreshCw,
  ChevronRight, Info, Target
} from "lucide-react";

// ─── DATOS DE CIUDADES ───────────────────────────────────────────────────────
const CITIES = [
  { id: "lima",      name: "Lima",      km: 420, x: 22, y: 56, color: "#10b981", region: "Costa central" },
  { id: "trujillo",  name: "Trujillo",  km: 130, x: 24, y: 28, color: "#f59e0b", region: "Costa norte" },
  { id: "piura",     name: "Piura",     km: 360, x: 20, y: 14, color: "#8b5cf6", region: "Costa norte" },
  { id: "arequipa",  name: "Arequipa",  km: 950, x: 41, y: 76, color: "#ef4444", region: "Sur" },
];

// ─── MODOS DE TRANSPORTE ─────────────────────────────────────────────────────
const MODES = [
  {
    id: "terrestre", label: "Terrestre", icon: Truck,
    costPerKm: 3.2, speedKmh: 70, baseService: 88, co2PerKm: 0.9,
    color: "#10b981", minCargo: 20, maxCargo: 500,
    pros: ["Flexibilidad de rutas", "Puerta a puerta", "Red extensa"],
    cons: ["Vulnerable a huelgas", "Afectado por clima", "Costo medio"],
    description: "Columna vertebral del transporte peruano. Ideal para distancias medias en la red vial nacional."
  },
  {
    id: "maritimo", label: "Marítimo", icon: Ship,
    costPerKm: 1.8, speedKmh: 35, baseService: 78, co2PerKm: 0.4,
    color: "#3b82f6", minCargo: 100, maxCargo: 500,
    pros: ["Menor costo", "Grandes volúmenes", "Sostenible"],
    cons: ["Tiempo largo", "Solo puertos", "Menor servicio"],
    description: "Cabotaje costero subutilizado. Muy económico para grandes volúmenes entre puertos."
  },
  {
    id: "aereo", label: "Aéreo", icon: Plane,
    costPerKm: 12.0, speedKmh: 750, baseService: 97, co2PerKm: 2.8,
    color: "#f59e0b", minCargo: 10, maxCargo: 150,
    pros: ["Rapidísimo", "Máximo servicio", "Seguridad alta"],
    cons: ["Muy caro", "Capacidad limitada", "Alto CO₂"],
    description: "Para emergencias y productos de alto valor. Garantiza el mayor nivel de servicio del mercado."
  },
  {
    id: "ferroviario", label: "Ferroviario", icon: Train,
    costPerKm: 2.1, speedKmh: 60, baseService: 83, co2PerKm: 0.3,
    color: "#a78bfa", minCargo: 80, maxCargo: 500,
    pros: ["Muy sostenible", "Económico", "Puntual"],
    cons: ["Red limitada", "Poco flexible", "Infraestructura escasa"],
    description: "El más sostenible. Cobertura limitada en Perú pero costo por tonelada muy bajo."
  },
];

// ─── EVENTOS ALEATORIOS ───────────────────────────────────────────────────────
const EVENTS = [
  { icon: "🌊", title: "Fenómeno El Niño", text: "Carreteras costeñas afectadas. Transporte terrestre +40% costo.", effect: { costMod: { terrestre: 1.4 }, timeMod: { terrestre: 1.3 } } },
  { icon: "⛽", title: "Alza del combustible", text: "Precio del petróleo sube 25%. Terrestre y aéreo incrementan tarifas.", effect: { costMod: { terrestre: 1.25, aereo: 1.25 } } },
  { icon: "🚧", title: "Huelga de transportistas", text: "Paro nacional de transportistas 48h. Envíos terrestres retrasados.", effect: { timeMod: { terrestre: 2.5 }, serviceMod: { terrestre: -15 } } },
  { icon: "🌁", title: "Puerto de Chimbote congestionado", text: "Congestión portuaria aumenta tiempos marítimos un 30%.", effect: { timeMod: { maritimo: 1.3 }, costMod: { maritimo: 1.15 } } },
  { icon: "💥", title: "Quiebra de proveedor", text: "Proveedor principal quiebra. Inventario reducido 20% de emergencia.", effect: { inventoryMod: -0.2 } },
  { icon: "📈", title: "¡Demanda extraordinaria!", text: "Pedido urgente de cliente VIP. Bonus S/15,000 si entregas hoy.", effect: { bonus: 15000, requiredService: 95 } },
  { icon: "🔌", title: "Ataque cibernético", text: "Sistema ERP caído. Costos de coordinación +10% en todos los modos.", effect: { costMod: { terrestre: 1.1, maritimo: 1.1, aereo: 1.1, ferroviario: 1.1 } } },
  { icon: "☀️", title: "Día perfecto de operaciones", text: "Condiciones ideales. Todos los modos con +5% nivel de servicio.", effect: { serviceMod: { terrestre: 5, maritimo: 5, aereo: 5, ferroviario: 5 } } },
];

// ─── CONSEJOS DEL SCM ADVISOR ─────────────────────────────────────────────────
const ADVICE = {
  terrestre: {
    profit_ok: "Excelente decisión. El terrestre es la columna del supply chain peruano. Considera contratos de largo plazo con transportistas para asegurar capacidad y reducir costos hasta un 15%.",
    profit_bad: "Pérdida en este envío. Evalúa consolidar carga con otros pedidos para distribuir el costo fijo. La consolidación puede reducir el costo por unidad hasta un 35%.",
    high_service: "Nivel de servicio óptimo. Para mantenerlo, implementa GPS tracking y KPIs de On-Time Delivery con tus transportistas.",
    low_service: "Servicio deficiente. Revisa SLAs con tus proveedores logísticos. Considera rutas alternativas o buffer de tiempo en la planificación."
  },
  maritimo: {
    profit_ok: "El cabotaje marítimo está siendo aprovechado correctamente. Recuerda: es el modo más económico para grandes volúmenes entre puertos costeros del Perú.",
    profit_bad: "Para el marítimo, el volumen es clave. Compara costos FCL vs LCL. Con más de 200 unidades, el FCL puede ser hasta 40% más económico.",
    high_service: "Para cabotaje, este nivel de servicio es muy bueno. Asegúrate de tener almacén buffer en el puerto de destino.",
    low_service: "El marítimo tiene el servicio más bajo por exposición a factores externos. Incluye seguros de carga y buffer de tiempo del 20% en tus planes."
  },
  aereo: {
    profit_ok: "El aéreo es costoso pero justificado cuando el valor del producto o la urgencia lo ameritan. Calcula siempre el costo de oportunidad vs el sobrecosto.",
    profit_bad: "El aéreo raramente es rentable para productos de bajo valor. Reserva este modo para emergencias, productos perecederos o mercancías de alto valor.",
    high_service: "El aéreo garantiza el mejor servicio. Para mantener esta ventaja competitiva, negocia SLAs directamente con las aerolíneas.",
    low_service: "Nivel de servicio bajo para el aéreo es inusual. Revisa conectividad aeroportuaria en destino y horarios de vuelo."
  },
  ferroviario: {
    profit_ok: "El ferroviario es el modo más sostenible y económico cuando hay cobertura. Considera contratos de volumen mínimo garantizado para mejores tarifas.",
    profit_bad: "Con contratos de largo plazo, el ferroviario puede reducir costos hasta 25%. Evalúa compromisos de volumen anual.",
    high_service: "Excelente. La puntualidad ferroviaria es históricamente alta cuando se planifica con anticipación.",
    low_service: "El ferroviario requiere planificación anticipada. Usa los terminales como hubs y complementa con distribución terrestre de última milla."
  }
};

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────
export default function SupplyChainMasterPeru() {
  const [screen, setScreen] = useState("welcome"); // welcome | game | results
  const [selectedCity, setSelectedCity] = useState(null);
  const [selectedMode, setSelectedMode] = useState(null);
  const [cargo, setCargo] = useState(200);
  const [activeTab, setActiveTab] = useState("transport");
  const [currentEvent, setCurrentEvent] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const [animating, setAnimating] = useState(false);

  const [gameState, setGameState] = useState({
    capital: 1000000,
    servicio: 80,
    inventario: 500,
    camiones: 5,
    clientes: 100,
    utilidad: 0,
    score: 0,
    rounds: 0,
    history: [],
    kpiHistory: [],
  });

  // ── Simulación del envío ──
  const simulate = () => {
    if (!selectedCity || !selectedMode) return;
    if (cargo > gameState.inventario) return;

    const city = CITIES.find((c) => c.id === selectedCity);
    const mode = MODES.find((m) => m.id === selectedMode);
    const event = Math.random() < 0.45 ? EVENTS[Math.floor(Math.random() * EVENTS.length)] : null;
    setCurrentEvent(event);

    const ef = event?.effect || {};
    const costMult = ef.costMod?.[mode.id] || 1;
    const timeMult = ef.timeMod?.[mode.id] || 1;
    const serviceBonus = ef.serviceMod?.[mode.id] || 0;
    const invMod = ef.inventoryMod || 0;

    const baseCost = city.km * mode.costPerKm * (cargo / 100);
    const totalCost = Math.round(baseCost * costMult);
    const timeHours = Math.round((city.km / mode.speedKmh) * timeMult * 10) / 10;
    const timeDays = Math.round((timeHours / 8) * 10) / 10;
    const co2 = Math.round(city.km * mode.co2PerKm * (cargo / 100));
    const revenue = Math.round(cargo * 85);
    const profit = revenue - totalCost;
    const serviceLevel = Math.min(99, Math.round(mode.baseService + serviceBonus + (profit > 0 ? 3 : -5)));
    const bonusCash = ef.bonus && serviceLevel >= (ef.requiredService || 95) ? ef.bonus : 0;
    const finalProfit = profit + bonusCash;

    const pts = Math.max(0, Math.round((finalProfit / 1000) * 10 + serviceLevel / 10 + (co2 < 100 ? 15 : 0)));

    const newState = {
      ...gameState,
      capital: gameState.capital + finalProfit,
      inventario: Math.max(0, Math.round(gameState.inventario * (1 + invMod)) - cargo),
      servicio: Math.round((gameState.servicio * 0.7 + serviceLevel * 0.3) * 10) / 10,
      utilidad: gameState.utilidad + finalProfit,
      score: gameState.score + pts,
      rounds: gameState.rounds + 1,
      history: [
        ...gameState.history,
        { round: gameState.rounds + 1, city: city.name, mode: mode.label, cargo, cost: totalCost, profit: finalProfit, service: serviceLevel, time: timeDays, pts },
      ],
      kpiHistory: [
        ...gameState.kpiHistory,
        { round: `R${gameState.rounds + 1}`, profit: finalProfit, service: serviceLevel, cost: totalCost },
      ],
    };
    setGameState(newState);

    // Comparativa de modos
    const modeComparison = MODES.map((m) => {
      const c = Math.round(city.km * m.costPerKm * (cargo / 100));
      const t = Math.round((city.km / m.speedKmh) * 10) / 10;
      const s = m.baseService;
      const e = Math.round(city.km * m.co2PerKm * (cargo / 100));
      const idx = Math.round((s / 100) * 40 + (1 - c / 6000) * 30 + (1 - e / 500) * 30);
      return { mode: m, cost: c, time: t, service: s, co2: e, idx: Math.max(0, idx) };
    });

    const advPool = ADVICE[mode.id];
    const advice = finalProfit > 0
      ? (serviceLevel >= 90 ? advPool.high_service : advPool.profit_ok)
      : (serviceLevel < 80 ? advPool.low_service : advPool.profit_bad);

    setLastResult({ city, mode, cargo, totalCost, timeHours, timeDays, co2, revenue, profit, finalProfit, serviceLevel, pts, bonusCash, modeComparison, advice, event });
    setAnimating(true);
    setTimeout(() => setAnimating(false), 600);
    setActiveTab("results");
  };

  // ── Medalla según score ──
  const getMedal = (score) => {
    if (score >= 500) return { icon: "🏆", label: "Supply Chain Master", color: "text-yellow-300" };
    if (score >= 300) return { icon: "🥇", label: "Oro Logístico", color: "text-yellow-400" };
    if (score >= 150) return { icon: "🥈", label: "Plata Logística", color: "text-gray-300" };
    return { icon: "🥉", label: "Bronce Logístico", color: "text-amber-600" };
  };

  const medal = getMedal(gameState.score);

  // ── PANTALLA DE BIENVENIDA ──
  if (screen === "welcome") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full text-center">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 bg-red-500/20 border border-red-500/40 rounded-full px-4 py-2 text-red-300 text-sm mb-4">
              <Zap size={14} /> SIMULADOR EMPRESARIAL INTERACTIVO
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">SUPPLY CHAIN</h1>
            <h1 className="text-4xl font-bold text-cyan-400 mb-1">MASTER PERÚ</h1>
            <p className="text-blue-300 text-sm">Logística Andina S.A.C. — Transport Challenge</p>
          </div>

          <div className="bg-blue-900/40 border border-blue-700/40 rounded-2xl p-6 mb-6 text-left">
            <h2 className="text-cyan-400 font-semibold mb-3 flex items-center gap-2">
              <Target size={16} /> Bienvenido, Gerente
            </h2>
            <p className="text-blue-200 text-sm leading-relaxed mb-4">
              Has sido contratado como <strong className="text-white">Gerente de Cadena de Suministro</strong> de
              Logística Andina S.A.C., empresa peruana con sede en Chimbote que comercializa conservas de pescado,
              harina de pescado y productos agroindustriales.
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                { label: "Capital inicial", val: "S/ 1,000,000", icon: DollarSign, color: "text-green-400" },
                { label: "Nivel de servicio", val: "80%", icon: Target, color: "text-blue-400" },
                { label: "Inventario", val: "500 unidades", icon: Package, color: "text-purple-400" },
                { label: "Flota propia", val: "5 camiones", icon: Truck, color: "text-yellow-400" },
              ].map((item) => (
                <div key={item.label} className="bg-slate-800/60 rounded-lg p-3 flex items-center gap-3">
                  <item.icon size={18} className={item.color} />
                  <div>
                    <div className="text-slate-400 text-xs">{item.label}</div>
                    <div className="text-white font-semibold text-sm">{item.val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-900/20 border border-amber-700/30 rounded-xl p-4 mb-6 text-sm text-amber-200 text-left">
            <strong className="text-amber-400">Módulo 9 — Gestión de Transporte:</strong> Selecciona la ciudad destino,
            el modo de transporte y la cantidad de carga. Cada decisión afecta tus KPIs en tiempo real.
            Reacciona a eventos aleatorios y aprende de las consecuencias.
          </div>

          <button
            onClick={() => setScreen("game")}
            className="bg-red-500 hover:bg-red-600 active:scale-95 text-white font-semibold px-10 py-4 rounded-xl text-lg transition-all"
          >
            Iniciar simulación →
          </button>
        </div>
      </div>
    );
  }

  // ── PANTALLA PRINCIPAL DEL JUEGO ──
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Header */}
      <div className="bg-blue-950 border-b border-blue-800/50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-red-500 rounded-lg p-2">
            <Truck size={18} className="text-white" />
          </div>
          <div>
            <div className="font-semibold text-sm text-white">SUPPLY CHAIN MASTER PERÚ</div>
            <div className="text-xs text-blue-400">Logística Andina S.A.C. — Transport Challenge</div>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="bg-slate-800/80 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
            <Star size={12} className="text-yellow-400" />
            <span className="text-yellow-300 font-semibold">{gameState.score.toLocaleString()} pts</span>
          </div>
          <div className="text-xl">{medal.icon}</div>
          <div className="text-slate-400 hidden sm:block text-xs">{medal.label}</div>
        </div>
      </div>

      {/* KPI Bar */}
      <div className="bg-slate-800/80 border-b border-slate-700/50 px-4 py-2">
        <div className="flex gap-4 overflow-x-auto text-xs">
          {[
            { label: "Capital", val: `S/ ${(gameState.capital / 1000).toFixed(0)}K`, color: gameState.capital > 900000 ? "text-green-400" : gameState.capital > 500000 ? "text-yellow-400" : "text-red-400" },
            { label: "Servicio", val: `${gameState.servicio}%`, color: gameState.servicio >= 85 ? "text-green-400" : gameState.servicio >= 75 ? "text-yellow-400" : "text-red-400" },
            { label: "Inventario", val: `${gameState.inventario} u.`, color: "text-purple-400" },
            { label: "Flota", val: `${gameState.camiones} 🚛`, color: "text-blue-400" },
            { label: "Clientes", val: `${gameState.clientes}`, color: "text-cyan-400" },
            { label: "Utilidad", val: `S/ ${gameState.utilidad.toLocaleString()}`, color: gameState.utilidad >= 0 ? "text-green-400" : "text-red-400" },
            { label: "Rondas", val: `${gameState.rounds}`, color: "text-slate-400" },
          ].map((k) => (
            <div key={k.label} className="flex flex-col items-center min-w-fit px-2">
              <span className="text-slate-500">{k.label}</span>
              <span className={`font-semibold ${k.color}`}>{k.val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tab Bar */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 flex gap-1 px-4">
        {[
          { id: "transport", label: "🚛 Envío", icon: null },
          { id: "results", label: "📊 Resultado", icon: null },
          { id: "kpis", label: "📈 KPIs", icon: null },
          { id: "history", label: "📋 Historial", icon: null },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-xs font-medium border-b-2 transition-all ${
              activeTab === tab.id
                ? "border-cyan-400 text-cyan-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── TAB: TRANSPORTE ── */}
      {activeTab === "transport" && (
        <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Panel izquierdo: controles */}
          <div className="lg:col-span-1 space-y-4">
            {/* Ciudad destino */}
            <div className="bg-slate-800/60 rounded-xl p-4">
              <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wide mb-3 flex items-center gap-2">
                <MapPin size={14} /> Ciudad destino (desde Chimbote)
              </h3>
              <div className="space-y-2">
                {CITIES.map((city) => (
                  <button
                    key={city.id}
                    onClick={() => setSelectedCity(city.id)}
                    className={`w-full flex items-center gap-3 p-2.5 rounded-lg border transition-all text-sm ${
                      selectedCity === city.id
                        ? "border-cyan-500/60 bg-cyan-500/10 text-cyan-300"
                        : "border-slate-600/50 bg-slate-700/30 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: city.color }} />
                    <div className="flex-1 text-left">
                      <div className="font-medium">{city.name}</div>
                      <div className="text-xs text-slate-500">{city.region}</div>
                    </div>
                    <div className="text-xs text-slate-500">{city.km} km</div>
                    {selectedCity === city.id && <CheckCircle size={14} className="text-cyan-400" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Modo de transporte */}
            <div className="bg-slate-800/60 rounded-xl p-4">
              <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wide mb-3 flex items-center gap-2">
                <Truck size={14} /> Modo de transporte
              </h3>
              <div className="space-y-2">
                {MODES.map((mode) => {
                  const Icon = mode.icon;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => setSelectedMode(mode.id)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-lg border transition-all text-sm ${
                        selectedMode === mode.id
                          ? "border-red-500/60 bg-red-500/10 text-red-300"
                          : "border-slate-600/50 bg-slate-700/30 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      <Icon size={16} style={{ color: mode.color }} />
                      <div className="flex-1 text-left">
                        <div className="font-medium">{mode.label}</div>
                        <div className="text-xs text-slate-500">S/{mode.costPerKm}/km · {mode.speedKmh} km/h</div>
                      </div>
                      <div className="text-xs" style={{ color: mode.color }}>{mode.baseService}% SV</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cantidad de carga */}
            <div className="bg-slate-800/60 rounded-xl p-4">
              <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wide mb-3 flex items-center gap-2">
                <Package size={14} /> Carga a enviar
              </h3>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-400">Unidades</span>
                <span className="text-cyan-300 font-semibold">{cargo} u.</span>
              </div>
              <input
                type="range" min="20" max={Math.min(500, gameState.inventario)} value={cargo} step={10}
                onChange={(e) => setCargo(parseInt(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>20 u.</span>
                <span>Inventario: {gameState.inventario} u.</span>
              </div>
              {selectedCity && selectedMode && (
                <div className="mt-3 bg-slate-700/50 rounded-lg p-3 text-xs space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Costo estimado</span>
                    <span className="text-red-300 font-medium">
                      S/ {Math.round(CITIES.find((c) => c.id === selectedCity)?.km *
                        MODES.find((m) => m.id === selectedMode)?.costPerKm * (cargo / 100)).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Ingreso estimado</span>
                    <span className="text-green-300 font-medium">S/ {(cargo * 85).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Botón simular */}
            <button
              onClick={simulate}
              disabled={!selectedCity || !selectedMode || cargo > gameState.inventario}
              className="w-full bg-red-500 hover:bg-red-600 disabled:bg-slate-600 disabled:cursor-not-allowed active:scale-98 text-white font-semibold py-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2"
            >
              <Zap size={16} /> Simular envío
            </button>
          </div>

          {/* Panel derecho: mapa + info modo */}
          <div className="lg:col-span-2 space-y-4">
            {/* Mapa SVG */}
            <div className="bg-slate-800/60 rounded-xl p-4">
              <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wide mb-3 flex items-center gap-2">
                <MapPin size={14} /> Red logística — Perú
              </h3>
              <div className="bg-slate-900/80 rounded-xl overflow-hidden">
                <PeruMapSVG selectedCity={selectedCity} />
              </div>
            </div>

            {/* Info del modo seleccionado */}
            {selectedMode && (
              <ModeInfoCard mode={MODES.find((m) => m.id === selectedMode)} />
            )}

            {/* Evento actual */}
            {currentEvent && (
              <div className="bg-red-950/40 border border-red-700/40 rounded-xl p-4 flex gap-3">
                <div className="text-2xl">{currentEvent.icon}</div>
                <div>
                  <div className="text-red-300 font-semibold text-sm">{currentEvent.title}</div>
                  <div className="text-slate-400 text-xs mt-1">{currentEvent.text}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB: RESULTADOS ── */}
      {activeTab === "results" && lastResult && (
        <ResultsTab result={lastResult} gameState={gameState} advice={lastResult.advice} />
      )}
      {activeTab === "results" && !lastResult && (
        <div className="p-8 text-center text-slate-500">
          <Package size={32} className="mx-auto mb-3 opacity-40" />
          <p>Aún no has simulado ningún envío. Ve a la pestaña Envío y simula tu primera decisión.</p>
        </div>
      )}

      {/* ── TAB: KPIs ── */}
      {activeTab === "kpis" && (
        <KpiTab gameState={gameState} medal={medal} />
      )}

      {/* ── TAB: HISTORIAL ── */}
      {activeTab === "history" && (
        <HistoryTab history={gameState.history} />
      )}
    </div>
  );
}

// ─── MAPA SVG DE PERÚ ─────────────────────────────────────────────────────────
function PeruMapSVG({ selectedCity }) {
  const origin = { id: "chimbote", name: "Chimbote", x: 90, y: 145, color: "#ef4444" };
  const destinations = [
    { id: "lima",      name: "Lima",      x: 82,  y: 220, color: "#10b981" },
    { id: "trujillo",  name: "Trujillo",  x: 90,  y: 110, color: "#f59e0b" },
    { id: "piura",     name: "Piura",     x: 78,  y: 62,  color: "#8b5cf6" },
    { id: "arequipa",  name: "Arequipa",  x: 148, y: 295, color: "#ef4444" },
  ];
  const dest = destinations.find((d) => d.id === selectedCity);

  return (
    <svg viewBox="0 0 280 380" width="100%" role="img" aria-label="Mapa del Perú con rutas logísticas desde Chimbote">
      {/* Silueta aproximada del Perú */}
      <path
        d="M80,18 L105,22 L135,18 L162,28 L182,52 L192,78 L200,115 L208,152 L218,192 L228,232 L240,272 L252,305 L242,325 L222,342 L200,362 L172,372 L142,366 L118,348 L96,322 L74,292 L58,255 L48,215 L42,175 L40,135 L50,95 L60,58 L70,28 Z"
        fill="#1e3a5f" stroke="rgba(100,200,255,.15)" strokeWidth="1"
      />
      <text x="165" y="195" fill="rgba(255,255,255,.08)" fontSize="12" textAnchor="middle" fontWeight="500">PERÚ</text>

      {/* Océano Pacífico */}
      <text x="25" y="200" fill="rgba(59,130,246,.3)" fontSize="8" textAnchor="middle" transform="rotate(-90,25,200)">
        OCÉANO PACÍFICO
      </text>

      {/* Ruta animada hacia ciudad seleccionada */}
      {dest && (
        <path
          d={`M${origin.x},${origin.y} Q${(origin.x + dest.x) / 2 + 15},${(origin.y + dest.y) / 2 - 30} ${dest.x},${dest.y}`}
          fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="6,3" opacity=".8"
        />
      )}

      {/* Ciudades destino */}
      {destinations.map((city) => {
        const isSelected = city.id === selectedCity;
        return (
          <g key={city.id}>
            <circle cx={city.x} cy={city.y} r={isSelected ? 8 : 5}
              fill={isSelected ? city.color : "rgba(255,255,255,.25)"}
              stroke={isSelected ? "#fff" : "transparent"} strokeWidth="1.5"
            />
            <text x={city.x} y={city.y - 12} fill={isSelected ? city.color : "#94a3b8"}
              fontSize={isSelected ? 10 : 8} textAnchor="middle" fontWeight={isSelected ? "500" : "400"}>
              {city.name}
            </text>
          </g>
        );
      })}

      {/* Ciudad origen — Chimbote (pulsante) */}
      <circle cx={origin.x} cy={origin.y} r="14" fill="none" stroke="#ef4444" strokeWidth="1" opacity=".4">
        <animate attributeName="r" from="8" to="18" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" from=".6" to="0" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx={origin.x} cy={origin.y} r="7" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
      <text x={origin.x} y={origin.y - 12} fill="#fca5a5" fontSize="10" textAnchor="middle" fontWeight="500">
        {origin.name}
      </text>
      <text x={origin.x} y={origin.y + 20} fill="#94a3b8" fontSize="8" textAnchor="middle">BASE</text>
    </svg>
  );
}

// ─── TARJETA INFO MODO ────────────────────────────────────────────────────────
function ModeInfoCard({ mode }) {
  if (!mode) return null;
  const Icon = mode.icon;
  return (
    <div className="bg-slate-800/60 rounded-xl p-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="rounded-lg p-2" style={{ background: mode.color + "22" }}>
          <Icon size={20} style={{ color: mode.color }} />
        </div>
        <div>
          <h3 className="font-semibold text-white text-sm">{mode.label}</h3>
          <p className="text-slate-400 text-xs mt-0.5">{mode.description}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <p className="text-xs text-slate-500 mb-1">Ventajas</p>
          {mode.pros.map((p) => (
            <div key={p} className="flex items-center gap-1.5 text-xs text-green-300 mb-1">
              <CheckCircle size={10} /> {p}
            </div>
          ))}
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-1">Limitaciones</p>
          {mode.cons.map((c) => (
            <div key={c} className="flex items-center gap-1.5 text-xs text-red-300 mb-1">
              <AlertTriangle size={10} /> {c}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── TAB RESULTADOS ───────────────────────────────────────────────────────────
function ResultsTab({ result, gameState, advice }) {
  const { city, mode, cargo, totalCost, timeHours, timeDays, co2, revenue, profit, finalProfit, serviceLevel, pts, bonusCash, modeComparison } = result;
  const Icon = mode.icon;
  const isProfit = finalProfit > 0;
  const bestMode = [...modeComparison].sort((a, b) => b.idx - a.idx)[0];

  return (
    <div className="p-4 space-y-4">
      {/* Header resultado */}
      <div className={`rounded-xl p-4 border ${isProfit ? "bg-green-950/30 border-green-700/40" : "bg-red-950/30 border-red-700/40"}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon size={18} style={{ color: mode.color }} />
            <span className="font-semibold text-sm">Chimbote → {city.name}</span>
            <span className="text-xs text-slate-400">| {mode.label} | {cargo} u.</span>
          </div>
          <div className={`flex items-center gap-1.5 text-sm font-semibold ${isProfit ? "text-green-400" : "text-red-400"}`}>
            {isProfit ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {isProfit ? "Rentable" : "Deficitario"}
          </div>
        </div>
        <div className="text-2xl font-bold" style={{ color: isProfit ? "#34d399" : "#f87171" }}>
          S/ {finalProfit.toLocaleString()} utilidad neta
          {bonusCash > 0 && <span className="text-sm text-yellow-400 ml-2">(+S/{bonusCash.toLocaleString()} bono)</span>}
        </div>
        <div className="text-xs text-slate-400 mt-1">+{pts} puntos obtenidos · Score total: {gameState.score.toLocaleString()}</div>
      </div>

      {/* Cards KPI del resultado */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Costo logístico", val: `S/ ${totalCost.toLocaleString()}`, sub: `S/${Math.round(totalCost / city.km)}/km`, color: "text-red-300", icon: DollarSign },
          { label: "Tiempo entrega", val: `${timeDays} días`, sub: `${timeHours}h de tránsito`, color: "text-yellow-300", icon: Clock },
          { label: "Nivel de servicio", val: `${serviceLevel}%`, sub: serviceLevel >= 90 ? "Excelente" : serviceLevel >= 80 ? "Bueno" : "Deficiente", color: serviceLevel >= 90 ? "text-green-400" : serviceLevel >= 80 ? "text-yellow-400" : "text-red-400", icon: Target },
          { label: "CO₂ emitido", val: `${co2} kg`, sub: `${Math.round(co2 / cargo * 100) / 100} kg/u.`, color: co2 < 80 ? "text-green-400" : "text-orange-400", icon: Leaf },
        ].map((card) => (
          <div key={card.label} className="bg-slate-800/60 rounded-xl p-3">
            <div className="text-slate-500 text-xs mb-1">{card.label}</div>
            <div className={`font-bold text-lg ${card.color}`}>{card.val}</div>
            <div className="text-xs text-slate-500">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Comparativa de modos */}
      <div className="bg-slate-800/60 rounded-xl p-4">
        <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wide mb-3">Comparativa de modos — {city.name}</h3>
        <div className="space-y-2">
          {modeComparison.map((mc) => {
            const MIcon = mc.mode.icon;
            const isBest = mc.idx === bestMode.idx;
            const isSelected = mc.mode.id === mode.id;
            return (
              <div key={mc.mode.id} className={`flex items-center gap-3 p-2.5 rounded-lg ${isSelected ? "bg-blue-900/30 border border-blue-700/40" : "bg-slate-700/30"}`}>
                <MIcon size={14} style={{ color: mc.mode.color }} />
                <span className="text-xs text-slate-300 w-20 flex-shrink-0">{mc.mode.label}</span>
                <div className="flex-1 grid grid-cols-4 gap-2 text-xs">
                  <div className="text-center"><div className="text-slate-500">Costo</div><div className="text-red-300">S/{mc.cost.toLocaleString()}</div></div>
                  <div className="text-center"><div className="text-slate-500">Tiempo</div><div className="text-yellow-300">{mc.time}h</div></div>
                  <div className="text-center"><div className="text-slate-500">Servicio</div><div className="text-blue-300">{mc.service}%</div></div>
                  <div className="text-center"><div className="text-slate-500">CO₂</div><div className="text-green-300">{mc.co2}kg</div></div>
                </div>
                <div className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isBest ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40" : "text-slate-500"}`}>
                  {isBest ? "★ Óptimo" : `${mc.idx}`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SCM Advisor */}
      <div className="bg-blue-950/40 border-l-4 border-cyan-500 rounded-xl p-4">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold mb-2">
          <Info size={14} /> SCM Advisor — Recomendación
        </div>
        <p className="text-blue-200 text-sm leading-relaxed">{advice}</p>
      </div>

      {/* Gráfico radar del modo */}
      <div className="bg-slate-800/60 rounded-xl p-4">
        <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wide mb-3">Perfil del modo seleccionado</h3>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={[
            { subject: "Costo", A: 100 - Math.round(mode.costPerKm / 12 * 80), fullMark: 100 },
            { subject: "Velocidad", A: Math.round(Math.min(mode.speedKmh, 800) / 8), fullMark: 100 },
            { subject: "Servicio", A: mode.baseService, fullMark: 100 },
            { subject: "Sostenibilidad", A: Math.round(100 - mode.co2PerKm / 2.8 * 70), fullMark: 100 },
            { subject: "Capacidad", A: Math.round(mode.maxCargo / 5), fullMark: 100 },
          ]}>
            <PolarGrid stroke="rgba(255,255,255,.1)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 11 }} />
            <Radar name={mode.label} dataKey="A" stroke={mode.color} fill={mode.color} fillOpacity={0.25} strokeWidth={2} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── TAB KPIs ─────────────────────────────────────────────────────────────────
function KpiTab({ gameState, medal }) {
  const otif = Math.min(99, Math.round(gameState.servicio * 0.95));
  const fillRate = Math.min(100, Math.round(gameState.servicio + 5));
  const rotInv = gameState.inventario > 0 ? Math.round((gameState.rounds * 200) / gameState.inventario * 10) / 10 : 0;

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "OTIF", val: `${otif}%`, color: otif >= 90 ? "text-green-400" : "text-yellow-400", icon: CheckCircle },
          { label: "Fill Rate", val: `${fillRate}%`, color: "text-blue-400", icon: Package },
          { label: "Rotación Inv.", val: `${rotInv}x`, color: "text-purple-400", icon: RefreshCw },
          { label: "Nivel Servicio", val: `${gameState.servicio}%`, color: gameState.servicio >= 85 ? "text-green-400" : "text-yellow-400", icon: Target },
          { label: "Lead Time", val: gameState.rounds > 0 ? `${Math.round(gameState.kpiHistory.reduce((a, k) => a + (k.cost / 50000), 0) / gameState.rounds * 10) / 10} días` : "0 días", color: "text-yellow-400", icon: Clock },
          { label: "ROI", val: gameState.capital > 0 ? `${Math.round((gameState.utilidad / 1000000) * 100)}%` : "0%", color: gameState.utilidad >= 0 ? "text-green-400" : "text-red-400", icon: TrendingUp },
          { label: "Score total", val: gameState.score.toLocaleString(), color: "text-yellow-300", icon: Star },
          { label: "Rondas", val: gameState.rounds, color: "text-slate-400", icon: RefreshCw },
        ].map((k) => (
          <div key={k.label} className="bg-slate-800/60 rounded-xl p-3 flex items-center gap-3">
            <k.icon size={16} className={k.color} />
            <div>
              <div className="text-slate-500 text-xs">{k.label}</div>
              <div className={`font-bold text-base ${k.color}`}>{k.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Gráfico evolución */}
      {gameState.kpiHistory.length > 0 && (
        <div className="bg-slate-800/60 rounded-xl p-4">
          <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wide mb-3">Evolución por ronda</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={gameState.kpiHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
              <XAxis dataKey="round" tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="profit" name="Utilidad S/" radius={[4, 4, 0, 0]}>
                {gameState.kpiHistory.map((entry, index) => (
                  <Cell key={index} fill={entry.profit >= 0 ? "#10b981" : "#ef4444"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Progreso modular */}
      <div className="bg-slate-800/60 rounded-xl p-4">
        <h3 className="text-cyan-400 text-xs font-semibold uppercase tracking-wide mb-3">Módulos del curso</h3>
        {[
          { name: "Fundamentos SCM", pct: 0 },
          { name: "Estrategia y Competitividad", pct: 0 },
          { name: "Rutas de Distribución", pct: 0 },
          { name: "Tecnología SCM", pct: 0 },
          { name: "SCM Sostenible", pct: 0 },
          { name: "Gestión de Compras", pct: 0 },
          { name: "Gestión de Proveedores", pct: 0 },
          { name: "Inventarios y Almacenes", pct: 0 },
          { name: "Transporte y Logística ← ACTIVO", pct: Math.min(100, gameState.rounds * 14), active: true },
          { name: "Diseño de Redes Logísticas", pct: 0 },
          { name: "Oferta y Demanda S&OP", pct: 0 },
          { name: "KPI Logísticos", pct: 0 },
        ].map((mod) => (
          <div key={mod.name} className="mb-2">
            <div className="flex justify-between text-xs mb-1">
              <span className={mod.active ? "text-cyan-300 font-medium" : "text-slate-500"}>{mod.name}</span>
              <span className={mod.active ? "text-cyan-400" : "text-slate-600"}>{mod.pct}%</span>
            </div>
            <div className="h-1.5 bg-slate-700 rounded-full">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: `${mod.pct}%`, background: mod.active ? "#22d3ee" : "#475569" }} />
            </div>
          </div>
        ))}
      </div>

      {/* Medalla */}
      <div className="bg-slate-800/60 rounded-xl p-4 text-center">
        <div className="text-4xl mb-2">{medal.icon}</div>
        <div className={`font-bold text-lg ${medal.color}`}>{medal.label}</div>
        <div className="text-slate-400 text-xs mt-1">{gameState.score} puntos acumulados</div>
        <div className="mt-3 text-xs text-slate-500">
          🥉 Bronce: 0 pts · 🥈 Plata: 150 pts · 🥇 Oro: 300 pts · 🏆 Master: 500 pts
        </div>
      </div>
    </div>
  );
}

// ─── TAB HISTORIAL ────────────────────────────────────────────────────────────
function HistoryTab({ history }) {
  if (!history.length) {
    return (
      <div className="p-8 text-center text-slate-500">
        <BarChart2 size={32} className="mx-auto mb-3 opacity-40" />
        <p>Aún no hay decisiones registradas. Simula tu primer envío.</p>
      </div>
    );
  }
  return (
    <div className="p-4 space-y-3">
      <div className="text-xs text-slate-500 mb-2">{history.length} decisiones registradas</div>
      {[...history].reverse().map((h, i) => (
        <div key={i} className="bg-slate-800/60 rounded-xl p-3 flex items-center gap-3">
          <div className="bg-red-500/20 text-red-300 text-xs font-semibold rounded-lg px-2 py-1 flex-shrink-0">
            R{h.round}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-medium truncate">
              Chimbote → {h.city} · {h.mode} · {h.cargo} u.
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Costo: S/{h.cost.toLocaleString()} · Utilidad: <span className={h.profit >= 0 ? "text-green-400" : "text-red-400"}>S/{h.profit.toLocaleString()}</span> · Servicio: {h.service}% · {h.time} días
            </div>
          </div>
          <div className="text-yellow-400 text-sm font-semibold flex-shrink-0">+{h.pts}</div>
        </div>
      ))}
    </div>
  );
}
