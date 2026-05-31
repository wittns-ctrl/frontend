import { useEffect, useState } from "react";
import { Building2, Search } from "lucide-react";
import { SCHOOLS, getSchoolById } from "../../data/schools";
import { apiGetSchools } from "../../lib/api/catalog";

export type SchoolOption = { id: string; name: string; district: string };

type Props = {
  value: string | null;
  onChange: (schoolId: string | null) => void;
  optional?: boolean;
  searchable?: boolean;
  label?: string;
};

export function SchoolSelector({
  value,
  onChange,
  optional = true,
  searchable = true,
  label = "School",
}: Props) {
  const [schools, setSchools] = useState<SchoolOption[]>(SCHOOLS);
  const [query, setQuery] = useState("");
  const school = getSchoolById(value) ?? schools.find((s) => s.id === value);

  useEffect(() => {
    apiGetSchools()
      .then(setSchools)
      .catch(() => setSchools(SCHOOLS));
  }, []);

  const filtered = schools.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.district.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div>
      <label className="block text-sm font-medium mb-1.5 flex items-center gap-2">
        <Building2 className="h-4 w-4 text-violet-500" />
        {label}{" "}
        {optional ? (
          <span className="text-zinc-400 font-normal">(optional)</span>
        ) : (
          <span className="text-red-500 font-normal">*</span>
        )}
      </label>
      {searchable && (
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="search"
            placeholder="Search schools by name or district…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="auth-input w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-sm"
          />
        </div>
      )}
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="auth-input themed-select w-full px-4 py-2.5 rounded-xl bg-zinc-100/80 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
        size={searchable && query ? Math.min(Math.max(filtered.length, 1), 6) : undefined}
      >
        <option value="">Browse and select a school…</option>
        {filtered.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} — {s.district}
          </option>
        ))}
      </select>
      {filtered.length === 0 && query && (
        <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">No schools match your search.</p>
      )}
      {school && (
        <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2">
          Selected: <strong>{school.name}</strong> ({school.district}). You can be matched with teachers from this
          school when mentoring is enabled.
        </p>
      )}
      {!optional && !value && (
        <p className="text-xs text-zinc-500 mt-2">Browse the full list and pick your school.</p>
      )}
    </div>
  );
}
