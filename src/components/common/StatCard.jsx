import Card from "./Card";

const STAT_CARD_TONES = {
    // Dashboard TopCard style
    blue: {
        text: "text-blue-600",
        iconBg: "bg-blue-50",
        cardBg: "bg-white",
    },
    green: {
        text: "text-green-600",
        iconBg: "bg-green-50",
        cardBg: "bg-gradient-to-r from-green-50/40 to-white",
    },
    amber: {
        text: "text-amber-600",
        iconBg: "bg-amber-100",
        cardBg: "bg-gradient-to-r from-amber-100 via-amber-50 to-white",
    },
    emerald: {
        text: "text-emerald-600",
        iconBg: "bg-emerald-100",
        cardBg: "bg-gradient-to-r from-emerald-100 via-emerald-50 to-white",
    },
    cyan: {
        text: "text-cyan-600",
        iconBg: "bg-cyan-100",
        cardBg: "bg-gradient-to-r from-cyan-100 via-cyan-50 to-white",
    },
    violet: {
        text: "text-violet-600",
        iconBg: "bg-violet-100",
        cardBg: "bg-white",
    },
    sky: {
        text: "text-sky-600",
        iconBg: "bg-sky-50",
        cardBg: "bg-white",
    },
};

const TONE_ACCENT = {
    blue: "brand",
    green: "emerald",
    amber: "amber",
    emerald: "emerald",
    cyan: "cyan",
    violet: "violet",
    sky: "sky",
};

export default function StatCard({
    icon: Icon,
    label,
    title,
    value,
    detail,
    sub,
    tone = "blue",
    variant = "stat",
    className = "",
}) {
    const styles = STAT_CARD_TONES[tone] || STAT_CARD_TONES.blue;
    // For stat variant, use title as primary, for top variant use label
    const displayLabel = variant === "stat" ? (title || label) : (label || title);
    const displayValue = value;
    const displayDetail = detail || sub;

    const isStat = variant === "stat";

    const cardClassName = isStat
        ? `min-h-[140px] border border-slate-200/80 ${styles.cardBg} shadow-sm shadow-slate-200/60 ${className}`
        : `border border-slate-100 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${className}`;

    return (
        <Card accent={TONE_ACCENT[tone] || "brand"} className={cardClassName}>
            {isStat ? (
                // Stat variant: Icon on right
                <div className="flex h-full items-center justify-between gap-4">
                    <div className="min-w-0">
                        <p className="whitespace-nowrap text-sm font-medium text-slate-600">
                            {displayLabel}
                        </p>
                        <p
                            className={`mt-2 whitespace-nowrap font-mono text-2xl font-bold ${styles.text}`}
                        >
                            {displayValue}
                        </p>
                        {displayDetail && (
                            <p className="mt-1 whitespace-nowrap text-[11px] text-slate-400">
                                {displayDetail}
                            </p>
                        )}
                    </div>
                    <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} ${styles.text}`}
                    >
                        <Icon size={22} />
                    </div>
                </div>
            ) : (
                // Top variant: Icon on left
                <div className="flex items-center gap-4">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}>
                        <Icon size={20} className={styles.text} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-400">{displayLabel}</p>
                        <p className="text-xl font-extrabold text-slate-800 leading-tight">
                            {displayValue}
                        </p>
                        {displayDetail && (
                            <p className="text-[11px] text-slate-400 mt-0.5">{displayDetail}</p>
                        )}
                    </div>
                </div>
            )}
        </Card>
    );
}
