import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

/** Fails when a component steps outside the tokens in src/app/globals.css. */
const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
const css = readFileSync("src/app/globals.css", "utf8");
const names = (prefix: string) => [...css.matchAll(new RegExp(`--${prefix}-([\\w-]+):`, "g"))].map((m) => m[1]);
const spacing = names("spacing");

const start = String.raw`(?<=[\s"'\`:]-?)`;
const end = String.raw`(?=[\s"'\`])`;
const step = String.raw`(\d+(?:\.\d+)?)`;
const rules: [string, RegExp, string[]][] = [
  ["spacing", new RegExp(`${start}(?:[pm][xytrbl]?|gap(?:-[xy])?|space-[xy]|scroll-m[trblxy]?|inset(?:-[xy])?|top|right|bottom|left)-${step}${end}`, "g"), spacing],
  ["size", new RegExp(`${start}size-${step}${end}`, "g"), [...spacing, ...names("size")]],
  ["width", new RegExp(`${start}w-${step}${end}`, "g"), [...spacing, ...names("width")]],
  ["height", new RegExp(`${start}h-${step}${end}`, "g"), [...spacing, ...names("height")]],
  ["min-height", new RegExp(`${start}min-h-${step}${end}`, "g"), [...spacing, ...names("min-height")]],
  ["min-width", new RegExp(`${start}min-w-${step}${end}`, "g"), [...spacing, ...names("min-width")]],
  ["max-size", new RegExp(`${start}max-[wh]-${step}${end}`, "g"), [...spacing, ...names("max-height")]],
  ["basis", new RegExp(`${start}basis-${step}${end}`, "g"), []],
  ["font size", new RegExp(`${start}text-(xs|sm|base|lg|\\d?xl)${end}`, "g"), names("text")],
  ["font weight", new RegExp(`${start}font-(thin|light|normal|medium|semibold|bold|extrabold|black)${end}`, "g"), names("font-weight")],
  ["container", new RegExp(`${start}max-w-(\\d?xs|sm|md|lg|\\d?xl|prose)${end}`, "g"), names("container")],
  ["radius", new RegExp(`${start}rounded(?:-[trbl]{1,2})?-(xs|sm|md|lg|\\d?xl|\\[.+?\\])${end}`, "g"), names("radius")],
  ["shadow", new RegExp(`${start}shadow-(xs|sm|md|lg|\\d?xl|\\[.+?\\])${end}`, "g"), names("shadow")],
  ["colour", new RegExp(`${start}(?:bg|text|border|outline|ring|fill|decoration)-(deep|popover|secondary|muted|accent|input|white|black|gradient-\\S+|\\w+-\\d{2,3}|\\[#.+?\\])(?=[\\s"'\`/])`, "g"), []],
  ["raw colour", /(#[0-9a-f]{6}|#[0-9a-f]{3})\b/gi, ["#000000"]],
];

for (const [name, pattern, allowed] of rules) {
  test(`${name} stays on the design system`, () => {
    const wrong = files.flatMap((f) => [...readFileSync(`src/${f}`, "utf8").matchAll(pattern)].filter((m) => !allowed.includes(m[1])).map((m) => `${f}: ${m[0]}`));
    assert.deepEqual(wrong, []);
  });
}
