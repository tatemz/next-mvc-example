import { Effect } from "effect";
import { makeHomeViewModel } from "../components/HomeView";
import { UniverseServices } from "../services/UniverseServices";

export const loadHome = Effect.gen(function* () {
  const { i18n, universe } = yield* UniverseServices;
  return makeHomeViewModel(i18n, universe);
});
