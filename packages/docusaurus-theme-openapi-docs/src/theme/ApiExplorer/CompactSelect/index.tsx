/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useId } from "react";

import clsx from "clsx";

export interface CompactSelectOption {
  value: string;
  label: string;
}

export interface Props {
  label: string;
  value: string;
  options: CompactSelectOption[];
  onChange: (value: string) => void;
  className?: string;
  selectClassName?: string;
}

/** A borderless native select with a visually hidden label. */
export default function CompactSelect({
  label,
  value,
  options,
  onChange,
  className,
  selectClassName,
}: Props): React.JSX.Element {
  const id = useId();
  return (
    <span className={clsx("openapi-compact-select", className)}>
      <label htmlFor={id} className="openapi-compact-select__label">
        {label}
      </label>
      <select
        id={id}
        className={clsx("openapi-compact-select__control", selectClassName)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}
