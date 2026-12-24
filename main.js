import * as d3 from "d3";


const height = "90vh"
const viewBoxWidth = 900;
const viewBoxHeight = 600;

const svg = d3.select("#svg-container").append("svg")
    .attr("height", height)
    .attr("xmlns", "http://www.w3.org/2000/svg")
    .attr("class", "d-block")
    .style("width", "auto")
    .style("height", "auto")
    .style("max-height", "90dvh")
    .attr("viewBox", [0, 0, viewBoxWidth, viewBoxHeight]);

const defs = svg.append("defs");

const arrow = defs.append("marker")
    .attr("id", "arrow")
    .attr("viewBox", "0 0 10 10")
    .attr("refX", 5)
    .attr("refY", 5)
    .attr("markerWidth", 6)
    .attr("markerHeight", 6)
    .attr("orient", "auto-start-reverse");
arrow.append("path")
    .attr("d", "M 0 0 L 10 5 L 0 10 z");

function resetData() {
    return [
        [
            { circle: "preposterous", color: "red", filled: false, rank: 0, cx: 0, cy: 0, rx: 78, ry: 272, label: "Preposterous", desc: "Impossible &mdash; will not happen", content: "" },
            { circle: "possible", color: "currentColor", filled: false, rank: 1, cx: 0, cy: 0, rx: 54, ry: 198, label: "Possible", desc: "Future &mdash; might happen", content: "" },
            { circle: "plausible", color: "dimgray", filled: true, rank: 2, cx: 10, cy: 0, rx: 38, ry: 120, label: "Plausible", desc: "Current &mdash; could happen", content: "" },
            { circle: "probable", color: "deepskyblue", filled: true, rank: 4, cx: 8, cy: 0, rx: 18, ry: 42, label: "Probable", desc: "Trending &mdash; likely to happen", content: "" },
            { circle: "projected", color: "dodgerblue", filled: true, rank: 3, cx: 8, cy: 0, rx: 4, ry: 4, label: "Projected", desc: "Default/extrapolated &mdash; what will happen", content: "" },
            { circle: "preferable", color: "limegreen", filled: true, rank: 5, cx: 6, cy: 119, rx: 18, ry: 120, label: "Preferable", desc: "Ideal &mdash; want to happen/should happen", content: "" },
        ],
        [{ circle: "potential", color: "color-mix(in srgb, currentColor 30%, #808080)", label: "Potential", desc: "Everything beyond the present moment" }]
    ]
}

const ellipsesOffset = { x: 540, y: viewBoxHeight / 2 };
const centerPoint = { x: 20, y: viewBoxHeight / 2 };
const descBoxHeight = 72;
const labelSize = 16;
const labelDescMargins = (viewBoxHeight - 6 * (descBoxHeight + labelSize + 0.5 * labelSize)) / 2;

const axes = svg.append("g")
    .attr("class", "axes")

const paths = svg.append("g")
    .attr("class", "paths");

const ellipses = svg.append("g")
    .attr("class", "ellipses")
    .attr("transform", `translate(${ellipsesOffset.x},${ellipsesOffset.y})`);

// now axis
const nowAxis = axes.append("g")
    .attr("class", "now-axis")
nowAxis.append("line")
    .attr("x1", centerPoint.x)
    .attr("y1", 120)
    .attr("x2", centerPoint.x)
    .attr("y2", 480)
    .attr("stroke", "currentColor")
    .attr("stroke-width", 1.5)
    .attr("stroke-dasharray", "8 6");
nowAxis.append("text")
    .attr("class", "now-text")
    .attr("x", centerPoint.x)
    .attr("y", 200)
    .attr("fill", "currentColor")
    .attr("filter", "url(#invert-bg)")
    .attr("text-anchor", "middle")
    .attr("dominant-baseline", "middle")
    .text("Now");

axes.selectAll(".now-axis").each(function () {
    const padX = 3;
    const padY = 5;
    const g = d3.select(this);
    const text = g.select("text");
    const bbox = text.node().getBBox();
    g.insert("rect", "text")
        .attr("x", bbox.x - padX)
        .attr("y", bbox.y - padY)
        .attr("width", bbox.width + padX * 2)
        .attr("height", bbox.height + padY * 2)
        .attr("rx", 3)
        .style("fill", "var(--bs-body-bg, #ffffff)");
});

// future axis
const futureAxis = axes.append("g")
    .attr("class", "future-axis");
futureAxis.append("line")
    .attr("x1", centerPoint.x)
    .attr("y1", 120)
    .attr("x2", ellipsesOffset.x / 2)
    .attr("y2", 120)
    .attr("stroke", "currentColor")
    .attr("stroke-width", 2)
    .attr("marker-end", "url(#arrow)");

futureAxis.append("text")
    .attr("x", (centerPoint.x + ellipsesOffset.x / 2) / 2)
    .attr("y", 100)
    .attr("text-anchor", "middle")
    .attr("dominant-baseline", "middle")
    .text("Time");


function getLineY1(d) {
    if (d.rank < 3) {
        return d.cy - d.ry + 30;
    } else if (d.rank === 3) {
        return 0
    } else if (d.rank === 4) {
        return d.cy + d.ry - 15;
    } else {
        return d.cy + 10;
    }
}

function getY2(rank) {
    return -centerPoint.y + labelDescMargins + (rank * (labelSize + descBoxHeight + 0.5 * labelSize));
}

function getPotentialXBound(y) {
    const largestCircle = data.find(d => d.rank === 5);
    const x1 = centerPoint.x;
    const y1 = centerPoint.y;
    const x2 = largestCircle.cx + ellipsesOffset.x;
    const y2 = largestCircle.cy + largestCircle.ry + ellipsesOffset.y;
    const b = ellipsesOffset.y;
    const m = (y1 - y2) / (x1 - x2);
    const x = (y - b) / m;
    return x;
}

function updatePotential(data) {
    const g = axes.selectAll("g.potential-group")
        .data(data)
        .join(
            enter => {
                const potentialGroup = enter.append("g").attr("class", "potential-group");
                potentialGroup.append("text")
                    .attr("name", d => d.circle)
                    .attr("class", "potential-label")
                    .attr("text-anchor", "start")
                    .attr("dominant-baseline", "middle")
                    .attr("fill", d => d.color)
                    .attr("font-size", labelSize);
                const potentialBox = potentialGroup.append("foreignObject")
                    .attr("class", "potential-box");
                potentialBox.append("xhtml:div")
                    .attr("name", d => d.circle)
                    .attr("class", "potential-div")
                    .style("color", d => d.color)
                    .style("font-size", "12px")
                    .style("line-height", 1.3)
                    .style("height", "100%")
                    .style("display", "flex")
                    .style("align-items", "flex-start")
                    .style("justify-content", "flex-start");
                return potentialGroup;
            },
        );

    const potentialX = centerPoint.x + 20;
    const potentialLabelY = centerPoint.y + 100;
    g.select("text.potential-label")
        .attr("x", potentialX)
        .attr("y", potentialLabelY)
        .text(d => d.label || "");

    // description
    const potentialBoxY = potentialLabelY + 0.5 * labelSize
    g.select("foreignObject.potential-box")
        .attr("x", potentialX)
        .attr("y", potentialBoxY)
        .attr("width", getPotentialXBound(potentialBoxY) - potentialX - 10)
        .attr("height", descBoxHeight * 1.5);

    g.select("div.potential-div")
        .html(d => d.desc || "");
}

function updateRegions(data) {
    const regions = ellipses.selectAll("g.region")
        .data(data, d => d.circle)
        .join(
            enter => {
                const g = enter.append("g").attr("class", "region");
                g.append("ellipse")
                    .attr("name", d => d.circle)
                    .attr("stroke", d => d.color)
                    .attr("stroke-width", 2)
                    .attr("stroke-dasharray", "10 6")
                    .attr("fill", d => d.filled ? d.color : "none")
                    .attr("fill-opacity", d => d.filled ? 0.9 : 0);

                const labelGroup = g.append("g").attr("class", "label-group");
                labelGroup.append("line")
                    .attr("class", "labelLine")
                    .attr("stroke", d => d.color)
                    .attr("stroke-width", 2);
                labelGroup.append("text")
                    .attr("class", "label")
                    .attr("text-anchor", "start")
                    .attr("dominant-baseline", "central")
                    .attr("fill", d => d.color)
                    .attr("font-size", labelSize);

                const descBox = labelGroup.append("foreignObject")
                    .attr("class", "desc-box");
                descBox.append("xhtml:div")
                    .attr("class", "desc-div")
                    .style("color", d => d.color)
                    .style("font-size", "12px")
                    .style("line-height", 1.3)
                    .style("height", "100%")
                    .style("display", "flex")
                    .style("align-items", "flex-start")
                    .style("justify-content", "flex-start");
                return g;
            },
        );
    regions.select("ellipse")
        .attr("cx", d => d.cx)
        .attr("cy", d => d.cy)
        .attr("rx", d => d.rx)
        .attr("ry", d => d.ry);

    regions.select("line.labelLine")
        .attr("x1", d => d.cx)
        .attr("y1", d => getLineY1(d))
        .attr("x2", 120)
        .attr("y2", d => getY2(d.rank));

    regions.select("text.label")
        .attr("x", 130)
        .attr("y", d => getY2(d.rank))
        .html(d => d.label || "");

    regions.select("foreignObject.desc-box")
        .attr("x", 130)
        .attr("y", d => getY2(d.rank) + 0.5 * labelSize)
        .attr("width", viewBoxWidth - (ellipsesOffset.x + 130))
        .attr("height", descBoxHeight);

    regions.select("div.desc-div")
        .html(d => d.desc || "");

    const pathGroups = paths.selectAll("g.pathgroup")
        .data(data, d => d.circle)
        .join(enter => {
            const lines = enter.append("g").attr("class", "pathgroup");
            const line1 = lines.append("line")
                .attr("class", "toppath")
                .attr("name", d => d.circle)
                .attr("x1", centerPoint.x)
                .attr("y1", centerPoint.y)
                .attr("stroke", d => d.color)
                .attr("stroke-width", 1.5)
                .attr("stroke-dasharray", "10 6");
            const line2 = lines.append("line")
                .attr("class", "bottompath")
                .attr("name", d => d.circle)
                .attr("x1", centerPoint.x)
                .attr("y1", centerPoint.y)
                .attr("stroke", d => d.color)
                .attr("stroke-width", 1.5)
                .attr("stroke-dasharray", "10 6");
            return lines;
        },
        );

    pathGroups.select("line.toppath")
        .attr("x2", d => d.cx + ellipsesOffset.x - 2)
        .attr("y2", d => (d.cy - d.ry - 1) + ellipsesOffset.y);
    pathGroups.select("line.bottompath")
        .attr("x2", d => d.cx + ellipsesOffset.x - 2)
        .attr("y2", d => (d.cy + d.ry + 1) + ellipsesOffset.y);

}

let [data, potentialData] = resetData();
updateRegions(data);
updatePotential(potentialData);


function reset() {
    [data, potentialData] = resetData();
    updateRegions(data);
    updatePotential(potentialData);

    let completeData = data.concat(potentialData);
    d3.selectAll('input[type="text"][id$="-label"]')
        .data(completeData, function (d) {
            return d ? d.circle : this.id.replace(/-label$/, "");
        }).property("value", d => d.label);
    d3.selectAll("textarea")
        .data(completeData, function (d) {
            return d ? d.circle : this.id.replace(/-text$/, "");
        }).property("value", d => d.desc);
}

function save(filename) {
    const svgNode = d3.select("svg").node();
    const svgCloned = svgNode.cloneNode(true);//.node();
    const styleProperties = [
        "background-color", "border", "color", "display", "dominant-baseline", 
        "fill", "fill-opacity", "fill-rule", "font-family", "font-size", 
        "font-style", "font-weight", "line-height", "margin", "opacity", 
        "padding", "stroke", "stroke-dasharray", "stroke-linecap", 
        "stroke-linejoin", "stroke-opacity", "stroke-width", "text-align", 
        "text-anchor", "visibility", "white-space", "word-wrap"
    ];

    const elements = [svgNode, ...svgNode.querySelectorAll("*")];
    const clonedElements = [svgCloned, ...svgCloned.querySelectorAll("*")];

    elements.forEach((e, i) => {
        const computedStyle = window.getComputedStyle(e);
        const clonedElement = clonedElements[i];

        styleProperties.forEach(property => {
            const value = computedStyle.getPropertyValue(property);
            if (value && value !== "normal" && value !== "none") {
                clonedElement.style.setProperty(property, value);
            }
        });

        if (computedStyle.fill === "currentColor" || e.getAttribute("fill") === "currentColor") {
            clonedElement.style.fill = computedStyle.color;
        }
        if (computedStyle.stroke === "currentColor" || e.getAttribute("stroke") === "currentColor") {
            clonedElement.style.stroke = computedStyle.color;
        }
    });

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgCloned);
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    d3.select("body")
        .append("a")
        .attr("href", url)
        .attr("download", filename)
        .node()
        .click();

    URL.revokeObjectURL(url);
}

d3.selectAll('input[type="text"][id$="-label"]')
    .on("input", function (event) {
        const circle = event.target.id.replace(/-label$/, "");
        const value = event.target.value;
        if (circle === "potential") {
            potentialData[0].label = value;
            updatePotential(potentialData);
        } else {
            const region = data.find(d => d.circle === circle);
            if (region) {
                region.label = value;
                updateRegions(data);
            }
        }
    });

d3.selectAll("textarea")
    .on("input", function (event) {
        const circle = event.target.id.replace(/-text$/, "");
        const value = event.target.value;
        if (circle === "potential") {
            potentialData[0].desc = value;
            updatePotential(potentialData);
        } else {
            const region = data.find(d => d.circle === circle);
            if (region) {
                region.desc = value;
                updateRegions(data);
            }
        }
    });

d3.select('button[id="reset-btn"]')
    .on("click", function (event) {
        reset();
    });

d3.select('button[id="save-btn"]')
    .on("click", function (event) {
        save("cone.svg");
    });

reset();