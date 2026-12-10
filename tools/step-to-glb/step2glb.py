#!/usr/bin/env python3
"""STEP -> GLB with OpenCASCADE, keeping the assembly tree, names and colors.
Also writes <output>.parts.csv (leaf parts counted from the CAD tree) and
<output>.report.json (time, memory, sizes, parts that got no geometry)."""
import argparse, collections, csv, json, re, os, sys, time

from OCP.BRep import BRep_Builder, BRep_Tool
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.IFSelect import IFSelect_RetDone
from OCP.Message import Message_ProgressRange
from OCP.RWGltf import RWGltf_CafWriter
from OCP.RWMesh import RWMesh_CoordinateSystem, RWMesh_NameFormat
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TopAbs import TopAbs_FACE
from OCP.TopExp import TopExp_Explorer
from OCP.TopLoc import TopLoc_Location
from OCP.TDataStd import TDataStd_Name
from OCP.TCollection import TCollection_AsciiString, TCollection_ExtendedString
from OCP.TColStd import TColStd_IndexedDataMapOfStringString
from OCP.TDF import TDF_Label, TDF_LabelSequence
from OCP.TDocStd import TDocStd_Document
from OCP.TopoDS import TopoDS, TopoDS_Compound
from OCP.XCAFDoc import XCAFDoc_DocumentTool, XCAFDoc_ShapeTool


def windows_peak_bytes():
    import ctypes
    from ctypes import wintypes

    class Counters(ctypes.Structure):  # PROCESS_MEMORY_COUNTERS
        _fields_ = [("cb", wintypes.DWORD), ("PageFaultCount", wintypes.DWORD)] + [
            (n, ctypes.c_size_t) for n in (
                "PeakWorkingSetSize", "WorkingSetSize", "QuotaPeakPagedPoolUsage",
                "QuotaPagedPoolUsage", "QuotaPeakNonPagedPoolUsage",
                "QuotaNonPagedPoolUsage", "PagefileUsage", "PeakPagefileUsage")]

    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel32.GetCurrentProcess.restype = wintypes.HANDLE
    kernel32.K32GetProcessMemoryInfo.argtypes = [
        wintypes.HANDLE, ctypes.POINTER(Counters), wintypes.DWORD]
    counters = Counters(cb=ctypes.sizeof(Counters))
    if not kernel32.K32GetProcessMemoryInfo(
            kernel32.GetCurrentProcess(), ctypes.byref(counters), counters.cb):
        raise ctypes.WinError(ctypes.get_last_error())
    return counters.PeakWorkingSetSize


def peak_mb():
    if sys.platform == "win32":
        return round(windows_peak_bytes() / 1024**2)
    import resource
    peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    return round(peak / (1024 * 1024 if sys.platform == "darwin" else 1024))


def step(name, started):
    print(f"[{name}] {time.time() - started:.1f}s, peak {peak_mb()} MB", flush=True)


def label_name(label):
    attr = TDataStd_Name()
    if label.FindAttribute(TDataStd_Name.GetID_s(), attr):
        return attr.Get().ToExtString().strip()
    return ""

def has_triangles(shape):
    faces = TopExp_Explorer(shape, TopAbs_FACE)
    while faces.More():
        face = TopoDS.Face_s(faces.Current())
        if BRep_Tool.Triangulation_s(face, TopLoc_Location()) is not None:
            return True
        faces.Next()
    return False

def walk(label, path, cache, parts):
    """Collect every leaf part occurrence under an assembly label."""
    target = label
    if XCAFDoc_ShapeTool.IsReference_s(label):
        target = TDF_Label()
        XCAFDoc_ShapeTool.GetReferredShape_s(label, target)
    name = label_name(target) or label_name(label)
    if XCAFDoc_ShapeTool.IsAssembly_s(target):
        children = TDF_LabelSequence()
        XCAFDoc_ShapeTool.GetComponents_s(target, children, False)
        for i in range(1, children.Length() + 1):
            walk(children.Value(i), path + [name], cache, parts)
        return
    shape = XCAFDoc_ShapeTool.GetShape_s(target)
    key = shape.__hash__()
    if key not in cache:
        cache[key] = has_triangles(shape)
    row = parts[name or "(unnamed)"]
    row["qty"] += 1
    row["no_geometry"] += not cache[key]
    row["path"] = row["path"] or " / ".join(path)

def main():
    p = argparse.ArgumentParser()
    p.add_argument("input")
    p.add_argument("output")
    p.add_argument("--linear", type=float, default=0.2, help="max deviation, mm")
    p.add_argument("--angular", type=float, default=0.5, help="max angle, radians")
    a = p.parse_args()
    t0 = time.time()

    doc = TDocStd_Document(TCollection_ExtendedString("doc"))
    reader = STEPCAFControl_Reader()
    reader.SetNameMode(True)
    reader.SetColorMode(True)
    if reader.ReadFile(a.input) != IFSelect_RetDone:
        sys.exit("STEP read failed")
    step("read", t0)
    if not reader.Transfer(doc):
        sys.exit("STEP transfer failed")
    step("transfer", t0)

    shapes = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
    roots = TDF_LabelSequence()
    shapes.GetFreeShapes(roots)
    compound, builder = TopoDS_Compound(), BRep_Builder()
    builder.MakeCompound(compound)
    for i in range(1, roots.Length() + 1):
        builder.Add(compound, shapes.GetShape_s(roots.Value(i)))
    BRepMesh_IncrementalMesh(compound, a.linear, False, a.angular, True)
    step("mesh", t0)

    writer = RWGltf_CafWriter(TCollection_AsciiString(a.output), True)
    conv = writer.ChangeCoordinateSystemConverter()
    conv.SetInputLengthUnit(0.001)  # STEP is read in mm, glTF is in metres
    conv.SetInputCoordinateSystem(RWMesh_CoordinateSystem.RWMesh_CoordinateSystem_Zup)
    writer.SetMergeFaces(True)  # one primitive per color, not per CAD face
    writer.SetNodeNameFormat(RWMesh_NameFormat.RWMesh_NameFormat_InstanceOrProduct)
    writer.SetMeshNameFormat(RWMesh_NameFormat.RWMesh_NameFormat_Product)
    if not writer.Perform(doc, TColStd_IndexedDataMapOfStringString(), Message_ProgressRange()):
        sys.exit("GLB write failed")
    step("write", t0)

    parts = collections.defaultdict(lambda: {"qty": 0, "no_geometry": 0, "path": ""})
    cache = {}
    for i in range(1, roots.Length() + 1):
        walk(roots.Value(i), [], cache, parts)
    with open(a.output + ".parts.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["name", "qty", "no_geometry", "example_path"])
        for name in sorted(parts):
            r = parts[name]
            w.writerow([name, r["qty"], r["no_geometry"], r["path"]])
    total = sum(r["qty"] for r in parts.values())
    empty = sum(r["no_geometry"] for r in parts.values())
    generic = sum(r["qty"] for n, r in parts.items()
                  if re.fullmatch(r"(?i)(=>\[.*|solid|compound|body\d*|\(unnamed\))", n))

    report = {"part_occurrences": total, "distinct_names": len(parts),
              "occurrences_without_geometry": empty,
              "occurrences_with_generic_name": generic,
              "input_mb": round(os.path.getsize(a.input) / 1e6, 1),
              "output_mb": round(os.path.getsize(a.output) / 1e6, 1),
              "seconds": round(time.time() - t0, 1), "peak_mb": peak_mb(),
              "linear_mm": a.linear, "angular_rad": a.angular}
    print(json.dumps(report))
    with open(a.output + ".report.json", "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)


if __name__ == "__main__":
    main()
