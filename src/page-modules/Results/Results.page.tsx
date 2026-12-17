import { Effect, Match } from "effect";
import type { ResultsViewModel } from "../../components/ResultsView";
import { ConnectedResultsView } from "../../components/ResultsView.connected";
import { loadResults } from "../../controllers/Results.controller";
import { makeNextPage } from "../../platform/NextPage";
import {
  notFound,
  UniverseServicesLayer,
} from "../UniverseServices.layer";

const resultsView = Match.typeTags<ResultsViewModel>()({
  Ready: (ready) => <ConnectedResultsView model={ready} />,
  Missing: (missing) => <ConnectedResultsView model={missing} />,
});

export const ResultsPage = loadResults.pipe(
  Effect.map(resultsView),
  Effect.provide(UniverseServicesLayer),
  Effect.catchTag("UniverseNotFound", notFound),
  makeNextPage,
);
