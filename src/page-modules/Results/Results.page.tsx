import { Effect, Match } from "effect";
import {
  NotFoundView,
  type NotFoundViewModel,
} from "../../components/NotFoundView";
import type { ResultsViewModel } from "../../components/ResultsView";
import { ConnectedResultsView } from "../../components/ResultsView.connected";
import { loadResults } from "../../controllers/Results.controller";
import { makeNextPage } from "../../platform/NextPage";
import {
  UniverseServices,
  withUniverseServices,
} from "../withUniverseServices";

const resultsView = Match.typeTags<
  ResultsViewModel | NotFoundViewModel
>()({
  NotFoundViewModel: (notFound) => <NotFoundView model={notFound} />,
  Ready: (ready) => <ConnectedResultsView model={ready} />,
  Missing: (missing) => <ConnectedResultsView model={missing} />,
});

export const ResultsPage = makeNextPage(
  withUniverseServices(
    Effect.gen(function* () {
      const services = yield* UniverseServices;
      return yield* loadResults(services);
    }),
  ).pipe(Effect.map(resultsView)),
);
