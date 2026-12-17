import { Context } from "effect";
import type { Universe as UniverseValue } from "../domain/FilmUniverse.model";

export class Universe extends Context.Service<Universe, UniverseValue>()(
  "next-mvc-example/Universe",
) {}
