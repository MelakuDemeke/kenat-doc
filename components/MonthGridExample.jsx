"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { MonthGrid, HolidayTags, monthNames } from "kenat";
import { Switch } from "@headlessui/react";
import { clsx } from "clsx";
import Confetti from "react-confetti";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

// Islamic observances and Sunnah fast days (Muslim mode) are shown as small
// labels; only holidays and Jummah get the highlighted cell.
const MINOR_TAGS = [HolidayTags.OBSERVANCE, HolidayTags.SUNNAH_FAST];
const isMinorEntry = (h) => h.tags?.some((t) => MINOR_TAGS.includes(t));
// Tags offered in the holiday filter (observance and fasting tags are not holiday tags).
const FILTER_TAGS = Object.values(HolidayTags).filter(
  (t) => ![HolidayTags.OBSERVANCE, HolidayTags.SUNNAH_FAST, HolidayTags.OPTIONAL].includes(t)
);

function HolidayModal({ holidays, onClose }) {
  if (!holidays || holidays.length === 0) return null;
  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="k-card shadow-[0_24px_60px_-20px_rgba(0,0,0,0.5)] p-8 max-w-md w-full relative"
        onClick={(e) => e.stopPropagation()}
      >
        {holidays.map((holiday, index) => (
          <div key={index}>
            <h3 className="text-2xl font-bold mb-3 text-zinc-900 dark:text-white">
              {holiday.name}
            </h3>
            <p className="text-zinc-600 dark:text-zinc-300">
              {holiday.description}
            </p>
            {index < holidays.length - 1 && (
              <hr className="my-6 border-zinc-200 dark:border-zinc-700" />
            )}
          </div>
        ))}
        <button
          onClick={onClose}
          className="w-full mt-6 px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default function MonthGridExample() {
  const [gridData, setGridData] = useState(null);
  const [selectedHolidays, setSelectedHolidays] = useState(null);
  const [activeMode, setActiveMode] = useState("public");
  const [holidayFilter, setHolidayFilter] = useState([HolidayTags.PUBLIC]);
  const [showAllSaints, setShowAllSaints] = useState(false);

  const [date, setDate] = useState(() => {
    const todayInEC = new MonthGrid().generate();
    return { year: parseInt(todayInEC.year), month: todayInEC.month };
  });

  useEffect(() => {
    const instance = new MonthGrid({
      year: date.year,
      month: date.month,
      weekdayLang: "amharic",
      weekStart: 1,
      mode: activeMode,
      showAllSaints,
      holidayFilter,
    });
    setGridData(instance.generate());
  }, [date, activeMode, showAllSaints, holidayFilter]);

  const handleModeChange = (e) => {
    const newMode = e.target.value;
    setActiveMode(newMode);
    setShowAllSaints(false);
    setHolidayFilter(newMode === "none" ? null : [newMode]);
  };

  const handleFilterChange = (tag) => {
    let newFilter;
    if (tag === "all") {
      newFilter = null;
    } else {
      const current = holidayFilter || [];
      newFilter = current.includes(tag)
        ? current.filter((t) => t !== tag)
        : [...current, tag];
      if (newFilter.length === 0) newFilter = null;
    }
    setActiveMode("none");
    setHolidayFilter(newFilter);
  };

  const goNextMonth = () => {
    setDate((d) =>
      d.month === 13
        ? { year: d.year + 1, month: 1 }
        : { ...d, month: d.month + 1 }
    );
  };
  const goPrevMonth = () => {
    setDate((d) =>
      d.month === 1
        ? { year: d.year - 1, month: 13 }
        : { ...d, month: d.month - 1 }
    );
  };

  const yearOptions = useMemo(
    () => Array.from({ length: 201 }, (_, i) => 1900 + i),
    []
  );
  const amharicMonths = useMemo(
    () => monthNames.amharic.map((name, i) => ({ value: i + 1, label: name })),
    []
  );

  if (!gridData) return <div className="text-center p-4">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 k-card">
      <div className="flex items-center justify-between mb-6 text-zinc-900 dark:text-white">
        <button
          onClick={goPrevMonth}
          className="p-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <FiChevronLeft className="text-2xl" />
        </button>
        <div className="flex items-center gap-2">
          <select
            value={gridData.month}
            onChange={(e) =>
              setDate((d) => ({ ...d, month: Number(e.target.value) }))
            }
            className="px-3 py-1.5 rounded-lg bg-white/60 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-base text-zinc-900 dark:text-white"
          >
            {amharicMonths.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            value={gridData.year}
            onChange={(e) =>
              setDate((d) => ({ ...d, year: Number(e.target.value) }))
            }
            className="px-3 py-1.5 rounded-lg bg-white/60 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-base text-zinc-900 dark:text-white"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <button
          onClick={goNextMonth}
          className="p-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <FiChevronRight className="text-2xl" />
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-sm text-zinc-900 dark:text-white">Mode:</span>
          <select
            value={activeMode}
            onChange={handleModeChange}
            className="px-3 py-1.5 rounded-lg bg-white/60 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white"
          >
            <option value="none">Custom Filter</option>
            <option value="christian">Christian</option>
            <option value="muslim">Muslim</option>
            <option value="public">Public</option>
          </select>
        </div>
        {activeMode === "christian" && (
          <Toggle
            label="Show All Saints"
            enabled={showAllSaints}
            onChange={setShowAllSaints}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mb-8 p-3 rounded-xl bg-white/10 dark:bg-zinc-800/30">
        <span className="text-sm font-medium text-zinc-900 dark:text-white">
          Filter Holidays:
        </span>
        <FilterCheckbox
          label="All"
          value="all"
          checked={!holidayFilter || holidayFilter.length === 0}
          onChange={() => handleFilterChange("all")}
        />
        {FILTER_TAGS.map((tag) => (
          <FilterCheckbox
            key={tag}
            label={tag}
            value={tag}
            checked={holidayFilter?.includes(tag) ?? false}
            onChange={() => handleFilterChange(tag)}
          />
        ))}
      </div>

      {gridData.hijriMonths?.length > 0 && (
        <p className="text-center text-sm text-zinc-700 dark:text-white/80 mb-3">
          Hijri:{" "}
          {gridData.hijriMonths.map((m) => `${m.monthName} ${m.year}`).join(" – ")} AH
        </p>
      )}

      {/* Calendar Grid & Headers */}
      <div className="grid grid-cols-7 text-center text-sm font-medium text-zinc-700 dark:text-white/80 mb-2">
        {gridData.headers.map((h, i) => (
          <div key={i} className="py-1">
            {h}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm relative">
        {gridData.days.map((day, i) => {
          if (!day) return <div key={i} className="p-2" />;
          const isToday = day.isToday;
          const minorEntries = day.holidays.filter(isMinorEntry);
          const isHoliday = day.holidays.length > minorEntries.length;
          const hasEntries = day.holidays.length > 0;
          return (
            <div
              key={i}
              onClick={() => hasEntries && setSelectedHolidays(day.holidays)}
              className={clsx(
                "relative rounded-lg p-2 border transition overflow-hidden",
                isToday
                  ? "!bg-sky-500 !text-white ring-2 ring-sky-300 dark:ring-sky-400 z-10"
                  : isHoliday
                  ? "bg-indigo-200 text-indigo-900 border-indigo-300 dark:!bg-indigo-900 dark:text-white dark:border-indigo-500 shadow-md cursor-pointer"
                  : clsx(
                      "bg-white/10 dark:bg-zinc-800/30 hover:bg-white/20 dark:hover:bg-zinc-700/50",
                      hasEntries && "cursor-pointer"
                    )
              )}
            >
              {isHoliday && (
                <Confetti
                  numberOfPieces={30}
                  recycle={true}
                  gravity={0.1}
                  wind={0}
                  width={80}
                  height={60}
                  scalar={0.2}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    pointerEvents: "none",
                  }}
                />
              )}
              <div className="relative z-10">{day.ethiopian.day}</div>
              <div
                className={clsx(
                  "text-xs relative z-10",
                  isHoliday
                    ? "text-indigo-800 dark:text-white/70"
                    : "text-zinc-600 dark:text-white/70"
                )}
              >
                {day.gregorian.month}/{day.gregorian.day}
              </div>
              {day.hijri && (
                <div className="text-[10px] relative z-10 text-emerald-700 dark:text-emerald-300" title={`${day.hijri.day} ${day.hijri.monthName} ${day.hijri.year} AH`}>
                  {day.hijri.day} {day.hijri.monthName}
                </div>
              )}
              {isHoliday && (
                <div className="text-[10px] mt-1 text-indigo-900 dark:text-indigo-200 italic relative z-10">
                  {day.holidays.filter((h) => !isMinorEntry(h)).map((h) => h.name).join(", ")}
                </div>
              )}
              {minorEntries.length > 0 && (
                <div className="text-[10px] mt-1 text-zinc-600 dark:text-white/60 relative z-10">
                  {minorEntries.map((h) => h.name).join(", ")}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selectedHolidays && (
        <HolidayModal
          holidays={selectedHolidays}
          onClose={() => setSelectedHolidays(null)}
        />
      )}
    </div>
  );
}

function Toggle({ label, enabled, onChange }) {
  return (
    <div className="flex items-center space-x-3">
      <span className="text-sm text-zinc-900 dark:text-white">{label}</span>
      <Switch
        checked={enabled}
        onChange={onChange}
        className={clsx(
          "relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300",
          enabled ? "bg-indigo-500" : "bg-zinc-300 dark:bg-zinc-500"
        )}
      >
        <span
          className={clsx(
            "inline-block h-4 w-4 transform rounded-full bg-white shadow transition",
            enabled ? "translate-x-6" : "translate-x-1"
          )}
        />
      </Switch>
    </div>
  );
}

function FilterCheckbox({ label, value, checked, onChange }) {
  return (
    <label className="flex items-center space-x-2 cursor-pointer text-sm text-zinc-900 dark:text-white">
      <input
        type="checkbox"
        value={value}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
      />
      <span>{label}</span>
    </label>
  );
}
