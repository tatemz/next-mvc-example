import { Effect } from "effect";
import { makeHomeViewModel } from "../components/HomeView";
import { I18n } from "../services/I18n";
import { Universe } from "../services/Universe";

export const loadHome = Effect.gen(function* () {
  const i18n = yield* I18n;
  const universe = yield* Universe;
  return makeHomeViewModel({ i18n, universe });
});
