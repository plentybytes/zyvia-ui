interface ProgressBarProps {
  value: number;
  label?: string;
}

export function ProgressBar({ value, label = 'Upload progress' }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div>
      {label && (
        <p className="mb-1 text-xs font-medium text-gray-600">
          {label} — {pct}%
        </p>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2 w-full overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-200"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
