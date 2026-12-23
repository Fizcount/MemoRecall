// src/components/NotificationSettings.jsx
import { useState } from "react";

const DAYS_OPTIONS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const DEFAULT_SETTINGS = {
  enabled: true,
  reminderTime: "19:30",
  selectedDays: ["Sen", "Sel", "Rab", "Kam", "Jum"],
  targetMinutes: 25,
};

export default function NotificationSettings({ initialSettings, onSave }) {
  const merged = { ...DEFAULT_SETTINGS, ...(initialSettings || {}) };

  const [enabled, setEnabled] = useState(Boolean(merged.enabled));
  const [reminderTime, setReminderTime] = useState(
    merged.reminderTime || DEFAULT_SETTINGS.reminderTime
  );
  const [selectedDays, setSelectedDays] = useState(
    Array.isArray(merged.selectedDays)
      ? merged.selectedDays
      : DEFAULT_SETTINGS.selectedDays
  );
  const [targetMinutes, setTargetMinutes] = useState(
    Number.isFinite(Number(merged.targetMinutes))
      ? Number(merged.targetMinutes)
      : DEFAULT_SETTINGS.targetMinutes
  );
  const [savedMessage, setSavedMessage] = useState("");

  const toggleDay = (day) => {
    if (!enabled) return;
    setSavedMessage("");
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleToggleEnabled = () => {
    setSavedMessage("");
    setEnabled((prev) => !prev);
  };

  const handleSave = () => {
    const payload = {
      enabled,
      reminderTime,
      selectedDays,
      targetMinutes: Number(targetMinutes),
    };
    onSave?.(payload);
    setSavedMessage("Pengaturan pengingat tersimpan.");
  };

  return (
    <section
      aria-label="Pengaturan Notifikasi & Pengingat Belajar"
      className="w-full rounded-3xl bg-white/60 backdrop-blur-xl border border-white/60 shadow-lg overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-white/60 bg-white/40 flex items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md flex-shrink-0">
            <BellIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-800 leading-tight">
              Pengingat Belajar
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Jaga konsistensi jadwal Spaced Repetition harianmu
            </p>
          </div>
        </div>

        {/* Toggle Aktif / Nonaktif */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <span
            className={`hidden sm:inline text-xs font-bold ${
              enabled ? "text-indigo-700" : "text-gray-400"
            }`}
          >
            {enabled ? "Aktif" : "Nonaktif"}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label={
              enabled ? "Nonaktifkan pengingat belajar" : "Aktifkan pengingat belajar"
            }
            onClick={handleToggleEnabled}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-300 ${
              enabled ? "bg-indigo-600" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                enabled ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Form */}
      <div
        className={`p-5 sm:p-6 space-y-6 transition-opacity duration-200 ${
          enabled ? "opacity-100" : "opacity-55"
        }`}
      >
        {/* Jam Pengingat */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-white/70 border border-white/80 p-4">
          <div>
            <label
              htmlFor="reminder-time-input"
              className="block text-sm font-bold text-gray-800"
            >
              Jam Pengingat
            </label>
            <p className="text-xs text-gray-500 mt-0.5">
              Pilih waktu terbaikmu untuk sesi review harian
            </p>
          </div>
          <input
            id="reminder-time-input"
            type="time"
            value={reminderTime}
            disabled={!enabled}
            aria-label="Jam pengingat belajar"
            onChange={(e) => {
              setSavedMessage("");
              setReminderTime(e.target.value);
            }}
            className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-sm font-bold text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
          />
        </div>

        {/* Pilihan Hari Belajar */}
        <div className="space-y-3 rounded-2xl bg-white/70 border border-white/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-gray-800">
              Hari Belajar
            </span>
            <span className="text-xs font-semibold text-indigo-600">
              {selectedDays.length} hari dipilih
            </span>
          </div>

          <div
            role="group"
            aria-label="Pilih hari belajar"
            className="grid grid-cols-4 sm:grid-cols-7 gap-2"
          >
            {DAYS_OPTIONS.map((day) => {
              const isSelected = selectedDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  disabled={!enabled}
                  aria-pressed={isSelected}
                  aria-label={`Hari ${day}`}
                  onClick={() => toggleDay(day)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all active:scale-95 disabled:cursor-not-allowed ${
                    isSelected
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-700"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Target Durasi Harian */}
        <div className="space-y-3 rounded-2xl bg-white/70 border border-white/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="target-minutes-slider"
              className="text-sm font-bold text-gray-800"
            >
              Target Durasi Harian
            </label>
            <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full">
              {targetMinutes} menit
            </span>
          </div>

          <input
            id="target-minutes-slider"
            type="range"
            min={10}
            max={60}
            step={5}
            value={targetMinutes}
            disabled={!enabled}
            aria-label="Target durasi belajar harian dalam menit"
            onChange={(e) => {
              setSavedMessage("");
              setTargetMinutes(Number(e.target.value));
            }}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-indigo-100 accent-indigo-600 disabled:cursor-not-allowed"
          />

          <div className="flex items-center justify-between text-[11px] text-gray-400 font-medium">
            <span>10 mnt</span>
            <span>35 mnt</span>
            <span>60 mnt</span>
          </div>

          <p className="text-xs text-gray-600 bg-indigo-50/70 border border-indigo-100/80 rounded-xl px-3 py-2">
            Rekomendasi MemoRecall:{" "}
            <span className="font-bold text-indigo-700">
              20–30 menit per hari
            </span>{" "}
            agar ingatan bertahan lebih lama tanpa kelelahan belajar.
          </p>
        </div>
      </div>

      {/* Footer Simpan */}
      <div className="px-5 py-4 sm:px-6 border-t border-white/60 bg-white/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div aria-live="polite" className="min-h-[20px]">
          {savedMessage && (
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-700">
              <CheckCircleIcon className="w-4 h-4 flex-shrink-0" />
              <span>{savedMessage}</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleSave}
          aria-label="Simpan pengaturan pengingat belajar"
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md transition active:scale-95"
        >
          Simpan Pengaturan
        </button>
      </div>
    </section>
  );
}

/* ================= ICONS (SVG) ================= */
const BellIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
    />
  </svg>
);

const CheckCircleIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
