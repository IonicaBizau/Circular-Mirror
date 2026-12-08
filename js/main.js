(function (root) {
    "use strict";

    /*
     * The geometry
     * ------------
     * The mirror is a circle of radius R centred in O(0, 0). The ray enters
     * through P(-R, 0), the leftmost point of the circle, making the angle θ
     * with the Ox axis.
     *
     * Every chord of a circle makes equal angles with the radii at both of its
     * ends, so after each reflection the ray keeps the same angle with the
     * normal and every chord has the same length (2R·cos θ). Seen from the
     * centre, each chord spans the same central angle:
     *
     *     Δ = 180° - 2θ
     *
     * Therefore the n-th point where the ray hits the mirror is (polar angle):
     *
     *     φn = 180° ∓ n·Δ   (− for the ray going up, + for the ray going down)
     *
     * The ray gets back to P when n·Δ is a multiple of 360°. Writing θ as an
     * exact decimal fraction, the smallest such n is:
     *
     *     n = 360 / gcd(Δ, 360)   (computed on integers, see `analyze`)
     *
     * All the angles are kept as integers (in 1 / 10^decimals degrees), so
     * there is no floating point drift, no matter how many reflections.
     */

    var MAX_DECIMALS = 6;
    var MAX_SEGMENTS = 20000;

    var ERROR_MESSAGES = {
        EMPTY: "Insert an angle."
      , NOT_A_NUMBER: "The angle must be a number (e.g. 45 or 22.5)."
      , TOO_PRECISE: "Use at most " + MAX_DECIMALS + " decimals."
      , NEGATIVE_ANGLE: "The angle is negative. Put a positive one, less than 90 degrees."
      , INVALID_ANGLE: "The angle cannot be 90 degrees or greater (the ray would be tangent to the mirror)."
    };

    /**
     * gcd
     * Computes the greatest common divisor of two non-negative integers.
     *
     * @name gcd
     * @function
     * @param {Number} a The first integer.
     * @param {Number} b The second integer.
     * @return {Number} The greatest common divisor.
     */
    function gcd(a, b) {
        while (b) {
            var t = a % b;
            a = b;
            b = t;
        }
        return a;
    }

    /**
     * parseAngle
     * Parses and validates the angle typed by the user.
     *
     * @name parseAngle
     * @function
     * @param {String} input The raw input (e.g. `"45"`, `"22.5"`, `"30°"`, `"12,5"`).
     * @return {Object} `{ error: String }` or `{ value: Number, units: Number, scale: Number }`,
     * where `value = units / scale` exactly (`units` is an integer).
     */
    function parseAngle(input) {
        var str = String(input === undefined || input === null ? "" : input)
            .trim()
            .replace(/\s*(°|deg)$/i, "")
            .replace(",", ".");

        if (!str) {
            return { error: ERROR_MESSAGES.EMPTY };
        }

        var match = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(str);
        if (!match || !(match[2] || match[3])) {
            return { error: ERROR_MESSAGES.NOT_A_NUMBER };
        }

        var decimals = (match[3] || "").replace(/0+$/, "");
        if (decimals.length > MAX_DECIMALS) {
            return { error: ERROR_MESSAGES.TOO_PRECISE };
        }

        var scale = Math.pow(10, decimals.length);
        var units = parseInt(match[2] || "0", 10) * scale + parseInt(decimals || "0", 10);

        if (match[1] === "-" && units !== 0) {
            return { error: ERROR_MESSAGES.NEGATIVE_ANGLE };
        }

        if (units >= 90 * scale) {
            return { error: ERROR_MESSAGES.INVALID_ANGLE };
        }

        return {
            value: units / scale
          , units: units
          , scale: scale
        };
    }

    /**
     * analyze
     * Computes the exact periodicity of the path for a parsed angle.
     *
     * @name analyze
     * @function
     * @param {Object} angle The object returned by `parseAngle`.
     * @return {Object} An object containing:
     *
     *  - `step` (Number): the central angle of one chord, in `1 / scale` degrees.
     *  - `full` (Number): 360 degrees, in `1 / scale` degrees.
     *  - `scale` (Number): the angle unit scale.
     *  - `segments` (Number): the number of chords until the ray gets back to P.
     *  - `reflections` (Number): the number of reflections (`segments - 1`).
     *  - `turns` (Number): how many times the path goes around the centre before closing.
     */
    function analyze(angle) {
        var full = 360 * angle.scale;
        var step = 180 * angle.scale - 2 * angle.units;
        var divisor = gcd(step, full);
        var segments = full / divisor;

        return {
            step: step
          , full: full
          , scale: angle.scale
          , segments: segments
          , reflections: segments - 1
          , turns: step / divisor
        };
    }

    /**
     * polar
     * Converts an offset (from P, in `1 / scale` degrees) into a point on the mirror.
     *
     * @name polar
     * @function
     * @param {Object} path The object returned by `analyze`.
     * @param {Number} offset The offset from P.
     * @param {Number} direction `1` for the ray going up, `-1` for the ray going down.
     * @param {Number} R The radius of the mirror.
     * @return {Object} The `{ x, y }` point.
     */
    function polar(path, offset, direction, R) {
        var deg = 180 - direction * offset / path.scale;
        var rad = deg * Math.PI / 180;
        return {
            x: R * Math.cos(rad)
          , y: R * Math.sin(rad)
        };
    }

    /**
     * points
     * Returns the points of the path (starting and, if it fits in `max`
     * segments, ending in P).
     *
     * @name points
     * @function
     * @param {Object} path The object returned by `analyze`.
     * @param {Number} direction `1` for the ray going up, `-1` for the ray going down.
     * @param {Number} R The radius of the mirror.
     * @param {Number} max The maximum number of segments (default: `MAX_SEGMENTS`).
     * @return {Array} The list of `{ x, y }` points (`min(segments, max) + 1` items).
     */
    function points(path, direction, R, max) {
        var count = Math.min(path.segments, max || MAX_SEGMENTS);
        var stepMod = path.step % path.full;
        var offset = 0;
        var list = [];

        for (var i = 0; i <= count; ++i) {
            list.push(polar(path, offset, direction, R));
            offset = (offset + stepMod) % path.full;
        }

        return list;
    }

    var CircularMirror = {
        MAX_DECIMALS: MAX_DECIMALS
      , MAX_SEGMENTS: MAX_SEGMENTS
      , ERROR_MESSAGES: ERROR_MESSAGES
      , gcd: gcd
      , parseAngle: parseAngle
      , analyze: analyze
      , points: points
    };

    if (typeof module !== "undefined" && module.exports) {
        module.exports = CircularMirror;
    }

    if (typeof document === "undefined") {
        return;
    }

    root.CircularMirror = CircularMirror;

    // ------------------------------------------------------------------
    // User interface
    // ------------------------------------------------------------------
    var SIZE = 600
      , R = 200
      , AXIS = 250
      , LINE_COLOR = "#2980b9"
      , AXIS_COLOR = "#7f8c8d"
      , MIRROR_COLOR = "#34495e"
      , WALL_COLOR = "#c0392b"
      , P_COLOR = "#003300"
      , INCOMING_LENGTH = 60
      ;

    var canvas, context, angleInput, message
      , animation = null
      , lastAngle = null
      ;

    /**
     * setup
     * Sizes the canvas for the device pixel ratio and maps the mirror
     * coordinates (origin in the centre, y axis pointing up) onto it.
     *
     * @name setup
     * @function
     * @return {undefined}
     */
    function setup() {
        var ratio = root.devicePixelRatio || 1;
        canvas.width = SIZE * ratio;
        canvas.height = SIZE * ratio;
        context = canvas.getContext("2d");
        context.setTransform(ratio, 0, 0, -ratio, SIZE / 2 * ratio, SIZE / 2 * ratio);
        context.lineCap = "round";
        context.lineJoin = "round";
    }

    /**
     * circle
     * Draws a circle on the canvas.
     *
     * @name circle
     * @function
     * @param {Number} x The x value.
     * @param {Number} y The y value.
     * @param {Number} r The radius value.
     * @param {Number} w The line width.
     * @param {String} color The color.
     * @param {Boolean} fill Whether to fill the circle.
     * @return {undefined}
     */
    function circle(x, y, r, w, color, fill) {
        context.beginPath();
        context.arc(x, y, r, 0, 2 * Math.PI, false);
        context.lineWidth = w;
        context.strokeStyle = color;
        context.stroke();
        if (fill) {
            context.fillStyle = color;
            context.fill();
        }
    }

    /**
     * line
     * Draws a line on the canvas.
     *
     * @name line
     * @function
     * @param {Number} x1 The source `x` value.
     * @param {Number} y1 The source `y` value.
     * @param {Number} x2 The target `x` value.
     * @param {Number} y2 The target `y` value.
     * @param {Number} w The line width.
     * @param {String} color The color.
     * @return {undefined}
     */
    function line(x1, y1, x2, y2, w, color) {
        context.beginPath();
        context.lineWidth = w;
        context.strokeStyle = color;
        context.moveTo(x1, y1);
        context.lineTo(x2, y2);
        context.stroke();
    }

    /**
     * arrow
     * Draws an arrow on the canvas.
     *
     * @name arrow
     * @function
     * @param {Number} x1 The source `x` value.
     * @param {Number} y1 The source `y` value.
     * @param {Number} x2 The target `x` value.
     * @param {Number} y2 The target `y` value.
     * @return {undefined}
     */
    function arrow(x1, y1, x2, y2) {
        var head = 8
          , angle = Math.atan2(y2 - y1, x2 - x1)
          ;

        line(x1, y1, x2, y2, 2, AXIS_COLOR);
        line(x2, y2, x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6), 2, AXIS_COLOR);
        line(x2, y2, x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6), 2, AXIS_COLOR);
    }

    /**
     * stopAnimation
     * Finishes instantly the drawing in progress, if any.
     *
     * @name stopAnimation
     * @function
     * @return {undefined}
     */
    function stopAnimation() {
        if (animation) {
            root.cancelAnimationFrame(animation.frame);
            animation.finish();
            animation = null;
        }
    }

    /**
     * clear
     * Clears the canvas and draws the axes, the mirror and the entry point.
     *
     * @name clear
     * @function
     * @return {undefined}
     */
    function clear() {
        if (animation) {
            root.cancelAnimationFrame(animation.frame);
            animation = null;
        }

        lastAngle = null;
        context.save();
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.restore();

        // The arrows: Ox, Oy
        arrow(-AXIS, 0, AXIS, 0);
        arrow(0, -AXIS, 0, AXIS);

        // The mirror and its centre
        circle(0, 0, R, 2, MIRROR_COLOR);
        circle(0, 0, 2, 2, MIRROR_COLOR, true);

        // The tangent line in P
        line(-R, R, -R, -R, 2, WALL_COLOR);

        drawP();
    }

    /**
     * drawP
     * Draws the entry point P(-R, 0).
     *
     * @name drawP
     * @function
     * @return {undefined}
     */
    function drawP() {
        circle(-R, 0, 2, 3, P_COLOR, true);
    }

    /**
     * showMessage
     * Shows a message below the buttons.
     *
     * @name showMessage
     * @function
     * @param {String} text The message.
     * @param {Boolean} isError Whether the message is an error.
     * @return {undefined}
     */
    function showMessage(text, isError) {
        message.textContent = text;
        message.className = "message" + (isError ? " error" : "");
    }

    /**
     * format
     * Formats an integer with narrow non-breaking spaces between thousands.
     *
     * @name format
     * @function
     * @param {Number} n The number.
     * @return {String} The formatted number.
     */
    function format(n) {
        return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    }

    /**
     * describe
     * Describes the computed path.
     *
     * @name describe
     * @function
     * @param {Object} angle The parsed angle.
     * @param {Object} path The analyzed path.
     * @return {String} The description.
     */
    function describe(angle, path) {
        var text = "θ = " + angle.value + "°: each chord spans " + (path.step / path.scale) + "°. "
          + "The ray gets back to P after " + format(path.reflections) + " reflection" + (path.reflections === 1 ? "" : "s")
          + " (" + format(path.segments) + " chords, " + format(path.turns) + " turn" + (path.turns === 1 ? "" : "s") + " around O).";

        if (path.segments > MAX_SEGMENTS) {
            text += " Only the first " + format(MAX_SEGMENTS) + " chords are drawn.";
        }

        return text;
    }

    /**
     * draw
     * Validates the angle and draws the two symmetric rays (θ and -θ).
     *
     * @name draw
     * @function
     * @return {undefined}
     */
    function draw() {
        stopAnimation();

        var angle = parseAngle(angleInput.value);
        if (angle.error) {
            showMessage(angle.error, true);
            angleInput.focus();
            return;
        }

        var path = analyze(angle)
          , rays = [1, -1].map(function (direction) {
                return points(path, direction, R);
            })
          , theta = angle.value * Math.PI / 180
          , total = rays[0].length - 1
          , duration = Math.min(2500, Math.max(400, total * 80))
          , drawn = 0
          , startTime = null
          ;

        lastAngle = angle.value;
        showMessage(describe(angle, path), false);

        // The incoming rays, ending in P
        [1, -1].forEach(function (direction) {
            line(
                -R - INCOMING_LENGTH * Math.cos(theta)
              , -direction * INCOMING_LENGTH * Math.sin(theta)
              , -R, 0, 2, LINE_COLOR
            );
        });

        function drawUntil(target) {
            if (target <= drawn) {
                return;
            }

            context.lineWidth = total > 5000 ? 0.5 : total > 1000 ? 1 : 2;
            context.strokeStyle = LINE_COLOR;
            rays.forEach(function (ray) {
                context.beginPath();
                context.moveTo(ray[drawn].x, ray[drawn].y);
                for (var i = drawn + 1; i <= target; ++i) {
                    context.lineTo(ray[i].x, ray[i].y);
                }
                context.stroke();
            });

            drawn = target;
            drawP();
        }

        function frame(time) {
            if (startTime === null) {
                startTime = time;
            }

            var progress = Math.min(1, (time - startTime) / duration);
            drawUntil(Math.ceil(progress * total));

            if (progress < 1) {
                animation.frame = root.requestAnimationFrame(frame);
            } else {
                animation = null;
            }
        }

        animation = {
            finish: function () { drawUntil(total); }
          , frame: root.requestAnimationFrame(frame)
        };
    }

    /**
     * download
     * Downloads the current drawing as a PNG image.
     *
     * @name download
     * @function
     * @return {undefined}
     */
    function download() {
        stopAnimation();

        var name = "circular-mirror" + (lastAngle === null ? "" : "-" + lastAngle + "deg") + ".png";

        canvas.toBlob(function (blob) {
            var url = URL.createObjectURL(blob)
              , link = document.createElement("a")
              ;

            link.href = url;
            link.download = name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        }, "image/png");
    }

    /**
     * handlers
     * Appends the DOM handlers.
     *
     * @name handlers
     * @function
     * @return {undefined}
     */
    function handlers() {
        document.getElementById("drawButton").addEventListener("click", draw);
        document.getElementById("downloadButton").addEventListener("click", download);
        document.getElementById("resetButton").addEventListener("click", function () {
            clear();
            showMessage("", false);
            angleInput.focus();
        });

        // Enter ==> Draw, Escape ==> Clear
        angleInput.addEventListener("keydown", function (e) {
            if (e.key === "Enter") {
                e.preventDefault();
                draw();
            } else if (e.key === "Escape") {
                document.getElementById("resetButton").click();
            }
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        canvas = document.getElementById("myCanvas");
        angleInput = document.getElementById("angleValue");
        message = document.getElementById("message");

        setup();
        clear();
        handlers();
        angleInput.focus();
    });
})(typeof window !== "undefined" ? window : this);
