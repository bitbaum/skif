import { CheckboxGroup, Field, FormFold, RadioGroup, TextInput } from "@/components/fields";
import {
  ASSESSMENT_LIMITS,
  concernsFor,
  COST_TIERS,
  EXPOSURES,
  measuresFor,
  raisingFor,
  THREATS,
} from "@/config/assessment";
import { emergencyNumbersText } from "@/config/emergency";
import type { EnvironmentType } from "@/config/environments";
import { HARM_FAMILIES } from "@/config/harm-families";
import type { GroupAnswers } from "@/domain/groups";

const BUDGET_OPTIONS = COST_TIERS.map((c) => ({ key: c.key, label: c.budget }));

/** The Safety Assessment's questions for one kind of place, the same whether
 * someone answers for themselves or for a plan they share. `given` is what
 * they answered before; a part they answered is open. */
export function AssessmentFields({ environment, given }: { environment: EnvironmentType; given?: GroupAnswers }) {
  const concerns = concernsFor(environment);
  const families = HARM_FAMILIES.map((f) => ({ ...f, concerns: concerns.filter((c) => c.family === f.key) })).filter(
    (f) => f.concerns.length > 0,
  );
  return (
    <>
      <fieldset className="space-y-4">
        <legend className="text-sm font-medium">What worries you?</legend>
        <p className="text-sm text-muted">Tick none if nothing does.</p>
        {/* One fold per family of harm: every part of a life is one tap away,
            and the form is ten lines until the person opens one. */}
        {families.map((f) => (
          <FormFold
            key={f.key}
            title={f.label}
            hint={f.description}
            open={given?.concerns.some((key) => f.concerns.some((c) => c.key === key))}
          >
            <CheckboxGroup
              legend={f.label}
              name="concerns"
              options={f.concerns}
              selected={given?.concerns ?? []}
              list
              hideLegend
            />
          </FormFold>
        ))}
      </fieldset>
      {/* Refinements, not the question itself: folded, like the worries. */}
      <FormFold
        title="Does any of this apply?"
        hint="Routines and exposure can make some things more likely, whether or not they worry you."
        open={Boolean(given?.exposures.length)}
      >
        <CheckboxGroup
          legend="Does any of this apply?"
          name="exposures"
          options={raisingFor(EXPOSURES, environment)}
          selected={given?.exposures ?? []}
          list
          hideLegend
        />
      </FormFold>
      <CheckboxGroup
        legend="Is there a known threat?"
        hint={`This makes the related steps a high priority. If you are in danger now, call ${emergencyNumbersText()} — Skif is not an emergency service.`}
        name="threats"
        list
        options={raisingFor(THREATS, environment)}
        selected={given?.threats ?? []}
      />
      <FormFold
        title="What do you already have or do?"
        hint="So the plan doesn't suggest what you already have."
        open={Boolean(given?.measures.length)}
      >
        <CheckboxGroup
          legend="What do you already have or do?"
          name="measures"
          options={measuresFor(environment)}
          selected={given?.measures ?? []}
          list
          hideLegend
        />
      </FormFold>
      <RadioGroup legend="What would you spend?" name="budget" options={BUDGET_OPTIONS} selected={given?.budget ?? "FREE"} list />
      <Field label="Anything coming up? (optional)" hint="A trip, an event, a public appearance — in a few words.">
        <TextInput name="upcoming" maxLength={ASSESSMENT_LIMITS.upcomingMax} defaultValue={given?.upcoming} />
      </Field>
    </>
  );
}
