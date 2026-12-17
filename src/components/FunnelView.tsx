import { Array, Option, Schema } from "effect";
import type { I18n } from "../i18n/I18n.service";
import type { FunnelCta } from "../ui-events/UiEvent";
import type {
  FunnelChooseForm,
  FunnelFilmForm,
  FunnelSearchForm,
  FunnelTransportForm,
} from "../forms/FunnelForm";
import {
  AppShell,
  AppShellViewModel,
  makeAppShellViewModel,
} from "./AppShell";
import {
  NoTransportKey,
  type Universe,
} from "../domain/FilmUniverse.model";
import { FilmListItemViewModel } from "./FilmListItem";
import { FunnelChooseStep } from "./FunnelChooseStep";
import { FunnelFailedStep } from "./FunnelFailedStep";
import { FunnelFilmStep } from "./FunnelFilmStep";
import { FunnelReviewStep } from "./FunnelReviewStep";
import { FunnelSearchStep } from "./FunnelSearchStep";
import { FunnelTransportStep } from "./FunnelTransportStep";
import {
  PersonCardInput,
  PersonViewModel,
  TransportViewModel,
  makePersonViewModel,
} from "./PersonCard";

export const PersonChoiceViewModel = Schema.TaggedStruct(
  "PersonChoiceViewModel",
  {
    id: Schema.String,
    name: Schema.NonEmptyString,
  },
);
export type PersonChoiceViewModel = typeof PersonChoiceViewModel.Type;

type PersonChoiceInput = {
  readonly id: string;
  readonly name: string;
};

type FunnelSearchInput = {
  readonly form: Option.Option<FunnelSearchForm>;
  readonly results: Option.Option<readonly PersonChoiceInput[]>;
};

type FunnelChooseInput = {
  readonly form: Option.Option<FunnelChooseForm>;
  readonly person: Option.Option<PersonCardInput>;
};

type FunnelFilmInput = {
  readonly form: Option.Option<FunnelFilmForm>;
};

type FunnelTransportInput = {
  readonly form: Option.Option<FunnelTransportForm>;
};

const StepCopy = {
  shell: AppShellViewModel,
  stepLabel: Schema.NonEmptyString,
  heading: Schema.NonEmptyString,
  subtitle: Schema.NonEmptyString,
};

export const FunnelViewModel = Schema.TaggedUnion({
  Search: {
    ...StepCopy,
    query: Schema.String,
    label: Schema.NonEmptyString,
    placeholder: Schema.NonEmptyString,
    submitLabel: Schema.NonEmptyString,
    pendingLabel: Schema.NonEmptyString,
    error: Schema.optional(Schema.String),
  },
  Choose: {
    ...StepCopy,
    query: Schema.NonEmptyString,
    results: Schema.NonEmptyArray(PersonChoiceViewModel),
    submitLabel: Schema.NonEmptyString,
    pendingLabel: Schema.NonEmptyString,
  },
  Film: {
    ...StepCopy,
    person: PersonViewModel,
    submitLabel: Schema.NonEmptyString,
    pendingLabel: Schema.NonEmptyString,
  },
  Transport: {
    ...StepCopy,
    person: PersonViewModel,
    film: FilmListItemViewModel,
    submitLabel: Schema.NonEmptyString,
    pendingLabel: Schema.NonEmptyString,
    noneLabel: Schema.NonEmptyString,
  },
  Review: {
    ...StepCopy,
    person: PersonViewModel,
    film: FilmListItemViewModel,
    transport: Schema.NullOr(TransportViewModel),
    filmLabel: Schema.NonEmptyString,
    transportLabel: Schema.NonEmptyString,
    noneLabel: Schema.NonEmptyString,
    openLabel: Schema.NonEmptyString,
    startOverLabel: Schema.NonEmptyString,
    startOverHref: Schema.NonEmptyString,
    resultsHref: Schema.NonEmptyString,
  },
  Failed: {
    ...StepCopy,
    message: Schema.NonEmptyString,
    startOverLabel: Schema.NonEmptyString,
    startOverHref: Schema.NonEmptyString,
  },
});
export type FunnelViewModel = typeof FunnelViewModel.Type;

type FunnelSearchViewModel = typeof FunnelViewModel.cases.Search.Type;
type FunnelChooseViewModel = typeof FunnelViewModel.cases.Choose.Type;
type FunnelFilmViewModel = typeof FunnelViewModel.cases.Film.Type;
type FunnelTransportViewModel = typeof FunnelViewModel.cases.Transport.Type;

const searchViewModel = ({
  i18n,
  shell,
  query,
  error,
}: {
  readonly i18n: I18n;
  readonly shell: AppShellViewModel;
  readonly query: string;
  readonly error: string | undefined;
}) =>
  FunnelViewModel.cases.Search.make({
    shell,
    stepLabel: i18n._({
      id: "funnel.step.progress",
      values: { step: 1, total: 4 },
    }),
    heading: i18n._({ id: "funnel.search.heading" }),
    subtitle: i18n._({ id: "funnel.search.subtitle" }),
    query,
    label: i18n._({ id: "funnel.search.label" }),
    placeholder: i18n._({ id: "funnel.search.placeholder" }),
    submitLabel: i18n._({ id: "funnel.search.submit" }),
    pendingLabel: i18n._({ id: "funnel.pending" }),
    ...(error === undefined ? {} : { error }),
  });

export type FunnelSearchViewModelInput = {
  readonly i18n: I18n;
  readonly universe: Universe;
  readonly query: string;
  readonly error: string | undefined;
};

export const makeFunnelSearchViewModel = ({
  i18n,
  universe,
  query,
  error,
}: FunnelSearchViewModelInput) =>
  searchViewModel({
    i18n,
    shell: makeAppShellViewModel({ i18n, universe }),
    query,
    error,
  });

export type FunnelChooseViewModelInput = {
  readonly i18n: I18n;
  readonly shell: AppShellViewModel;
  readonly query: string;
  readonly results: readonly [PersonChoiceInput, ...PersonChoiceInput[]];
};

export const makeFunnelChooseViewModel = ({
  i18n,
  shell,
  query,
  results,
}: FunnelChooseViewModelInput) => {
  const [first, ...rest] = results;

  return FunnelViewModel.cases.Choose.make({
    shell,
    stepLabel: i18n._({
      id: "funnel.step.progress",
      values: { step: 2, total: 4 },
    }),
    heading: i18n._({ id: "funnel.choose.heading" }),
    subtitle: i18n._({
      id: "funnel.choose.subtitle",
      values: { count: results.length },
    }),
    query,
    results: [
      PersonChoiceViewModel.make({ id: first.id, name: first.name }),
      ...Array.map(rest, (person) =>
        PersonChoiceViewModel.make({ id: person.id, name: person.name })
      ),
    ],
    submitLabel: i18n._({ id: "funnel.choose.submit" }),
    pendingLabel: i18n._({ id: "funnel.pending" }),
  });
};

export type FunnelFilmViewModelInput = {
  readonly i18n: I18n;
  readonly shell: AppShellViewModel;
  readonly person: PersonCardInput;
};

export const makeFunnelFilmViewModel = ({
  i18n,
  shell,
  person,
}: FunnelFilmViewModelInput) =>
  FunnelViewModel.cases.Film.make({
    shell,
    stepLabel: i18n._({
      id: "funnel.step.progress",
      values: { step: 3, total: 4 },
    }),
    heading: i18n._({ id: "funnel.film.heading" }),
    subtitle: i18n._({ id: "funnel.film.subtitle" }),
    person: makePersonViewModel({ i18n, person }),
    submitLabel: i18n._({ id: "funnel.film.submit" }),
    pendingLabel: i18n._({ id: "funnel.pending" }),
  });

export type FunnelTransportViewModelInput = {
  readonly i18n: I18n;
  readonly shell: AppShellViewModel;
  readonly person: PersonViewModel;
  readonly film: FilmListItemViewModel;
};

export const makeFunnelTransportViewModel = ({
  i18n,
  shell,
  person,
  film,
}: FunnelTransportViewModelInput) =>
  FunnelViewModel.cases.Transport.make({
    shell,
    stepLabel: i18n._({
      id: "funnel.step.progress",
      values: { step: 4, total: 4 },
    }),
    heading: i18n._({ id: "funnel.transport.heading" }),
    subtitle: i18n._({ id: "funnel.transport.subtitle" }),
    person,
    film,
    submitLabel: i18n._({ id: "funnel.transport.submit" }),
    pendingLabel: i18n._({ id: "funnel.pending" }),
    noneLabel: i18n._({ id: "funnel.transport.none" }),
  });

export type FunnelReviewViewModelInput = {
  readonly i18n: I18n;
  readonly shell: AppShellViewModel;
  readonly person: PersonViewModel;
  readonly film: FilmListItemViewModel;
  readonly transport: TransportViewModel | null;
};

export const makeFunnelReviewViewModel = ({
  i18n,
  shell,
  person,
  film,
  transport,
}: FunnelReviewViewModelInput) => {
  const params = new URLSearchParams({
    character: person.id,
    film: String(film.order),
    transport: Option.match(Option.fromNullishOr(transport), {
      onNone: () => NoTransportKey,
      onSome: (selected) => selected.key,
    }),
  });

  return FunnelViewModel.cases.Review.make({
    shell,
    stepLabel: i18n._({ id: "funnel.step.review" }),
    heading: i18n._({ id: "funnel.review.heading" }),
    subtitle: i18n._({ id: "funnel.review.subtitle" }),
    person,
    film,
    transport,
    filmLabel: i18n._({ id: "funnel.review.film" }),
    transportLabel: i18n._({ id: "funnel.review.transport" }),
    noneLabel: i18n._({ id: "funnel.transport.none" }),
    openLabel: i18n._({ id: "funnel.review.open" }),
    startOverLabel: i18n._({ id: "funnel.review.startOver" }),
    startOverHref: "funnel",
    resultsHref: `results?${params.toString()}`,
  });
};

export const FunnelFailures = {
  Unavailable: "unavailable",
  InvalidChoice: "invalidChoice",
} as const;
export type FunnelFailure =
  (typeof FunnelFailures)[keyof typeof FunnelFailures];

const failureMessage = ({
  i18n,
  failure,
}: {
  readonly i18n: I18n;
  readonly failure: FunnelFailure;
}): string =>
  failure === FunnelFailures.Unavailable
    ? i18n._({ id: "funnel.failed.message" })
    : i18n._({ id: "funnel.failed.invalidChoice" });

export type FunnelFailedViewModelInput = {
  readonly i18n: I18n;
  readonly shell: AppShellViewModel;
  readonly failure: FunnelFailure;
};

export const makeFunnelFailedViewModel = ({
  i18n,
  shell,
  failure,
}: FunnelFailedViewModelInput) =>
  FunnelViewModel.cases.Failed.make({
    shell,
    stepLabel: i18n._({ id: "funnel.step.failed" }),
    heading: i18n._({ id: "funnel.failed.heading" }),
    subtitle: i18n._({ id: "funnel.failed.subtitle" }),
    message: failureMessage({ i18n, failure }),
    startOverLabel: i18n._({ id: "funnel.failed.startOver" }),
    startOverHref: "funnel",
  });

const isAvailableChoice = ({
  step,
  characterId,
}: {
  readonly step: FunnelChooseViewModel;
  readonly characterId: string;
}): boolean =>
  Array.some(step.results, (result) => result.id === characterId);

export const makeFunnelSearchResult =
  ({ i18n, step }: {
    readonly i18n: I18n;
    readonly step: FunnelSearchViewModel;
  }) =>
  (input: FunnelSearchInput): FunnelViewModel =>
    Option.match(input.form, {
      onNone: () =>
        searchViewModel({
          i18n,
          shell: step.shell,
          query: "",
          error: i18n._({ id: "funnel.search.required" }),
        }),
      onSome: (form) =>
        Option.match(input.results, {
          onNone: () =>
            makeFunnelFailedViewModel({
              i18n,
              shell: step.shell,
              failure: FunnelFailures.Unavailable,
            }),
          onSome: (results) =>
            Array.matchLeft(results, {
              onEmpty: () =>
                searchViewModel({
                  i18n,
                  shell: step.shell,
                  query: form.query,
                  error: i18n._({ id: "funnel.search.noResults" }),
                }),
              onNonEmpty: (first, rest) =>
                makeFunnelChooseViewModel({
                  i18n,
                  shell: step.shell,
                  query: form.query,
                  results: [first, ...rest],
                }),
            }),
        }),
    });

export const makeFunnelChooseResult =
  ({ i18n, step }: {
    readonly i18n: I18n;
    readonly step: FunnelChooseViewModel;
  }) =>
  (input: FunnelChooseInput): FunnelViewModel =>
    Option.match(input.form, {
      onNone: () =>
        makeFunnelFailedViewModel({
          i18n,
          shell: step.shell,
          failure: FunnelFailures.InvalidChoice,
        }),
      onSome: (form) => {
        if (!isAvailableChoice({ step, characterId: form.characterId })) {
          return makeFunnelFailedViewModel({
            i18n,
            shell: step.shell,
            failure: FunnelFailures.InvalidChoice,
          });
        }

        return Option.match(input.person, {
          onNone: () =>
            makeFunnelFailedViewModel({
              i18n,
              shell: step.shell,
              failure: FunnelFailures.Unavailable,
            }),
          onSome: (person) =>
            makeFunnelFilmViewModel({ i18n, shell: step.shell, person }),
        });
      },
    });

export const makeFunnelFilmResult =
  ({ i18n, step }: {
    readonly i18n: I18n;
    readonly step: FunnelFilmViewModel;
  }) =>
  (input: FunnelFilmInput): FunnelViewModel =>
    Option.match(
      Option.flatMap(input.form, ({ order }) =>
        Array.findFirst(
          step.person.films,
          (candidate) => candidate.order === order,
        )
      ),
      {
        onNone: () =>
          makeFunnelFailedViewModel({
            i18n,
            shell: step.shell,
            failure: FunnelFailures.InvalidChoice,
          }),
        onSome: (film) =>
          makeFunnelTransportViewModel({
            i18n,
            shell: step.shell,
            person: step.person,
            film,
          }),
      },
    );

export const makeFunnelTransportResult =
  ({ i18n, step }: {
    readonly i18n: I18n;
    readonly step: FunnelTransportViewModel;
  }) =>
  (input: FunnelTransportInput): FunnelViewModel =>
    Option.match(input.form, {
      onNone: () =>
        makeFunnelFailedViewModel({
          i18n,
          shell: step.shell,
          failure: FunnelFailures.InvalidChoice,
        }),
      onSome: ({ transportKey }) => {
        const transport = transportKey === NoTransportKey
          ? Option.none<TransportViewModel>()
          : Array.findFirst(
            step.person.transports,
            (candidate) => candidate.key === transportKey,
          );

        if (transportKey !== NoTransportKey && Option.isNone(transport)) {
          return makeFunnelFailedViewModel({
            i18n,
            shell: step.shell,
            failure: FunnelFailures.InvalidChoice,
          });
        }

        return makeFunnelReviewViewModel({
          i18n,
          shell: step.shell,
          person: step.person,
          film: step.film,
          transport: Option.getOrNull(transport),
        });
      },
    });

type FunnelExtras = {
  readonly dispatch: (formData: FormData) => void;
  readonly isPending: boolean;
  readonly onCtaClick: (cta: FunnelCta) => void;
  readonly onQueryBlur: (value: string) => void;
};

export type FunnelViewProps = FunnelExtras & {
  readonly model: FunnelViewModel;
};

export const FunnelView = ({
  dispatch,
  isPending,
  model,
  onCtaClick,
  onQueryBlur,
}: FunnelViewProps) => (
  <AppShell {...model.shell}>
    {FunnelViewModel.match(model, {
      Search: (step) => (
        <FunnelSearchStep
          step={step}
          dispatch={dispatch}
          isPending={isPending}
          onCtaClick={onCtaClick}
          onQueryBlur={onQueryBlur}
        />
      ),
      Choose: (step) => (
        <FunnelChooseStep
          step={step}
          dispatch={dispatch}
          isPending={isPending}
          onCtaClick={onCtaClick}
        />
      ),
      Film: (step) => (
        <FunnelFilmStep
          step={step}
          dispatch={dispatch}
          isPending={isPending}
          onCtaClick={onCtaClick}
        />
      ),
      Transport: (step) => (
        <FunnelTransportStep
          step={step}
          dispatch={dispatch}
          isPending={isPending}
          onCtaClick={onCtaClick}
        />
      ),
      Review: (step) => (
        <FunnelReviewStep step={step} onCtaClick={onCtaClick} />
      ),
      Failed: (step) => (
        <FunnelFailedStep step={step} onCtaClick={onCtaClick} />
      ),
    })}
  </AppShell>
);
