import { Context } from "effect";
import type { I18n as I18nValue } from "../i18n/I18n.service";

export class I18n extends Context.Service<I18n, I18nValue>()(
  "next-mvc-example/I18n",
) {}
