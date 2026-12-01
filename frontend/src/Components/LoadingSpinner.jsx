const LoadingSpinner = ({ label = "Loading", fullScreen = false, size = "md" }) => {
  const spinnerSize = size === "sm" ? "h-4 w-4 border-2" : "h-10 w-10 border-[3px]";

  if (!fullScreen) {
    return (
      <span
        aria-label={label}
        role="status"
        className={`inline-block shrink-0 rounded-full border-current border-t-transparent motion-safe:animate-spin ${spinnerSize}`}
      />
    );
  }

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-sky-50 via-white to-blue-100 px-6">
      <div className="flex flex-col items-center rounded-3xl border border-white/80 bg-white/80 px-10 py-9 text-center shadow-xl shadow-blue-900/5 backdrop-blur">
        <div className="relative mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-blue-600 text-2xl font-bold text-white shadow-lg shadow-blue-600/25">
          H
          <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-[3px] border-white bg-emerald-400" />
        </div>
        <span
          aria-label={label}
          role="status"
          className="mb-4 inline-block h-10 w-10 rounded-full border-[3px] border-blue-100 border-t-blue-600 motion-safe:animate-spin"
        />
        <p className="font-semibold text-slate-800">{label}</p>
        <p className="mt-1 text-sm text-slate-500">Please wait a moment.</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;