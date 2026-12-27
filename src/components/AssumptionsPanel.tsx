import React, { useEffect, useState } from "react";
import { RotateCcw, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";
import {
  ASSUMPTION_FIELDS,
  type Assumptions,
  type ScalarAssumptionKey,
  cloneDefaultAssumptions,
  isAssumptionEdited,
  loadSavedAssumptions,
  parseTariffSlabs,
  saveAssumptions,
  validateScalarAssumption
} from "../utils/solarAssumptions";

export function useDebouncedAssumptions(debounceMs = 250) {
  const [assumptions, setAssumptions] = useState<Assumptions>(() => loadSavedAssumptions());
  const [debouncedAssumptions, setDebouncedAssumptions] = useState<Assumptions>(() =>
    loadSavedAssumptions()
  );

  useEffect(() => {
    saveAssumptions(assumptions);
    const timer = window.setTimeout(() => {
      setDebouncedAssumptions({
        ...assumptions,
        tariffSlabs: [...assumptions.tariffSlabs]
      });
    }, debounceMs);

    return () => window.clearTimeout(timer);
  }, [assumptions, debounceMs]);

  const resetAll = () => {
    const fresh = cloneDefaultAssumptions();
    setAssumptions(fresh);
    setDebouncedAssumptions(fresh);
    saveAssumptions(fresh);
  };

  return {
    assumptions,
    setAssumptions,
    debouncedAssumptions,
    resetAll
  };
}

interface AssumptionsPanelProps {
  assumptions: Assumptions;
  onChangeAssumptions: React.Dispatch<React.SetStateAction<Assumptions>>;
  onResetAll: () => void;
}

export const AssumptionsPanel: React.FC<AssumptionsPanelProps> = ({
  assumptions,
  onChangeAssumptions,
  onResetAll
}) => {
  const [open, setOpen] = useState(false);
  const [drafts, setDrafts] = useState<Record<ScalarAssumptionKey, string>>(() => ({
    costPerWatt: String(assumptions.costPerWatt),
    annualUsageKwh: String(assumptions.annualUsageKwh),
    exportCredit: String(assumptions.exportCredit),
    discountRate: String(assumptions.discountRate),
    tariffInflation: String(assumptions.tariffInflation),
    maintenancePerKw: String(assumptions.maintenancePerKw),
    maintenanceEscalation: String(assumptions.maintenanceEscalation),
    systemEfficiency: String(assumptions.systemEfficiency),
    degradationYear1: String(assumptions.degradationYear1),
    degradationAnnual: String(assumptions.degradationAnnual),
    emissionFactor: String(assumptions.emissionFactor)
  }));
  const [slabsDraft, setSlabsDraft] = useState<string>(assumptions.tariffSlabs.join(" / "));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setDrafts({
      costPerWatt: String(assumptions.costPerWatt),
      annualUsageKwh: String(assumptions.annualUsageKwh),
      exportCredit: String(assumptions.exportCredit),
      discountRate: String(assumptions.discountRate),
      tariffInflation: String(assumptions.tariffInflation),
      maintenancePerKw: String(assumptions.maintenancePerKw),
      maintenanceEscalation: String(assumptions.maintenanceEscalation),
      systemEfficiency: String(assumptions.systemEfficiency),
      degradationYear1: String(assumptions.degradationYear1),
      degradationAnnual: String(assumptions.degradationAnnual),
      emissionFactor: String(assumptions.emissionFactor)
    });
    setSlabsDraft(assumptions.tariffSlabs.join(" / "));
  }, [assumptions]);

  const handleScalarInput = (key: ScalarAssumptionKey, rawValue: string) => {
    setDrafts((prev) => ({ ...prev, [key]: rawValue }));
    const check = validateScalarAssumption(key, rawValue);
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, [key]: check.error }));
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });

    onChangeAssumptions((prev) => ({
      ...prev,
      [key]: check.value
    }));
  };

  const handleSlabsInput = (rawValue: string) => {
    setSlabsDraft(rawValue);
    const parsed = parseTariffSlabs(rawValue);
    if (!parsed.valid) {
      setErrors((prev) => ({ ...prev, tariffSlabs: parsed.error }));
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next.tariffSlabs;
      return next;
    });

    onChangeAssumptions((prev) => ({
      ...prev,
      tariffSlabs: parsed.slabs
    }));
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="min-h-11 flex items-center gap-2 text-left text-sm font-semibold text-white cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-amber-400" />
          <span>Assumptions</span>
          {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        <button
          type="button"
          onClick={() => {
            setErrors({});
            onResetAll();
          }}
          className="min-h-11 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-xs font-mono text-amber-300 hover:border-amber-400 flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset all</span>
        </button>
      </div>

      {open && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ASSUMPTION_FIELDS.map((field) => {
              const edited = isAssumptionEdited(field.key, assumptions);
              const fieldError = errors[field.key];
              return (
                <div key={field.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor={`assumption-${field.key}`} className="text-slate-300">
                      {field.label}{" "}
                      <span className="font-mono text-[11px] text-slate-400">({field.unit})</span>
                    </label>
                    {edited && (
                      <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                        Edited
                      </span>
                    )}
                  </div>
                  <input
                    id={`assumption-${field.key}`}
                    type="text"
                    inputMode="decimal"
                    value={drafts[field.key]}
                    onChange={(e) => handleScalarInput(field.key, e.target.value)}
                    className="w-full min-h-11 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:border-amber-400 outline-none"
                  />
                  {fieldError && (
                    <p className="text-[11px] text-rose-400" role="alert">
                      {fieldError}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="assumption-tariffSlabs" className="text-slate-300">
                Tariff Slabs <span className="font-mono text-[11px] text-slate-400">(₹/unit)</span>
              </label>
              {isAssumptionEdited("tariffSlabs", assumptions) && (
                <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  Edited
                </span>
              )}
            </div>
            <input
              id="assumption-tariffSlabs"
              type="text"
              value={slabsDraft}
              onChange={(e) => handleSlabsInput(e.target.value)}
              className="w-full min-h-11 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:border-amber-400 outline-none"
            />
            {errors.tariffSlabs && (
              <p className="text-[11px] text-rose-400" role="alert">
                {errors.tariffSlabs}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};