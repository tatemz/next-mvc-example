import { Effect } from "effect";
import type { ReactElement } from "react";
import {
  makeNotFoundViewModel,
  NotFoundView,
} from "../components/NotFoundView";
import type { UniverseNotFound } from "./UniverseServices.layer";

export const notFound = ({
  i18n,
}: UniverseNotFound): Effect.Effect<ReactElement> =>
  Effect.succeed(<NotFoundView model={makeNotFoundViewModel(i18n)} />);
