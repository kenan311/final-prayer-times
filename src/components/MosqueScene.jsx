import { motion } from "framer-motion";

const sceneConfig = {
  sabah: {
    orb: "sun",
    orbClass: "bg-amber-200 shadow-[0_0_70px_rgba(252,211,77,0.72)]",
    orbPosition: "left-[14%] top-[24%]",
    glow: "bg-amber-200/45",
    mosque: "from-slate-100 via-stone-100 to-amber-100",
    accent: "bg-amber-300",
    window: "bg-amber-200 shadow-[0_0_18px_rgba(252,211,77,0.95)]",
    stars: false,
  },
  morning: {
    orb: "sun",
    orbClass: "bg-yellow-200 shadow-[0_0_80px_rgba(250,204,21,0.82)]",
    orbPosition: "left-[18%] top-[16%]",
    glow: "bg-yellow-100/45",
    mosque: "from-white via-sky-50 to-teal-50",
    accent: "bg-teal-300",
    window: "bg-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.8)]",
    stars: false,
  },
  midday: {
    orb: "sun",
    orbClass: "bg-white shadow-[0_0_90px_rgba(255,255,255,0.9)]",
    orbPosition: "left-[46%] top-[8%]",
    glow: "bg-white/55",
    mosque: "from-white via-cyan-50 to-stone-100",
    accent: "bg-cyan-300",
    window: "bg-cyan-100 shadow-[0_0_18px_rgba(103,232,249,0.7)]",
    stars: false,
  },
  afternoon: {
    orb: "sun",
    orbClass: "bg-orange-300 shadow-[0_0_90px_rgba(251,146,60,0.88)]",
    orbPosition: "right-[18%] top-[28%]",
    glow: "bg-orange-300/45",
    mosque: "from-orange-50 via-rose-50 to-stone-100",
    accent: "bg-orange-300",
    window: "bg-orange-200 shadow-[0_0_20px_rgba(251,146,60,0.9)]",
    stars: false,
  },
  aksham: {
    orb: "moon",
    orbClass: "bg-slate-100 shadow-[0_0_80px_rgba(226,232,240,0.78)]",
    orbPosition: "right-[18%] top-[16%]",
    glow: "bg-amber-300/55",
    mosque: "from-slate-100 via-indigo-100 to-slate-200",
    accent: "bg-amber-300",
    window: "bg-amber-200 shadow-[0_0_24px_rgba(252,211,77,1)]",
    stars: true,
  },
  night: {
    orb: "moon",
    orbClass: "bg-slate-100 shadow-[0_0_80px_rgba(226,232,240,0.85)]",
    orbPosition: "right-[24%] top-[12%]",
    glow: "bg-cyan-200/35",
    mosque: "from-slate-100 via-blue-100 to-slate-300",
    accent: "bg-cyan-200",
    window: "bg-cyan-100 shadow-[0_0_24px_rgba(125,211,252,0.95)]",
    stars: true,
  },
};

const starPositions = [
  "left-[11%] top-[22%]",
  "left-[21%] top-[12%]",
  "left-[31%] top-[28%]",
  "left-[63%] top-[18%]",
  "left-[75%] top-[30%]",
  "left-[86%] top-[18%]",
  "left-[48%] top-[16%]",
  "left-[56%] top-[34%]",
];

function Star({ className, index }) {
  return (
    <motion.span
      className={`absolute h-1.5 w-1.5 rounded-full bg-white ${className}`}
      animate={{ opacity: [0.25, 1, 0.35], scale: [0.8, 1.35, 0.85] }}
      transition={{
        duration: 2.2 + index * 0.18,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  );
}

function Window({ className }) {
  return (
    <div
      className={`h-12 w-8 rounded-t-full border border-white/50 ${className}`}
      aria-hidden="true"
    />
  );
}

function Minaret({ side, config }) {
  const align = side === "left" ? "left-6 sm:left-14" : "right-6 sm:right-14";

  return (
    <motion.div
      className={`absolute bottom-[4.5rem] ${align} flex flex-col items-center`}
      initial={{ y: 32, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.2 }}
    >
      <div className={`h-6 w-6 rotate-45 rounded-sm ${config.accent}`} />
      <div className={`-mt-1 h-4 w-14 rounded-full ${config.accent} shadow-glow`} />
      <div className={`h-48 w-12 bg-gradient-to-b ${config.mosque} shadow-2xl`} />
      <div className={`h-5 w-16 rounded-full ${config.accent}`} />
      <div className={`h-20 w-10 bg-gradient-to-b ${config.mosque}`} />
    </motion.div>
  );
}

export default function MosqueScene({ vibe }) {
  const config = sceneConfig[vibe] || sceneConfig.morning;
  const lightPulse = vibe === "aksham" || vibe === "night" ? 1 : 0.55;

  return (
    <section className="relative mx-auto flex h-[26rem] w-full max-w-4xl items-end justify-center overflow-hidden rounded-[2rem] sm:h-[31rem]">
      <motion.div
        key={`${vibe}-orb`}
        className={`absolute h-20 w-20 rounded-full ${config.orbPosition} ${config.orbClass}`}
        initial={{ opacity: 0, y: 24, scale: 0.85 }}
        animate={{ opacity: 1, y: [0, -10, 0], scale: 1 }}
        transition={{
          opacity: { duration: 0.55 },
          y: { duration: 7, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 0.55 },
        }}
      >
        {config.orb === "moon" ? (
          <span className="absolute -right-2 -top-1 h-20 w-20 rounded-full bg-slate-900/25" />
        ) : null}
      </motion.div>

      {config.stars
        ? starPositions.map((position, index) => (
            <Star key={position} className={position} index={index} />
          ))
        : null}

      <motion.div
        className={`absolute bottom-20 h-48 w-48 rounded-full blur-3xl ${config.glow}`}
        animate={{ opacity: [0.45, lightPulse, 0.5], scale: [0.95, 1.08, 0.96] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="absolute bottom-8 h-24 w-[96%] rounded-t-full bg-black/10 blur-2xl" />

      <Minaret side="left" config={config} />
      <Minaret side="right" config={config} />

      <motion.div
        className="relative z-10 flex w-[78%] max-w-[34rem] flex-col items-center"
        initial={{ opacity: 0, y: 48 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      >
        <div className={`h-44 w-64 rounded-t-full bg-gradient-to-b ${config.mosque} shadow-2xl sm:h-52 sm:w-80`} />
        <div className={`-mt-8 h-12 w-80 rounded-full ${config.accent} shadow-glow sm:w-96`} />
        <div
          className={`relative -mt-1 flex h-36 w-full items-end justify-center rounded-t-[4rem] bg-gradient-to-b ${config.mosque} px-9 pb-0 shadow-2xl sm:h-44`}
        >
          <div className="absolute left-8 top-10 flex gap-4 sm:left-14">
            <Window className={config.window} />
            <Window className={config.window} />
          </div>
          <div className="absolute right-8 top-10 flex gap-4 sm:right-14">
            <Window className={config.window} />
            <Window className={config.window} />
          </div>

          <motion.div
            className={`h-28 w-24 rounded-t-full border border-white/50 ${config.window} sm:h-32 sm:w-28`}
            animate={{ opacity: [0.78, 1, 0.78] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
        <div className="h-8 w-[110%] rounded-t-3xl bg-slate-900/20 blur-md" />
      </motion.div>

      {Array.from({ length: 14 }).map((_, index) => (
        <motion.span
          key={index}
          className="absolute bottom-16 h-1.5 w-1.5 rounded-full bg-white/70"
          style={{ left: `${12 + index * 6}%` }}
          animate={{
            y: [-6, -80 - (index % 4) * 18],
            opacity: [0, 0.8, 0],
            scale: [0.7, 1.1, 0.8],
          }}
          transition={{
            duration: 5 + (index % 5),
            repeat: Infinity,
            delay: index * 0.45,
            ease: "easeOut",
          }}
        />
      ))}
    </section>
  );
}
