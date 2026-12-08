/*
  YesWellness — 60s Motion-Designed Product Ad
  After Effects build script (ExtendScript)

  HOW TO RUN
  1. After Effects > Settings > Scripting & Expressions > enable
     "Allow Scripts to Write Files and Access Network".
  2. File > Scripts > Run Script File...  > pick this file.
  3. Open the comp "YesWellness_Ad_MASTER" and preview; it's also queued in the Render Queue.

  Edit the CONFIG block below (copy, colours, fonts, product image, music) before running.
  Everything is built with native AE tools (shape layers, text animators, expressions);
  optional third-party glow is used only if the plugin is installed.
*/

(function () {

    // ===================== CONFIG =====================
    var CFG = {
        brand: "YesWellness",
        brandLine: "Wellness, made simple.",
        productName: "Daily Balance",
        productSub: "Plant-powered daily wellness blend",
        problem: ["Tired?", "Stressed?", "Out of balance?"],
        problemSub: "Modern life takes a lot out of you.",
        solution: "There's a better way.",
        benefitsTitle: "WHY YOU'LL LOVE IT",
        // Placeholder claims - replace with your approved product claims
        benefits: [
            ["Natural Energy", "Steady focus all day, no crash"],
            ["Better Sleep", "Wind down and wake up refreshed"],
            ["Calm Mind", "Feel balanced, even on busy days"],
            ["Daily Immunity", "Everyday support from nature"]
        ],
        ingredientsTitle: "100% Natural\rIngredients",
        ingredients: ["Ashwagandha", "Turmeric", "Moringa", "Magnesium"],
        // Placeholder social proof - replace with real numbers / a real review
        proofNumber: 10000,
        proofLabel: "happy customers",
        quote: "“I finally feel like myself again.”",
        quoteBy: "- Verified customer",
        tagline: "Say YES to feeling good.",
        cta: "Shop Now",
        url: "www.yeswellness.com",

        productImage: "",   // optional: full path to a transparent PNG of the product, e.g. "~/Desktop/bottle.png"
        // Music: "Free as Can Be" - Magnus Ringblom (Epidemic Sound, 60s edit, WAV).
        // The script looks for it here first, then next to this .jsx, then in ~/Downloads,
        // and finally asks you to pick the file. Set to "" to build without music.
        music: "~/Desktop/ES_Free as Can Be - Magnus Ringblom (Version 3256bdfc) - fullmix_high_quality.wav",
        musicSearchPrefix: "ES_Free as Can Be",
        fontBold: "Poppins-Bold",       // PostScript names; falls back automatically if missing
        fontRegular: "Poppins-Regular",
        fallbackBold: "Arial-BoldMT",
        fallbackRegular: "ArialMT",
        useThirdPartyGlow: true,        // tries "Deep Glow" on the end-card logo, else native Glow
        outputPath: "~/Desktop/YesWellness_Ad.mp4",

        width: 1920,
        height: 1080,
        fps: 30
    };

    var C = {
        green: hex("1F4D3A"),
        greenDark: hex("143326"),
        sage: hex("A8C3A0"),
        sageLight: hex("DCE8D5"),
        cream: hex("F7F2E8"),
        peach: hex("F29E6D"),
        gold: hex("E8B04B"),
        ink: hex("2B3A33"),
        white: [1, 1, 1],
        black: [0, 0, 0]
    };

    var W = CFG.width, H = CFG.height;
    var FOLDER, PRODUCT_FOOTAGE = null;

    // ===================== UTILITIES =====================
    function hex(h) {
        return [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255];
    }

    function pickFont(name, fallback) {
        try {
            if (app.fonts && app.fonts.getFontsByPostScriptName) {
                var f = app.fonts.getFontsByPostScriptName(name);
                if (!f || f.length === 0) { return fallback; }
            }
        } catch (e) {}
        return name;
    }

    function ease(prop, inInf, outInf) {
        var t = prop.propertyValueType;
        for (var k = 1; k <= prop.numKeys; k++) {
            var n = 1;
            if (t === PropertyValueType.TwoD || t === PropertyValueType.ThreeD) { n = prop.keyValue(k).length; }
            var a = [], b = [];
            for (var i = 0; i < n; i++) { a.push(new KeyframeEase(0, inInf)); b.push(new KeyframeEase(0, outInf)); }
            try { prop.setTemporalEaseAtKey(k, a, b); } catch (e) {}
        }
    }

    // keys: [[time, value], ...]
    function anim(prop, keys, inInf, outInf) {
        for (var i = 0; i < keys.length; i++) { prop.setValueAtTime(keys[i][0], keys[i][1]); }
        ease(prop, inInf || 88, outInf || 25);
        return prop;
    }

    function mkComp(name, dur) {
        var c = app.project.items.addComp(name, W, H, 1, dur, CFG.fps);
        c.parentFolder = FOLDER;
        c.motionBlur = true;
        c.bgColor = C.cream;
        return c;
    }

    function bg(comp, c1, c2) {
        var s = comp.layers.addSolid(C.white, "BG", W, H, 1, comp.duration);
        s.property("ADBE Effect Parade").addProperty("ADBE Ramp");
        var r = s.property("ADBE Effect Parade").property(1);
        r.property("ADBE Ramp-0001").setValue([W / 2, H / 2]);
        r.property("ADBE Ramp-0002").setValue(c1);
        r.property("ADBE Ramp-0003").setValue([W / 2, H * 1.35]);
        r.property("ADBE Ramp-0004").setValue(c2);
        r.property("ADBE Ramp-0005").setValue(2); // radial
        s.locked = true;
        return s;
    }

    // ---- shape layer helpers (re-fetch after every addProperty to avoid invalid refs) ----
    function shape(comp, name, pos) {
        var l = comp.layers.addShape();
        l.name = name;
        if (pos) { l.transform.position.setValue(pos); }
        return l;
    }
    function newGroup(layer, name) {
        var g = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
        var idx = g.propertyIndex;
        var G = function () { return layer.property("ADBE Root Vectors Group").property(idx); };
        G().name = name;
        return G;
    }
    function addTo(G, matchName) {
        var v = G().property("ADBE Vectors Group");
        v.addProperty(matchName);
        v = G().property("ADBE Vectors Group");
        return v.property(v.numProperties);
    }
    function gXf(G) { return G().property("ADBE Vector Transform Group"); }

    function ellipseG(layer, name, size, color, pos, opacity) {
        var G = newGroup(layer, name);
        addTo(G, "ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue(size);
        if (color) { addTo(G, "ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color); }
        if (pos) { gXf(G).property("ADBE Vector Position").setValue(pos); }
        if (opacity !== undefined) { gXf(G).property("ADBE Vector Group Opacity").setValue(opacity); }
        return G;
    }
    function rectG(layer, name, size, radius, color, pos, opacity) {
        var G = newGroup(layer, name);
        var r = addTo(G, "ADBE Vector Shape - Rect");
        r.property("ADBE Vector Rect Size").setValue(size);
        r.property("ADBE Vector Rect Roundness").setValue(radius);
        if (color) { addTo(G, "ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color); }
        if (pos) { gXf(G).property("ADBE Vector Position").setValue(pos); }
        if (opacity !== undefined) { gXf(G).property("ADBE Vector Group Opacity").setValue(opacity); }
        return G;
    }
    function strokeOn(G, color, width) {
        var s = addTo(G, "ADBE Vector Graphic - Stroke");
        s.property("ADBE Vector Stroke Color").setValue(color);
        s.property("ADBE Vector Stroke Width").setValue(width);
        try { s.property("ADBE Vector Stroke Line Cap").setValue(2); } catch (e) {} // round cap
    }

    function blob(comp, color, size, pos, opacity, seed) {
        var l = shape(comp, "Blob", pos);
        ellipseG(l, "blob", size, color);
        try {
            var G = function () { return l.property("ADBE Root Vectors Group").property(1); };
            var wg = addTo(G, "ADBE Vector Filter - Roughen"); // Wiggle Paths
            wg.property("ADBE Vector Roughen Size").setValue(size[0] * 0.06);
            wg.property("ADBE Vector Roughen Detail").setValue(2);
            wg.property("ADBE Vector Roughen Points").setValue(2); // smooth
            wg.property("ADBE Vector Temporal Freq").setValue(0.4);
        } catch (e) {}
        l.transform.opacity.setValue(opacity);
        l.transform.position.expression = "seedRandom(" + (seed || 1) + ", true); wiggle(0.25, 50)";
        l.transform.rotation.expression = "time * " + (4 + (seed || 1) * 2);
        return l;
    }

    // ---- text helpers ----
    function text(comp, str, size, color, font, pos, just) {
        var l = comp.layers.addText(str);
        var sp = l.property("ADBE Text Properties").property("ADBE Text Document");
        var d = sp.value;
        d.fontSize = size;
        d.applyFill = true;
        d.fillColor = color;
        d.applyStroke = false;
        try { d.font = font; } catch (e) {}
        d.justification = just || ParagraphJustification.CENTER_JUSTIFY;
        d.tracking = 0;
        sp.setValue(d);
        var r = l.sourceRectAtTime(0, false);
        var ax = (just === ParagraphJustification.LEFT_JUSTIFY) ? r.left : r.left + r.width / 2;
        l.transform.anchorPoint.setValue([ax, r.top + r.height / 2]);
        l.transform.position.setValue(pos);
        return l;
    }

    // Cascading per-character reveal (Ramp Up selector + Offset sweep)
    function charReveal(l, t0, dur, yOff, blur) {
        var anims = l.property("ADBE Text Properties").property("ADBE Text Animators");
        var idx = anims.addProperty("ADBE Text Animator").propertyIndex;
        var A = function () { return l.property("ADBE Text Properties").property("ADBE Text Animators").property(idx); };
        A().name = "Reveal";
        A().property("ADBE Text Animator Properties").addProperty("ADBE Text Position 3D");
        A().property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity");
        if (blur) { A().property("ADBE Text Animator Properties").addProperty("ADBE Text Blur"); }
        A().property("ADBE Text Selectors").addProperty("ADBE Text Selector");
        var p = A().property("ADBE Text Animator Properties");
        p.property("ADBE Text Position 3D").setValue([0, (yOff === undefined ? 70 : yOff), 0]);
        p.property("ADBE Text Opacity").setValue(0);
        if (blur) { p.property("ADBE Text Blur").setValue([blur, blur]); }
        var sel = A().property("ADBE Text Selectors").property(1);
        try { sel.property("ADBE Text Range Advanced").property("ADBE Text Range Shape").setValue(2); } catch (e) {} // Ramp Up
        anim(sel.property("ADBE Text Percent Offset"), [[t0, -100], [t0 + dur, 100]], 75, 35);
        return l;
    }

    function trackIn(l, t0, dur, from) {
        var anims = l.property("ADBE Text Properties").property("ADBE Text Animators");
        var idx = anims.addProperty("ADBE Text Animator").propertyIndex;
        var A = function () { return l.property("ADBE Text Properties").property("ADBE Text Animators").property(idx); };
        A().name = "Tracking";
        A().property("ADBE Text Animator Properties").addProperty("ADBE Text Tracking Amount");
        anim(A().property("ADBE Text Animator Properties").property("ADBE Text Tracking Amount"),
            [[t0, from], [t0 + dur, 0]], 92, 20);
    }

    // ---- layer motion presets ----
    function popIn(l, t, dur, peak) {
        var s = l.transform.scale.value;
        var bx = s[0], by = s[1];
        var pk = (peak || 108) / 100;
        dur = dur || 0.6;
        anim(l.transform.scale, [[t, [0, 0]], [t + dur * 0.65, [bx * pk, by * pk]], [t + dur, [bx, by]]], 70, 40);
        anim(l.transform.opacity, [[t, 0], [t + dur * 0.3, l.transform.opacity.value || 100]]);
    }
    function slideIn(l, t, dur, dx, dy) {
        var p = l.transform.position.value;
        anim(l.transform.position, [[t, [p[0] + dx, p[1] + dy]], [t + dur, [p[0], p[1]]]]);
        anim(l.transform.opacity, [[t, 0], [t + dur * 0.5, 100]]);
    }
    function exitUp(l, t, dur) {
        var p = l.transform.position.valueAtTime(t, false);
        anim(l.transform.position, [[t, p], [t + dur, [p[0], p[1] - 60]]], 60, 70);
        anim(l.transform.opacity, [[t, 100], [t + dur, 0]], 60, 70);
    }
    function exitShrink(l, t, dur) {
        var s = l.transform.scale.valueAtTime(t, false);
        anim(l.transform.scale, [[t, s], [t + dur, [s[0] * 0.85, s[1] * 0.85]]], 60, 70);
        anim(l.transform.opacity, [[t, 100], [t + dur, 0]], 60, 70);
        l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2");
        anim(l.property("ADBE Effect Parade").property(l.property("ADBE Effect Parade").numProperties)
            .property("ADBE Gaussian Blur 2-0001"), [[t, 0], [t + dur, 30]], 60, 70);
    }
    function floatY(l, amp, speed) {
        l.transform.position.expression = "value + [0, Math.sin(time * " + (speed || 1.6) + ") * " + (amp || 12) + "]";
    }
    function shadow(l, op) {
        l.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
        var d = l.property("ADBE Effect Parade").property(l.property("ADBE Effect Parade").numProperties);
        d.property("ADBE Drop Shadow-0001").setValue(C.greenDark);
        d.property("ADBE Drop Shadow-0002").setValue(op || 60);
        d.property("ADBE Drop Shadow-0003").setValue(160);
        d.property("ADBE Drop Shadow-0004").setValue(30);
        d.property("ADBE Drop Shadow-0005").setValue(60);
    }

    // ---- product (PNG if supplied, otherwise a stylised bottle built from shapes) ----
    function product(comp, pos, scalePct) {
        var main;
        if (PRODUCT_FOOTAGE) {
            main = comp.layers.add(PRODUCT_FOOTAGE);
            main.name = "Product";
            var k = 620 / PRODUCT_FOOTAGE.height * 100 * (scalePct / 100);
            main.transform.position.setValue(pos);
            main.transform.scale.setValue([k, k]);
            shadow(main, 45);
            return main;
        }
        main = shape(comp, "Product Bottle", pos);
        rectG(main, "Highlight", [26, 360], 13, C.white, [-108, 60], 28);
        rectG(main, "Label", [300, 210], 0, C.cream, [0, 80]);
        rectG(main, "Cap", [196, 92], 18, C.gold, [0, -246]);
        rectG(main, "Neck", [170, 54], 6, C.greenDark, [0, -186]);
        rectG(main, "Body", [300, 460], 60, C.green, [0, 60]);
        ellipseG(main, "Shadow", [320, 46], C.black, [0, 318], 16);

        var t1 = text(comp, "YES", 78, C.green, FB, [pos[0], pos[1] + 50]);
        var t2 = text(comp, CFG.productName.toUpperCase(), 24, C.ink, FR, [pos[0], pos[1] + 112]);
        trackTo(t2, 120);
        t1.parent = main; t2.parent = main;
        main.transform.scale.setValue([scalePct, scalePct]);
        return main;
    }
    function trackTo(l, v) {
        var sp = l.property("ADBE Text Properties").property("ADBE Text Document");
        var d = sp.value; d.tracking = v; sp.setValue(d);
    }

    function sparkle(comp, pos, t, color, size) {
        var l = shape(comp, "Sparkle", pos);
        var G = newGroup(l, "s");
        var st = addTo(G, "ADBE Vector Shape - Star");
        st.property("ADBE Vector Star Type").setValue(1);
        st.property("ADBE Vector Star Points").setValue(4);
        st.property("ADBE Vector Star Outer Radius").setValue(size);
        st.property("ADBE Vector Star Inner Radius").setValue(size * 0.25);
        addTo(G, "ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color);
        anim(l.transform.scale, [[t, [0, 0]], [t + 0.35, [120, 120]], [t + 0.9, [0, 0]]], 70, 40);
        l.transform.rotation.expression = "time * 90";
        return l;
    }

    function enableMotionBlur(comp) {
        for (var i = 1; i <= comp.numLayers; i++) {
            var l = comp.layer(i);
            if (l.name !== "BG") { try { l.motionBlur = true; } catch (e) {} }
        }
    }

    var FB, FR;

    // ===================== SCENES =====================

    // 01 — Brand intro (6s)
    function sceneIntro() {
        var c = mkComp("01_Intro", 6);
        bg(c, C.cream, C.sageLight);
        popIn(blob(c, C.sage, [760, 760], [W * 0.14, H * 0.2], 55, 1), 0.0, 0.9);
        popIn(blob(c, C.peach, [540, 540], [W * 0.88, H * 0.8], 55, 2), 0.2, 0.9);
        popIn(blob(c, C.gold, [240, 240], [W * 0.8, H * 0.18], 50, 3), 0.4, 0.9);

        var ring = shape(c, "Ring", [W / 2, H / 2 - 200]);
        var G = newGroup(ring, "ring");
        addTo(G, "ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([170, 170]);
        strokeOn(G, C.green, 4);
        var tr = addTo(G, "ADBE Vector Filter - Trim");
        anim(tr.property("ADBE Vector Trim End"), [[0.3, 0], [1.8, 100]], 85, 30);
        ring.transform.rotation.expression = "time * 25";

        // leaf mark
        var leaf = shape(c, "Leaf Mark", [W / 2, H / 2 - 200]);
        var L1 = ellipseG(leaf, "leafR", [46, 100], C.sage, [26, 0]);
        gXf(L1).property("ADBE Vector Rotation").setValue(35);
        var L2 = ellipseG(leaf, "leafL", [46, 100], C.green, [-26, 0]);
        gXf(L2).property("ADBE Vector Rotation").setValue(-35);
        popIn(leaf, 0.8, 0.7, 115);

        var logo = text(c, CFG.brand, 150, C.green, FB, [W / 2, H / 2 - 10]);
        charReveal(logo, 1.0, 1.1, 90, 20);
        trackIn(logo, 1.0, 1.6, 60);

        var line = shape(c, "Underline", [W / 2, H / 2 + 80]);
        rectG(line, "bar", [380, 8], 4, C.peach);
        anim(line.transform.scale, [[1.7, [0, 100]], [2.4, [100, 100]]]);

        var sub = text(c, CFG.brandLine, 46, C.ink, FR, [W / 2, H / 2 + 150]);
        charReveal(sub, 2.1, 0.9, 30, 8);

        var all = [leaf, logo, line, sub];
        for (var i = 0; i < all.length; i++) { exitUp(all[i], 5.1 + i * 0.05, 0.5); }
        exitUp(ring, 5.1, 0.5);
        enableMotionBlur(c);
        return c;
    }

    // 02 — Problem (8s)
    function sceneProblem() {
        var c = mkComp("02_Problem", 8);
        bg(c, hex("2F3A35"), hex("161C19"));
        blob(c, C.green, [900, 900], [W * 0.2, H * 0.85], 35, 4);
        blob(c, C.greenDark, [700, 700], [W * 0.85, H * 0.15], 50, 5);

        var words = CFG.problem;
        for (var i = 0; i < words.length; i++) {
            var t0 = 0.3 + i * 1.75;
            var w = text(c, words[i], 170, C.cream, FB, [W / 2, H / 2 - 20]);
            charReveal(w, t0, 0.6, 80, 30);
            exitShrink(w, t0 + 1.35, 0.35);
        }
        var sub = text(c, CFG.problemSub, 40, C.sage, FR, [W / 2, H - 170]);
        charReveal(sub, 0.6, 1.0, 20, 6);
        exitUp(sub, 5.4, 0.4);

        var sol = text(c, CFG.solution, 130, C.peach, FB, [W / 2, H / 2 - 20]);
        charReveal(sol, 5.75, 0.9, 80, 20);
        trackIn(sol, 5.75, 1.6, 40);
        sparkle(c, [W / 2 + 560, H / 2 - 110], 6.3, C.gold, 34);
        sparkle(c, [W / 2 - 590, H / 2 + 70], 6.6, C.gold, 22);
        enableMotionBlur(c);
        return c;
    }

    // 03 — Product reveal (10s)
    function sceneReveal() {
        var c = mkComp("03_Product_Reveal", 10);
        bg(c, C.cream, C.sage);
        var px = W * 0.66, py = H * 0.52;

        var ped = shape(c, "Pedestal Circle", [px, py]);
        ellipseG(ped, "c", [680, 680], C.sageLight);
        popIn(ped, 0.2, 0.9, 110);

        var ring = shape(c, "Orbit Ring", [px, py]);
        var G = newGroup(ring, "r");
        addTo(G, "ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([820, 820]);
        strokeOn(G, C.peach, 4);
        var tr = addTo(G, "ADBE Vector Filter - Trim");
        anim(tr.property("ADBE Vector Trim End"), [[0.5, 0], [1.6, 70]]);
        tr.property("ADBE Vector Trim Offset").expression = "time * 40";

        var prod = product(c, [px, py], 100);
        anim(prod.transform.position, [[0.6, [px, py + 700]], [1.6, [px, py]]], 90, 20);
        anim(prod.transform.rotation, [[0.6, -12], [1.8, 0]], 85, 30);
        floatY(prod, 12, 1.5);

        sparkle(c, [px + 250, py - 260], 1.6, C.gold, 30);
        sparkle(c, [px - 290, py - 120], 1.9, C.peach, 22);
        sparkle(c, [px + 300, py + 190], 2.2, C.gold, 18);

        var tag = shape(c, "New Tag", [W * 0.27, H * 0.30]);
        rectG(tag, "pill", [150, 54], 27, C.peach);
        var tagT = text(c, "NEW", 28, C.cream, FB, [W * 0.27, H * 0.30]);
        tagT.parent = tag;
        popIn(tag, 1.8, 0.5);

        var name = text(c, CFG.productName, 120, C.green, FB, [W * 0.27, H * 0.43]);
        charReveal(name, 2.0, 1.0, 80, 20);
        var sub = text(c, CFG.productSub, 40, C.ink, FR, [W * 0.27, H * 0.53]);
        charReveal(sub, 2.6, 1.0, 30, 6);
        var by = text(c, "by " + CFG.brand, 34, C.peach, FB, [W * 0.27, H * 0.61]);
        slideIn(by, 3.2, 0.6, 0, 30);

        enableMotionBlur(c);
        return c;
    }

    // 04 — Benefits (16s)
    function sceneBenefits() {
        var c = mkComp("04_Benefits", 16);
        bg(c, C.cream, C.sageLight);
        blob(c, C.peach, [420, 420], [W * 0.08, H * 0.9], 35, 6);

        var px = W * 0.27, py = H * 0.53;
        var ped = shape(c, "Pedestal", [px, py]);
        ellipseG(ped, "c", [600, 600], C.sage, null, 60);
        popIn(ped, 0.1, 0.8);
        var prod = product(c, [px, py], 90);
        slideIn(prod, 0.2, 0.9, -500, 0);
        floatY(prod, 10, 1.4);

        var X = 1000;
        var title = text(c, CFG.benefitsTitle, 32, C.peach, FB, [X, 250], ParagraphJustification.LEFT_JUSTIFY);
        trackTo(title, 200);
        slideIn(title, 0.5, 0.6, 0, 20);

        var n = CFG.benefits.length, slot = 3.6;
        for (var i = 0; i < n; i++) {
            var t = 1.0 + i * slot;
            var num = text(c, "0" + (i + 1), 170, C.sage, FB, [X, 410], ParagraphJustification.LEFT_JUSTIFY);
            var head = text(c, CFG.benefits[i][0], 96, C.green, FB, [X, 560], ParagraphJustification.LEFT_JUSTIFY);
            var sub = text(c, CFG.benefits[i][1], 42, C.ink, FR, [X, 650], ParagraphJustification.LEFT_JUSTIFY);
            var bar = shape(c, "Bar " + (i + 1), [X, 720]);
            rectG(bar, "b", [140, 8], 4, C.peach, [70, 0]);

            charReveal(num, t, 0.6, 60, 20);
            charReveal(head, t + 0.15, 0.8, 70, 20);
            charReveal(sub, t + 0.45, 0.8, 25, 6);
            anim(bar.transform.scale, [[t + 0.5, [0, 100]], [t + 1.1, [100, 100]]]);

            if (i < n - 1) {
                var te = t + slot - 0.35;
                exitUp(num, te, 0.3); exitUp(head, te + 0.03, 0.3); exitUp(sub, te + 0.06, 0.3); exitUp(bar, te + 0.06, 0.3);
            }

            var dot = shape(c, "Dot " + (i + 1), [X + 10 + i * 40, 830]);
            ellipseG(dot, "d", [16, 16], C.green);
            dot.transform.opacity.setValue(25);
            var off = (i < n - 1) ? t + slot - 0.2 : 16;
            anim(dot.transform.opacity, [[t, 25], [t + 0.2, 100], [off, 100], [off + 0.2, 25]]);
            anim(dot.transform.scale, [[t, [100, 100]], [t + 0.2, [140, 140]], [off, [140, 140]], [off + 0.2, [100, 100]]]);
        }
        enableMotionBlur(c);
        return c;
    }

    // 05 — Natural ingredients (8s)
    function sceneIngredients() {
        var c = mkComp("05_Ingredients", 8);
        bg(c, C.green, C.greenDark);

        for (var i = 0; i < 8; i++) {
            var leaf = shape(c, "Leaf " + (i + 1), [W / 2, H / 2]);
            ellipseG(leaf, "leaf", [70, 150], (i % 2) ? C.sage : C.gold);
            var R = 380 + (i % 3) * 70;
            var ph = (i / 8 * Math.PI * 2).toFixed(3);
            leaf.transform.position.expression =
                "var a = time * 0.35 + " + ph + "; [" + W / 2 + " + " + R + " * Math.cos(a), " + H / 2 + " + " + (R * 0.62) + " * Math.sin(a)]";
            leaf.transform.rotation.expression = "time * 30 + " + (i * 45);
            leaf.transform.opacity.setValue(85);
            popIn(leaf, 0.1 + i * 0.08, 0.6, 120);
        }

        var title = text(c, CFG.ingredientsTitle, 120, C.cream, FB, [W / 2, H / 2]);
        charReveal(title, 0.5, 1.2, 80, 25);

        var spots = [[W * 0.2, H * 0.2], [W * 0.8, H * 0.2], [W * 0.2, H * 0.82], [W * 0.8, H * 0.82]];
        for (var j = 0; j < CFG.ingredients.length && j < 4; j++) {
            var chip = shape(c, "Chip " + (j + 1), spots[j]);
            rectG(chip, "pill", [380, 96], 48, C.cream);
            var ct = text(c, CFG.ingredients[j], 40, C.green, FB, spots[j]);
            ct.parent = chip;
            popIn(chip, 1.6 + j * 0.35, 0.6, 112);
            floatY(chip, 8, 1.2 + j * 0.2);
        }
        enableMotionBlur(c);
        return c;
    }

    // 06 — Social proof (6s)
    function sceneProof() {
        var c = mkComp("06_Social_Proof", 6);
        bg(c, C.cream, C.sageLight);
        blob(c, C.sage, [600, 600], [W * 0.1, H * 0.15], 40, 7);
        blob(c, C.peach, [450, 450], [W * 0.92, H * 0.85], 40, 8);

        var num = text(c, "00,000+", 200, C.green, FB, [W / 2, H * 0.33]);
        num.property("ADBE Text Properties").property("ADBE Text Document").expression =
            "var n = Math.round(linear(time, 0.4, 2.2, 0, " + CFG.proofNumber + "));\n" +
            "n.toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',') + '+'";
        popIn(num, 0.3, 0.6, 106);
        var lab = text(c, CFG.proofLabel, 54, C.ink, FR, [W / 2, H * 0.46]);
        charReveal(lab, 0.8, 0.8, 30, 6);

        for (var i = 0; i < 5; i++) {
            var s = shape(c, "Star " + (i + 1), [W / 2 + (i - 2) * 90, H * 0.58]);
            var G = newGroup(s, "star");
            var st = addTo(G, "ADBE Vector Shape - Star");
            st.property("ADBE Vector Star Type").setValue(1);
            st.property("ADBE Vector Star Points").setValue(5);
            st.property("ADBE Vector Star Outer Radius").setValue(36);
            st.property("ADBE Vector Star Inner Radius").setValue(16);
            addTo(G, "ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(C.gold);
            popIn(s, 1.4 + i * 0.12, 0.5, 130);
        }

        var q = text(c, CFG.quote, 58, C.green, FB, [W / 2, H * 0.73]);
        charReveal(q, 2.2, 1.2, 30, 10);
        var qb = text(c, CFG.quoteBy, 32, C.peach, FR, [W / 2, H * 0.81]);
        slideIn(qb, 3.2, 0.6, 0, 20);
        enableMotionBlur(c);
        return c;
    }

    // 07 — End card / CTA (6s)
    function sceneCTA() {
        var c = mkComp("07_CTA", 6);
        bg(c, C.green, C.greenDark);
        blob(c, C.sage, [700, 700], [W * 0.55, H * 1.1], 20, 9);
        blob(c, C.peach, [380, 380], [W * 0.92, H * 0.12], 35, 10);

        var px = W * 0.26, py = H * 0.54;
        var ped = shape(c, "Pedestal", [px, py]);
        ellipseG(ped, "c", [580, 580], C.cream, null, 95);
        popIn(ped, 0.0, 0.8);
        var prod = product(c, [px, py], 88);
        popIn(prod, 0.1, 0.8, 106);
        floatY(prod, 10, 1.5);

        var X = W * 0.64;
        var logo = text(c, CFG.brand, 140, C.cream, FB, [X, 360]);
        charReveal(logo, 0.4, 1.0, 70, 25);
        trackIn(logo, 0.4, 1.4, 50);
        if (CFG.useThirdPartyGlow) {
            var ok = false;
            try { logo.property("ADBE Effect Parade").addProperty("Deep Glow"); ok = true; } catch (e) {}
            if (!ok) {
                try {
                    logo.property("ADBE Effect Parade").addProperty("ADBE Glo2");
                    var g = logo.property("ADBE Effect Parade").property(1);
                    g.property("ADBE Glo2-0002").setValue(70);  // threshold
                    g.property("ADBE Glo2-0003").setValue(40);  // radius
                    g.property("ADBE Glo2-0004").setValue(0.4); // intensity
                } catch (e2) {}
            }
        }

        var tag = text(c, CFG.tagline, 58, C.peach, FB, [X, 480]);
        charReveal(tag, 1.1, 0.9, 40, 10);

        var btn = shape(c, "CTA Button", [X, 640]);
        rectG(btn, "btn", [440, 116], 58, C.peach);
        var bt = text(c, CFG.cta, 50, C.greenDark, FB, [X, 640]);
        bt.parent = btn;
        popIn(btn, 1.8, 0.6, 112);
        btn.transform.scale.expression = "var t = time - 3; t > 0 ? value + [1, 1] * 4 * Math.sin(t * 6) : value";

        var url = text(c, CFG.url, 38, C.cream, FR, [X, 770]);
        slideIn(url, 2.3, 0.6, 0, 20);
        enableMotionBlur(c);
        return c;
    }

    // ===================== MASTER =====================
    function wipe(master, t, color) {
        var l = shape(master, "Transition @" + t + "s", [W / 2, H / 2]);
        ellipseG(l, "iris", [2400, 2400], color);
        anim(l.transform.scale, [[t - 0.45, [0, 0]], [t, [100, 100]]], 85, 40);
        anim(l.transform.opacity, [[t, 100], [t + 0.35, 0]], 70, 40);
        l.inPoint = t - 0.45;
        l.outPoint = t + 0.4;
        l.motionBlur = true;
    }

    function findMusic() {
        var f = new File(CFG.music);
        if (f.exists) { return f; }
        var dirs = [];
        try { dirs.push(new File($.fileName).parent); } catch (e) {}
        dirs.push(new Folder("~/Downloads"));
        dirs.push(new Folder("~/Desktop"));
        for (var i = 0; i < dirs.length; i++) {
            if (!dirs[i] || !dirs[i].exists) { continue; }
            var hits = dirs[i].getFiles(function (x) {
                return (x instanceof File) && decodeURI(x.name).indexOf(CFG.musicSearchPrefix) === 0 &&
                       /\.(wav|mp3|aif|aiff|m4a)$/i.test(x.name);
            });
            if (hits && hits.length) { return hits[0]; }
        }
        var picked = File.openDialog("Select the music track for the YesWellness ad (Cancel = no music)");
        return picked || null;
    }

    function build() {
        FB = pickFont(CFG.fontBold, CFG.fallbackBold);
        FR = pickFont(CFG.fontRegular, CFG.fallbackRegular);
        FOLDER = app.project.items.addFolder("YesWellness_Ad");

        if (CFG.productImage) {
            var pf = new File(CFG.productImage);
            if (pf.exists) {
                PRODUCT_FOOTAGE = app.project.importFile(new ImportOptions(pf));
                PRODUCT_FOOTAGE.parentFolder = FOLDER;
            }
        }

        var scenes = [sceneIntro(), sceneProblem(), sceneReveal(), sceneBenefits(),
                      sceneIngredients(), sceneProof(), sceneCTA()];

        var master = app.project.items.addComp("YesWellness_Ad_MASTER", W, H, 1, 60, CFG.fps);
        master.parentFolder = FOLDER;
        master.motionBlur = true;

        if (CFG.music) {
            var mf = findMusic();
            if (mf) {
                var mi = app.project.importFile(new ImportOptions(mf));
                mi.parentFolder = FOLDER;
                var ml = master.layers.add(mi);
                ml.name = "Music";
                anim(ml.property("ADBE Audio Group").property("ADBE Audio Levels"),
                    [[0, [-30, -30]], [1, [0, 0]], [57.5, [0, 0]], [60, [-60, -60]]], 50, 50);
            }
        }

        var t = 0, cuts = [];
        for (var i = 0; i < scenes.length; i++) {
            var l = master.layers.add(scenes[i]);
            l.startTime = t;
            l.motionBlur = true;
            t += scenes[i].duration;
            if (i < scenes.length - 1) { cuts.push(t); }
        }
        var wipeColors = [C.peach, C.green, C.sage, C.green, C.peach, C.green];
        for (var j = 0; j < cuts.length; j++) { wipe(master, cuts[j], wipeColors[j % wipeColors.length]); }

        // finishing: subtle grain + final fade
        var adj = master.layers.addSolid(C.white, "Finish (grain)", W, H, 1, 60);
        adj.adjustmentLayer = true;
        adj.property("ADBE Effect Parade").addProperty("ADBE Noise");
        adj.property("ADBE Effect Parade").property(1).property("ADBE Noise-0001").setValue(2.5);
        var fade = master.layers.addSolid(C.black, "Fade out", W, H, 1, 60);
        anim(fade.transform.opacity, [[59.2, 0], [60, 100]], 50, 50);

        var rq = app.project.renderQueue.items.add(master);
        var om = rq.outputModule(1);
        try { om.applyTemplate("H.264 - Match Render Settings - 15 Mbps"); } catch (e) {}
        try { om.file = new File(CFG.outputPath); } catch (e3) {}

        master.openInViewer();
        return master;
    }

    app.beginUndoGroup("Build YesWellness Ad");
    try {
        build();
        alert("YesWellness ad built.\nOpen 'YesWellness_Ad_MASTER' to preview, then hit Render in the Render Queue.");
    } catch (err) {
        alert("Build error on line " + err.line + ":\n" + err.toString());
    }
    app.endUndoGroup();

})();
