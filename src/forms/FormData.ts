import { Option, Predicate, Record } from "effect";

export type FormDataRecord = Readonly<Record<string, string>>;

export const toRecord = (formData: globalThis.FormData): FormDataRecord =>
  Record.fromEntries(
    Array.from(formData, ([key, value]) => [
      key,
      Predicate.isString(value) ? value : value.name,
    ] as const),
  );

export const getStringOrEmpty = (key: string) =>
  (record: FormDataRecord) =>
    Option.getOrElse(Record.get(record, key), () => "");

