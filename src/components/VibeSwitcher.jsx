import { CloudSun, Moon, Sparkles, Sun, Sunset, Wand2 } from "lucide-react";

const options = [
  { key: "auto", label: "Auto", icon: Wand2 },
  { key: "sabah", label: "Sabah", icon: Sparkles },
  { key: "midday", label: "Mesditë", icon: Sun },
  { key: "afternoon", label: "Pasdite", icon: CloudSun },
  { key: "aksham", label: "Aksham", icon: Sunset },
  { key: "night", label: "Natë", icon: Moon },
];

export default function VibeSwitcher({ mode, onChange, glassClass }) {
  return (
    <div className={`${glassClass} rounded-2xl p-2`}>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {options.map((option) => {
          const Icon = option.icon;
          const active = mode === option.key;

          return (
            <button
              key={option.key}
              type="button"
              onClick={() => onChange(option.key)}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                active ? "bg-white text-slate-950 shadow-lg" : "bg-white/12 hover:bg-white/22"
              }`}
              title={option.label}
              aria-pressed={active}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
