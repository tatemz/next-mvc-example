import { Effect, Match } from "effect";
import {
  NotFoundView,
  type NotFoundViewModel,
} from "../../components/NotFoundView";
import type { ResultsViewModel } from "../../components/ResultsView";
import { ConnectedResultsView } from "../../components/ResultsView.connected";
import { loadResults } from "../../controllers/Results.controller";
import { makeNextPage } from "../../platform/NextPage";
import { withUniverseServices } from "../withUniverseServices";

const resultsView = (model: ResultsViewModel | NotFoundViewModel) =>
  Match.valueTags(model, {
    NotFoundViewModel: (notFound) => <NotFoundView model={notFound} />,
    Ready: (ready) => <ConnectedResultsView model={ready} />,
    Missing: (missing) => <ConnectedResultsView model={missing} />,
  });

export const ResultsPage = makeNextPage(
  Effect.map(withUniverseServices(loadResults), resultsView),
);
