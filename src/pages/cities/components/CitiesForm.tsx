import { Controller, useFormContext } from "react-hook-form";
import * as yup from "yup";
import ErrorMessage from "../../../components/hook-form/error-message";
import { IOption } from "../../../types";
import { SingleSelect } from "../../../components/single-select";
import Label from "../../../components/label";

interface CitiesFormProps {
  divisions: IOption<number>[];
}

const inputClass = "field";

export const citiesSchema = yup.object({
  name: yup
    .string()
    .required("Name is required")
    .trim()
    .min(2, "Name must be at least 2 characters"),
  divisionId: yup.number().required("Division is required"),
});

const CitiesForm = ({ divisions }: CitiesFormProps) => {
  const { control } = useFormContext();

  return (
    <div className="space-y-4">
      {/* Name */}
      <Controller
        control={control}
        name="name"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <div>
            <Label>Name</Label>
            <input
              value={value}
              onChange={onChange}
              className={`${inputClass} ${error ? "field-error" : ""}`}
            />
            <ErrorMessage message={error?.message} />
          </div>
        )}
      />

      {/* Division */}
      <Controller
        control={control}
        name="divisionId"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <div>
            <Label>Division</Label>
            <SingleSelect
              options={divisions}
              onChange={onChange}
              value={value}
              error={error}
            />
            <ErrorMessage message={error?.message} />
          </div>
        )}
      />
    </div>
  );
};

export default CitiesForm;
