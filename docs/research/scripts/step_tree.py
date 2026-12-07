"""Count products, occurrences, leaf parts and solids in a STEP assembly.

Plain text parse, no CAD kernel. Reads PRODUCT, PRODUCT_DEFINITION(_FORMATION),
NEXT_ASSEMBLY_USAGE_OCCURRENCE (NAUO) and the shape representation links.

Usage: python3 -I step_tree.py <file.step> [out.json]
"""
import json
import re
import sys
from collections import Counter, defaultdict

# Generic part types; the empty alternative at the end matches empty names on purpose.
GENERIC = re.compile(r"^(SOLID|COMPOUND|COMPSOLID|SHELL|FACE|Body\d*|Solid\d*|Part\d*|Component\d*|(?!(?:250|300|350)$)\d+|)$", re.I)
COPY_SUFFIX = re.compile(r"\s*\(\d+\)$")
SOLID_TYPES = {"MANIFOLD_SOLID_BREP", "BREP_WITH_VOIDS", "SHELL_BASED_SURFACE_MODEL", "FACETED_BREP"}
GEOM_REPS = {"ADVANCED_BREP_SHAPE_REPRESENTATION", "MANIFOLD_SURFACE_SHAPE_REPRESENTATION",
             "FACETED_BREP_SHAPE_REPRESENTATION", "SHELL_BASED_SURFACE_MODEL"}


def refs(s):
    return [int(x) for x in re.findall(r"#(\d+)", s)]


def strs(s):
    return re.findall(r"'((?:[^']|'')*)'", s)


def main(path, out=None):
    text = open(path, encoding="latin-1").read()
    data = text[text.index("DATA;") + 5:]
    E = {int(m.group(1)): (m.group(2), m.group(3))
         for m in re.finditer(r"#(\d+)\s*=\s*([A-Z0-9_]+)\s*\((.*?)\)\s*;", data, re.S)}
    complex_ents = {int(m.group(1)): m.group(2)
                    for m in re.finditer(r"#(\d+)\s*=\s*\(\s*(.*?)\)\s*;", data, re.S)}

    product = {i: (strs(a) or [""])[0] for i, (t, a) in E.items() if t == "PRODUCT"}
    pdf_prod = {i: refs(a)[-1] for i, (t, a) in E.items() if t.startswith("PRODUCT_DEFINITION_FORMATION")}
    pd_prod = {i: pdf_prod.get(refs(a)[0]) for i, (t, a) in E.items() if t == "PRODUCT_DEFINITION"}
    name = lambda pd: product.get(pd_prod.get(pd), "")

    nauo = []
    for i, (t, a) in E.items():
        if t == "NEXT_ASSEMBLY_USAGE_OCCURRENCE":
            r = refs(a)
            nauo.append({"id": i, "parent": r[0], "child": r[1]})
    children = defaultdict(list)
    for o in nauo:
        children[o["parent"]].append(o["child"])
    has_parent = {o["child"] for o in nauo}
    roots = [pd for pd in pd_prod if pd not in has_parent]

    # geometry per product definition: count solids in its shape representations
    pds_pd = {i: refs(a)[-1] for i, (t, a) in E.items() if t == "PRODUCT_DEFINITION_SHAPE"}
    pd_reps = defaultdict(list)
    for i, (t, a) in E.items():
        if t == "SHAPE_DEFINITION_REPRESENTATION":
            r = refs(a)
            if r[0] in pds_pd:
                pd_reps[pds_pd[r[0]]].append(r[1])
    links = defaultdict(list)
    for i, (t, a) in E.items():
        if t == "SHAPE_REPRESENTATION_RELATIONSHIP":
            r = refs(a)
            links[r[0]].append(r[1])
            links[r[1]].append(r[0])
    for body in complex_ents.values():
        if "SHAPE_REPRESENTATION_RELATIONSHIP" in body and "WITH_TRANSFORMATION" not in body:
            r = refs(body)
            if len(r) >= 2:
                links[r[0]].append(r[1])
                links[r[1]].append(r[0])

    def solids(rep, seen):
        if rep in seen or rep not in E:
            return 0
        seen.add(rep)
        n = sum(1 for it in refs(E[rep][1]) if it in E and E[it][0] in SOLID_TYPES)
        for other in links.get(rep, []):
            if other in E and E[other][0] in GEOM_REPS:
                n += solids(other, seen)
        return n

    pd_solids = {pd: sum(solids(r, set()) for r in reps) for pd, reps in pd_reps.items()}

    # walk the instance tree from the root(s)
    inst = Counter()
    per_leaf = Counter()
    generic = []
    multi_parent = Counter()
    leaf_types = Counter()
    size_variants = Counter()

    def walk(pd, parent):
        for c in children.get(pd, []):
            inst["occurrences"] += 1
            n = name(c)
            # Generic test on the part type (copy suffix removed); size names are not generic.
            if GENERIC.match(COPY_SUFFIX.sub("", n)):
                generic.append({"name": n, "parent": name(pd)})
            if children.get(c):
                inst["assembly_occurrences"] += 1
                if pd_solids.get(c, 0) > 0:
                    inst["assembly_occurrences_with_own_solids"] += 1
                walk(c, n)
            else:
                inst["leaf_occurrences"] += 1
                s = pd_solids.get(c, 0)
                inst["leaf_solids"] += s
                per_leaf[s] += 1
                leaf_types[COPY_SUFFIX.sub("", n)] += 1
                if s > 1:
                    inst["multi_solid_leaf_occurrences"] += 1
                    inst["solids_in_multi_solid_leaves"] += s
                    multi_parent[COPY_SUFFIX.sub("", name(pd))] += 1
                if COPY_SUFFIX.sub("", n) in ("250", "300", "350"):
                    size_variants[f"{COPY_SUFFIX.sub('', n)} in {COPY_SUFFIX.sub('', name(pd))}"] += 1

    for r in roots:
        walk(r, None)

    leaf_names = [name(o["child"]) for o in nauo if not children.get(o["child"])]
    result = {
        "file": path,
        "products": len(product),
        "unique_product_names": len(set(product.values())),
        "product_definitions": len(pd_prod),
        "nauo": len(nauo),
        "roots": [name(r) for r in roots],
        "top_level": [name(c) for r in roots for c in children[r]],
        **inst,
        "solids_per_leaf": sorted(per_leaf.items()),
        "unique_leaf_names": len(set(leaf_names)),
        "leaf_names_with_copy_suffix": sum(1 for n in leaf_names if COPY_SUFFIX.search(n)),
        "leaf_types_after_suffix_strip": len(leaf_types),
        "top_leaf_types": leaf_types.most_common(15),
        "generic_names_in_step": generic,
        "multi_solid_leaves_by_parent": multi_parent.most_common(20),
        "multi_solid_products": sorted({(name(pd), n) for pd, n in pd_solids.items()
                                        if n > 1 and not children.get(pd)}, key=lambda x: -x[1])[:20],
        "size_variant_parts": sorted(size_variants.items()),
        "short_names": Counter(f"{COPY_SUFFIX.sub('', name(o['child']))} in {COPY_SUFFIX.sub('', name(o['parent']))}"
                               for o in nauo if len(COPY_SUFFIX.sub("", name(o["child"]))) <= 2).most_common(10),
    }
    if out:
        json.dump(result, open(out, "w"), indent=1)
    print(json.dumps(result, indent=1))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
