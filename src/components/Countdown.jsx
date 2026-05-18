import { Timer } from "lucide-react";

export default function Countdown({ countdownInfo }) {
  return (
    <div className="mt-6 rounded-2xl bg-white/16 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold opacity-75">
        <Timer className="h-4 w-4" aria-hidden="true" />
        <span>Namazi i radhës</span>
      </div>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <p className="text-2xl font-bold">
          {countdownInfo.nextPrayer?.label || "Nuk ka të dhëna"}
        </p>
        <p className="text-3xl font-black tabular-nums">
          {countdownInfo.countdown}
        </p>
      </div>
      <p className="mt-2 text-sm opacity-75">
        Koha e mbetur: {countdownInfo.countdown}
      </p>
    </div>
  );
}
