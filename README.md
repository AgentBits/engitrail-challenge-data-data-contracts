# EngiTrail data challenge: Data contracts

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Intermediate**.
Interview type: **coding**.

## The problem

An online shop's checkout service sends an `order_placed` event for every order, and four teams
read it: finance, the warehouse, email and the data platform. Last quarter the checkout team renamed
`customer_id` to `customer_ref` in a Friday release, and three consumers broke over the weekend. The
teams now agree on **contracts**: a versioned schema per event type (`src/contracts.ts`), a check
that every event matches the version it claims, and a rule that a new version must be **backward
compatible** with the one before it, unless everyone agrees on a breaking change.

The schema language (`src/schema.ts`) is a small subset of JSON Schema: `string` (with an optional
`enum`), `number`, `integer`, `boolean`, `object` (with `properties` and `required`) and `array` (with
`items`). Build:

| Module            | What you build                                                                       |
| ----------------- | ------------------------------------------------------------------------------------ |
| `src/validate.ts` | `fieldPath(path, key)`, `validate(schema, value)` and `checkEvent(registry, event)`. |
| `src/compat.ts`   | `isBackwardCompatible(oldSchema, newSchema)` and `checkVersions(registry)`.          |

### Paths

The value itself is `$`. A field is `$.name` when its key is a plain name (`^[A-Za-z_][A-Za-z0-9_]*$`),
otherwise `$["first name"]` (the key written with `JSON.stringify`). An array element is `$.items[2]`.
Paths nest: `$.items[2].sku`, `$.grid[1][0]`. In compatibility results an array's items are
`$.items[]` (there's no index in a schema).

### Validating a value

`validate(schema, value)` returns every problem as `{ path, message }`, or `[]` when the value is
valid:

| Schema type | The value must be                                 | Otherwise          |
| ----------- | ------------------------------------------------- | ------------------ |
| `string`    | a string                                          | `expected string`  |
| `number`    | a finite number (not `NaN` or `Infinity`)         | `expected number`  |
| `integer`   | a whole number (`3` and `3.0` are the same in JS) | `expected integer` |
| `boolean`   | `true` or `false`                                 | `expected boolean` |
| `object`    | a plain object: not `null`, not an array          | `expected object`  |
| `array`     | an array                                          | `expected array`   |

`null` is never valid for any type. When a value has the wrong type, that one error is reported and
nothing inside it is checked. A string with an `enum` must be one of its values, else
`must be one of: GBP, EUR` (the values in schema order, joined with `, `).

**Objects are closed.** Go through the schema's `properties` in their order: a field that's present
is checked (recursively); a field that's absent (or `undefined`) and listed in `required` gives
`missing required field` at the field's path. Then every key of the value that isn't in
`properties` gives `unknown field` at its path, in the value's key order. An optional field can be
left out, but not sent as `null`. **Arrays:** check every element, in index order. Collect every
error; don't stop at the first.

`checkEvent(registry, event)` takes `{ type, version, payload }`. If the registry has no such event
type, it returns `[{ path: "type", message: "unknown event type <type>" }]`; if it has the type but
not that version, `[{ path: "version", message: "unknown version <version> of <type>" }]`. Otherwise
it validates the payload against that version. Only the registry's own keys count (an event type
called `constructor` or `toString` is unknown).

### Backward compatibility

A new version is **backward compatible** with the old one when **every value valid under the old
schema is also valid under the new one**: consumers moved to the new version can still read every
event produced under the old one, including events stored long ago. `isBackwardCompatible(old, new)`
returns `{ compatible, breaking }`, where `compatible` is `breaking.length === 0` and each breaking
change is `{ path, change }`:

| Change from old to new                                 | Compatible? | `change`                                  |
| ------------------------------------------------------ | ----------- | ----------------------------------------- |
| Optional field added                                   | yes         |                                           |
| Required field made optional                           | yes         |                                           |
| `integer` widened to `number`                          | yes         |                                           |
| Enum value added, or the enum removed (any string)     | yes         |                                           |
| Field removed (objects are closed, so old events fail) | **no**      | `field removed`                           |
| Field renamed (it's a removal plus an addition)        | **no**      | `field removed`, plus the addition        |
| Required field added                                   | **no**      | `required field added`                    |
| Optional field made required                           | **no**      | `field made required`                     |
| Any other type change (`number` to `integer`, etc.)    | **no**      | `type changed from number to integer`     |
| Enum value removed                                     | **no**      | `enum value removed: EUR` (one per value) |
| Enum added to a string that had none                   | **no**      | `enum added`                              |

**Adding an enum value is compatible** under this rule: every old value is still allowed. It isn't
_forward_ compatible: a consumer still on the old version would reject the new value, so roll
consumers forward first. Be ready to explain this.

**Order of the breaking changes:** at a node whose type changed, report that one change and don't
look inside. For a string, the removed enum values in the old enum's order. For an array, compare the
items at `<path>[]`. For an object: go through the **old** properties in order; for each, either
`field removed`, or (`field made required` if so, then the changes inside it). Then go through the
**new** properties in order and report each new **required** one as `required field added`.

`checkVersions(registry)` compares each event type's consecutive versions (types in code-unit
order, versions in numeric order: 1 to 2, 2 to 3, ...) and returns `{ type, from, to, breaking }`
for every step that isn't compatible, in that order. It returns `[]` when every step is compatible.

## Constraints

- Work in `src/validate.ts` and `src/compat.ts`. Don't change `src/schema.ts`, `src/contracts.ts`
  or the exported names and types.
- Use the exact paths, messages and order above: the errors feed an alerting system that groups by
  path and message.
- Plain TypeScript and Node: no extra packages and no JSON Schema library.
- Don't write answers in for particular schemas or events: EngiTrail checks the rules with others.

## Done means

- Values are checked against every type, `required`, closed objects, enums and arrays, with every
  error at its precise path.
- `checkEvent` picks the right contract version, and unknown types or versions are reported.
- `isBackwardCompatible` reports every breaking change, with its path, in the stated order, and
  treats the compatible changes as compatible.
- `checkVersions` lists every incompatible step in the registry.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you build the checks
npm run typecheck
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
