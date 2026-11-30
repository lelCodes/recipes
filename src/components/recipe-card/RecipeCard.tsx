// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { type ReactNode } from "react";
import { Card, type CardProps } from "@lelcodes/ui";
import { planToSchedule, RecipeTimeline, type PlanHold, type PlanStep } from "../recipe-timeline";
import "./recipe-card.css";

export interface RecipeTime {
  label: string;
  value: string;
}

// A titled group of ingredients, such as "Topping".
export interface RecipeIngredientGroup {
  group: string;
  items: readonly ReactNode[];
}

export type RecipeIngredient = ReactNode | RecipeIngredientGroup;

export interface RecipeActionStep {
  action: ReactNode;
  // When to do the action ("When simmering"). Empty means "next".
  checkpoint?: ReactNode;
  // Overrides the running number, for alternatives such as "1a" and "OR 1b".
  // A labelled step does not advance the count.
  label?: string;
  // A caution shown on its own line under the action.
  note?: ReactNode;
}

// A subheading row inside the steps table ("Day of cooking").
export interface RecipeStepSection {
  section: ReactNode;
}

export type RecipeStep = RecipeActionStep | RecipeStepSection;

export interface Recipe {
  title: ReactNode;
  totalTime?: string;
  times?: readonly RecipeTime[];
  servings?: string;
  ingredients: readonly RecipeIngredient[];
  steps: readonly RecipeStep[];
  // Planner-ready steps. Their computed schedule draws as a horizontal
  // timeline above the steps table.
  plan?: readonly PlanStep[];
  // How long the finished dish stays good, for planning several dishes.
  hold?: PlanHold;
  notes?: readonly ReactNode[];
}

export interface RecipeCardProps extends Omit<CardProps, "heading" | "children"> {
  recipe: Recipe;
}

function isGroup(item: RecipeIngredient): item is RecipeIngredientGroup {
  return typeof item === "object" && item !== null && "group" in item && "items" in item;
}

function isSection(step: RecipeStep): step is RecipeStepSection {
  return "section" in step;
}

// Numbering skips section rows and labelled steps, so "1a / OR 1b" then "2"
// reads the way a cook expects.
function stepNumbers(steps: readonly RecipeStep[]) {
  let n = 0;
  return steps.map((s) => (isSection(s) ? "" : (s.label ?? String(++n))));
}

export function RecipeCard({ recipe, headingLevel = 2, className, ...props }: RecipeCardProps) {
  const Sub = `h${Math.min(headingLevel + 1, 6)}` as "h3";
  const numbers = stepNumbers(recipe.steps);
  const hasCheckpoints = recipe.steps.some((s) => !isSection(s) && s.checkpoint != null);
  const columns = hasCheckpoints ? 3 : 2;
  const hasFacts = recipe.totalTime || recipe.servings || recipe.times?.length;
  const looseIngredients = recipe.ingredients.filter((i): i is ReactNode => !isGroup(i));
  const groups = recipe.ingredients.filter(isGroup);

  return (
    <Card
      {...props}
      heading={recipe.title}
      headingLevel={headingLevel}
      className={className ? `recipe-card ${className}` : "recipe-card"}
    >
      {hasFacts && (
        <dl className="recipe-card-facts">
          {recipe.totalTime && (
            <div className="recipe-card-fact">
              <dt>Total</dt>
              <dd>{recipe.totalTime}</dd>
            </div>
          )}
          {recipe.times?.map((t) => (
            <div key={t.label} className="recipe-card-fact">
              <dt>{t.label}</dt>
              <dd>{t.value}</dd>
            </div>
          ))}
          {recipe.servings && (
            <div className="recipe-card-fact">
              <dt>Serves</dt>
              <dd>{recipe.servings}</dd>
            </div>
          )}
        </dl>
      )}

      <Sub className="recipe-card-subheading">Ingredients</Sub>
      {looseIngredients.length > 0 && (
        <ul className="recipe-card-ingredients">
          {looseIngredients.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
      {groups.map((g) => (
        <div key={g.group} className="recipe-card-group">
          <p className="recipe-card-group-name">{g.group}</p>
          <ul className="recipe-card-ingredients">
            {g.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      ))}

      <Sub className="recipe-card-subheading">Steps</Sub>
      {recipe.plan && recipe.plan.length > 0 && (
        <RecipeTimeline schedule={planToSchedule(recipe.plan)} />
      )}
      <div className="recipe-card-scroll">
        <table className="recipe-card-steps">
          <thead>
            <tr>
              <th scope="col">Step</th>
              {hasCheckpoints && <th scope="col">When</th>}
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {recipe.steps.map((s, i) =>
              isSection(s) ? (
                <tr key={i} className="recipe-card-section">
                  <th scope="colgroup" colSpan={columns}>
                    {s.section}
                  </th>
                </tr>
              ) : (
                <tr key={i}>
                  <td className="recipe-card-number">{numbers[i]}</td>
                  {hasCheckpoints && <td className="recipe-card-checkpoint">{s.checkpoint}</td>}
                  <td className="recipe-card-action">
                    {s.action}
                    {s.note != null && <span className="recipe-card-note">⚠ {s.note}</span>}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>

      {recipe.notes && recipe.notes.length > 0 && (
        <>
          <Sub className="recipe-card-subheading">Notes</Sub>
          <ul className="recipe-card-notes">
            {recipe.notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}
