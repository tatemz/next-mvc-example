"use server";

import { Effect } from "effect";
import type { FunnelViewModel } from "../components/FunnelView";
import { advanceFunnel } from "../controllers/Funnel.controller";
import { UniverseServicesLayer } from "../page-modules/UniverseServices.layer";
import { tag as pathParamsTag } from "../platform/ParsedPathParams";
import { currentRenderContext } from "../server/RenderContext";

export async function submitFunnel(
  previous: FunnelViewModel,
  formData: FormData,
) {
  return Effect.runPromiseWith(currentRenderContext())(
    advanceFunnel(previous, formData).pipe(
      Effect.provide(UniverseServicesLayer),
      Effect.provideService(pathParamsTag, {
        locale: previous.shell.locale,
        universe: previous.shell.universe,
      }),
    ),
  );
}
