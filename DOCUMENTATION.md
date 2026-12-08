## Documentation

You can see below the API reference of this module.

### `gcd(a, b)` <sup><small><kbd>function</kbd></small></sup>

Computes the greatest common divisor of two non-negative integers.

#### Params
- **Number** `a`: The first integer.
- **Number** `b`: The second integer.

#### Return
- **Number** The greatest common divisor.

### `parseAngle(input)` <sup><small><kbd>function</kbd></small></sup>

Parses and validates the angle typed by the user.

#### Params
- **String** `input`: The raw input (e.g. `"45"`, `"22.5"`, `"30°"`, `"12,5"`).

#### Return
- **Object** `{ error: String }` or `{ value: Number, units: Number, scale: Number }`, where `value = units / scale` exactly (`units` is an integer).

### `analyze(angle)` <sup><small><kbd>function</kbd></small></sup>

Computes the exact periodicity of the path for a parsed angle.

#### Params
- **Object** `angle`: The object returned by `parseAngle`.

#### Return
- **Object** An object containing:

 - `step` (Number): the central angle of one chord, in `1 / scale` degrees.
 - `full` (Number): 360 degrees, in `1 / scale` degrees.
 - `scale` (Number): the angle unit scale.
 - `segments` (Number): the number of chords until the ray gets back to P.
 - `reflections` (Number): the number of reflections (`segments - 1`).
 - `turns` (Number): how many times the path goes around the centre before closing.

### `polar(path, offset, direction, R)` <sup><small><kbd>function</kbd></small></sup>

Converts an offset (from P, in `1 / scale` degrees) into a point on the mirror.

#### Params
- **Object** `path`: The object returned by `analyze`.
- **Number** `offset`: The offset from P.
- **Number** `direction`: `1` for the ray going up, `-1` for the ray going down.
- **Number** `R`: The radius of the mirror.

#### Return
- **Object** The `{ x, y }` point.

### `points(path, direction, R, max)` <sup><small><kbd>function</kbd></small></sup>

Returns the points of the path (starting and, if it fits in `max` segments, ending in P).

#### Params
- **Object** `path`: The object returned by `analyze`.
- **Number** `direction`: `1` for the ray going up, `-1` for the ray going down.
- **Number** `R`: The radius of the mirror.
- **Number** `max`: The maximum number of segments (default: `MAX_SEGMENTS`).

#### Return
- **Array** The list of `{ x, y }` points (`min(segments, max) + 1` items).

### `setup()` <sup><small><kbd>function</kbd></small></sup>

Sizes the canvas for the device pixel ratio and maps the mirror coordinates (origin in the centre, y axis pointing up) onto it.

### `circle(x, y, r, w, color, fill)` <sup><small><kbd>function</kbd></small></sup>

Draws a circle on the canvas.

#### Params
- **Number** `x`: The x value.
- **Number** `y`: The y value.
- **Number** `r`: The radius value.
- **Number** `w`: The line width.
- **String** `color`: The color.
- **Boolean** `fill`: Whether to fill the circle.

### `line(x1, y1, x2, y2, w, color)` <sup><small><kbd>function</kbd></small></sup>

Draws a line on the canvas.

#### Params
- **Number** `x1`: The source `x` value.
- **Number** `y1`: The source `y` value.
- **Number** `x2`: The target `x` value.
- **Number** `y2`: The target `y` value.
- **Number** `w`: The line width.
- **String** `color`: The color.

### `arrow(x1, y1, x2, y2)` <sup><small><kbd>function</kbd></small></sup>

Draws an arrow on the canvas.

#### Params
- **Number** `x1`: The source `x` value.
- **Number** `y1`: The source `y` value.
- **Number** `x2`: The target `x` value.
- **Number** `y2`: The target `y` value.

### `stopAnimation()` <sup><small><kbd>function</kbd></small></sup>

Finishes instantly the drawing in progress, if any.

### `clear()` <sup><small><kbd>function</kbd></small></sup>

Clears the canvas and draws the axes, the mirror and the entry point.

### `drawP()` <sup><small><kbd>function</kbd></small></sup>

Draws the entry point P(-R, 0).

### `showMessage(text, isError)` <sup><small><kbd>function</kbd></small></sup>

Shows a message below the buttons.

#### Params
- **String** `text`: The message.
- **Boolean** `isError`: Whether the message is an error.

### `format(n)` <sup><small><kbd>function</kbd></small></sup>

Formats an integer with narrow non-breaking spaces between thousands.

#### Params
- **Number** `n`: The number.

#### Return
- **String** The formatted number.

### `describe(angle, path)` <sup><small><kbd>function</kbd></small></sup>

Describes the computed path.

#### Params
- **Object** `angle`: The parsed angle.
- **Object** `path`: The analyzed path.

#### Return
- **String** The description.

### `draw()` <sup><small><kbd>function</kbd></small></sup>

Validates the angle and draws the two symmetric rays (θ and -θ).

### `download()` <sup><small><kbd>function</kbd></small></sup>

Downloads the current drawing as a PNG image.

### `handlers()` <sup><small><kbd>function</kbd></small></sup>

Appends the DOM handlers.

