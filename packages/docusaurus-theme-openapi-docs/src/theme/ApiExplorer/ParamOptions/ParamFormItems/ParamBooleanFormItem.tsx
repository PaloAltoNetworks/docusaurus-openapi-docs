/* ============================================================================
 * Copyright (c) Palo Alto Networks
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 * ========================================================================== */

import React, { useEffect, useId } from "react";

import { translate } from "@docusaurus/Translate";
import { ErrorMessage } from "@hookform/error-message";
import FormSelect from "@theme/ApiExplorer/FormSelect";
import { Param, setParam } from "@theme/ApiExplorer/ParamOptions/slice";
import { useTypedDispatch } from "@theme/ApiItem/hooks";
import { Controller, useFormContext } from "react-hook-form";

export interface ParamProps {
  param: Param;
  label?: string;
  type?: string;
  required?: boolean;
}

export default function ParamBooleanFormItem({
  param,
  label,
  type,
  required,
}: ParamProps) {
  // Each parameter needs its own form field, or all of them show one value.
  const fieldName = useId();

  const dispatch = useTypedDispatch();

  const {
    control,
    formState: { errors },
    setValue,
  } = useFormContext();

  const showErrorMessage = errors?.[fieldName];

  useEffect(() => {
    if (param.value === undefined) return;
    const initial =
      typeof param.value === "boolean" ? String(param.value) : param.value;
    if (initial === "true" || initial === "false") {
      setValue(fieldName, initial);
      // Boolean defaults arrive in redux as actual booleans; normalize to the
      // string form the rest of the form uses.
      if (typeof param.value === "boolean") {
        dispatch(setParam({ ...param, value: initial }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Controller
        control={control}
        rules={{
          required: param.required
            ? translate({
                id: "theme.openapi.form.fieldRequired",
                message: "This field is required",
              })
            : false,
        }}
        name={fieldName}
        render={({ field: { onChange, value } }) => (
          <FormSelect
            label={label}
            type={type}
            required={required}
            value={value ?? "---"}
            options={["---", "true", "false"]}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
              const val = e.target.value;
              dispatch(
                setParam({
                  ...param,
                  value: val === "---" ? undefined : val,
                })
              );
              onChange(val);
            }}
          />
        )}
      />
      {showErrorMessage && (
        <ErrorMessage
          errors={errors}
          name={fieldName}
          render={({ message }) => (
            <div className="openapi-explorer__input-error">{message}</div>
          )}
        />
      )}
    </>
  );
}
