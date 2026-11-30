// Recipes. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.

import { type ReactNode } from "react";
import { Card, type CardProps } from "@lelcodes/ui";
import { checkpointSpans, stepLabels } from "./checkpoint-spans";
import { GanttChart } from "./GanttChart";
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

export interface RecipePhoto {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  // Small caption under the photo, such as how it was edited.
  credit?: ReactNode;
}

export interface Recipe {
  title: ReactNode;
  // A short paragraph shown beside the photo. Without one, the ingredients
  // take its place.
  intro?: ReactNode;
  photo?: RecipePhoto;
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
  // False inside a page that already shows the recipe's title as its heading.
  // The title then names the card for screen readers instead, and the card's
  // subheadings start at `headingLevel`.
  showTitle?: boolean;
}

function isGroup(item: RecipeIngredient): item is RecipeIngredientGroup {
  return typeof item === "object" && item !== null && "group" in item && "items" in item;
}

function isSection(step: RecipeStep): step is RecipeStepSection {
  return "section" in step;
}

// Numbering skips section rows and labelled steps, so "1a / OR 1b" then "2"
// reads the way a cook expects.
export function RecipeCard({
  recipe,
  headingLevel = 2,
  showTitle = true,
  className,
  ...props
}: RecipeCardProps) {
  const Sub = `h${Math.min(showTitle ? headingLevel + 1 : headingLevel, 6)}` as "h3";
  const hasCheckpoints = recipe.steps.some((s) => !isSection(s) && s.checkpoint != null);
  const spans = checkpointSpans(recipe.steps);
  const numbers = stepLabels(recipe.steps);
  const hasParts = spans.some((n) => n > 1);
  const columns = (hasCheckpoints ? 3 : 2) + (hasParts ? 1 : 0);
  const hasFacts = recipe.totalTime || recipe.servings || recipe.times?.length;
  const looseIngredients = recipe.ingredients.filter((i): i is ReactNode => !isGroup(i));
  const groups = recipe.ingredients.filter(isGroup);

  const ingredientsBlock = (
    <div className="recipe-card-ingredients-block">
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
    </div>
  );

  return (
    <Card
      aria-label={!showTitle && typeof recipe.title === "string" ? recipe.title : undefined}
      {...props}
      heading={showTitle ? recipe.title : undefined}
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

      {/* No box on screens. In print, ingredients and the Gantt chart sit side
          by side. */}
      <div className="recipe-card-overview">
        {recipe.photo || recipe.intro != null ? (
          <div
            className={[
              "recipe-card-top",
              recipe.photo && "recipe-card-top-photo",
              recipe.intro == null && "recipe-card-top-no-intro",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {recipe.intro != null && <div className="recipe-card-intro">{recipe.intro}</div>}
            {(recipe.intro == null || recipe.photo) && (
              <div className={recipe.intro != null ? "recipe-card-rest" : "recipe-card-lead"}>
                {ingredientsBlock}
              </div>
            )}
            {recipe.photo && (
              <figure className="recipe-card-photo">
                <img
                  src={recipe.photo.src}
                  alt={recipe.photo.alt}
                  width={recipe.photo.width}
                  height={recipe.photo.height}
                  loading="lazy"
                />
                {recipe.photo.credit != null && (
                  <figcaption className="recipe-card-photo-credit">
                    {recipe.photo.credit}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        ) : null}
        {!recipe.photo && ingredientsBlock}

        {recipe.plan && recipe.plan.length > 0 && (
          <GanttChart>
            <Sub className="recipe-card-subheading">Gantt chart</Sub>
            <RecipeTimeline schedule={planToSchedule(recipe.plan)} />
          </GanttChart>
        )}
      </div>
      <Sub className="recipe-card-subheading">Steps</Sub>
      <div className="recipe-card-scroll">
        <table className="recipe-card-steps">
          <thead>
            <tr>
              <th scope="col">Step</th>
              {hasCheckpoints && <th scope="col">When</th>}
              {hasParts && <th scope="col" aria-label="Part" />}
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
                  {spans[i] > 0 && (
                    <td
                      className="recipe-card-number"
                      rowSpan={spans[i] > 1 ? spans[i] : undefined}
                    >
                      {numbers[i].number}
                    </td>
                  )}
                  {hasCheckpoints && spans[i] > 0 && (
                    <td
                      className="recipe-card-checkpoint"
                      rowSpan={spans[i] > 1 ? spans[i] : undefined}
                    >
                      {s.checkpoint}
                    </td>
                  )}
                  {hasParts && <td className="recipe-card-part">{numbers[i].part}</td>}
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
