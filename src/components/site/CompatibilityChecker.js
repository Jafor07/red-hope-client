"use client";

import { useState } from "react";
import { FiArrowRight, FiInfo } from "react-icons/fi";
import BloodBadge from "./BloodBadge";
import { BLOOD_GROUPS } from "@/lib/constants";
import {
  donorsForRecipient,
  recipientsForDonor,
} from "@/lib/bloodCompatibility";

function GroupTile({ group, highlight }) {
  return (
    <li className="flex min-w-[72px] flex-col items-center gap-1.5 rounded-box border border-base-300 bg-base-200/50 px-3 py-3">
      <BloodBadge group={group} size="md" tone={highlight ? "primary" : "navy"} />
      <span className="text-sm font-semibold text-secondary">{group}</span>
    </li>
  );
}

/**
 * Featured home page tool: red-cell compatibility checker.
 * Pick a blood group -> see who can donate to you and who you can donate to.
 * Uses the standard ABO/Rh red-cell table from src/lib/bloodCompatibility.js.
 */
export default function CompatibilityChecker() {
  const [group, setGroup] = useState("O-");

  const donors = donorsForRecipient(group);
  const recipients = recipientsForDonor(group);

  const summary = `For ${group}: ${donors.length} of 8 blood groups can donate red cells to you, and your red cells can be given to ${recipients.length} of 8 blood groups.`;

  return (
    <div className="overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm">
      <div className="border-b border-base-300 p-5 sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-base-content/50">
          Step 1
        </p>
        <h3 className="mt-1.5 font-display text-lg font-bold text-secondary">
          Choose your blood group
        </h3>

        <div
          role="group"
          aria-label="Choose your blood group"
          className="mt-4 flex flex-wrap gap-2.5"
        >
          {BLOOD_GROUPS.map((item) => {
            const selected = item === group;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={selected}
                onClick={() => setGroup(item)}
                className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  selected
                    ? "border-primary bg-primary text-white shadow-sm"
                    : "border-base-300 bg-base-100 text-secondary hover:border-primary/40 hover:bg-base-200"
                }`}
              >
                <BloodBadge
                  group={item}
                  size="sm"
                  tone={selected ? "light" : "navy"}
                />
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {summary}
      </p>

      <div className="grid gap-px bg-base-300 md:grid-cols-2">
        <div className="bg-base-100 p-5 sm:p-7">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
            If you need blood
            <FiArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </p>
          <h3 className="mt-2 font-display text-xl font-bold text-secondary">
            Who can donate to you
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-base-content/65">
            A patient with{" "}
            <span className="font-semibold text-secondary">{group}</span> can
            receive red cells from these donor groups:
          </p>

          <ul className="mt-5 flex flex-wrap gap-2.5">
            {donors.map((item) => (
              <GroupTile key={item} group={item} highlight={item === group} />
            ))}
          </ul>
          <p className="mt-4 text-xs font-medium text-base-content/50">
            {donors.length} of 8 blood groups
          </p>
        </div>

        <div className="bg-base-100 p-5 sm:p-7">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            If you want to donate
            <FiArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </p>
          <h3 className="mt-2 font-display text-xl font-bold text-secondary">
            Who you can give to
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-base-content/65">
            Your{" "}
            <span className="font-semibold text-secondary">{group}</span> red
            cells can be given to patients with these blood groups:
          </p>

          <ul className="mt-5 flex flex-wrap gap-2.5">
            {recipients.map((item) => (
              <GroupTile key={item} group={item} highlight={item === group} />
            ))}
          </ul>
          <p className="mt-4 text-xs font-medium text-base-content/50">
            {recipients.length} of 8 blood groups
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-base-300 bg-base-200/60 px-5 py-4 text-sm leading-6 text-base-content/70 sm:flex-row sm:items-start sm:gap-3 sm:px-7">
        <FiInfo
          className="mt-1 h-4 w-4 shrink-0 text-accent"
          aria-hidden="true"
        />
        <p>
          <span className="font-semibold text-secondary">
            The hospital always cross-matches first.
          </span>{" "}
          This chart covers red blood cells only; plasma and platelets follow
          different rules.
        </p>
      </div>
    </div>
  );
}
