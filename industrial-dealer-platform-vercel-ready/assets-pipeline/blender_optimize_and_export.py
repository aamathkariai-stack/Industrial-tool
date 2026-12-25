"""
Blender Headless Optimization & Draco GLB Export Script
-------------------------------------------------------
Validates semantic component node names, optionally decimates high-poly meshes,
applies transforms (scale = 1.0), and exports a web-ready glTF Binary (.glb).

Usage:
  blender --background --python assets-pipeline/blender_optimize_and_export.py -- \
    --input path/to/model.obj \
    --output path/to/model.glb \
    --decimate-ratio 0.65 \
    --require-node CMP-SPINDLE-BT40
"""

import argparse
import os
import sys


def parse_args() -> argparse.Namespace:
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []

    parser = argparse.ArgumentParser(description="Optimize and export GLB for web viewer")
    parser.add_argument("--input", required=True, help="Source .obj/.fbx/.gltf/.blend path")
    parser.add_argument("--output", required=True, help="Target .glb output path")
    parser.add_argument("--decimate-ratio", type=float, default=1.0, help="Decimation ratio (0.1 - 1.0)")
    parser.add_argument("--require-node", action="append", default=[], help="Required semantic node ID")
    return parser.parse_args(argv)


def main() -> None:
    try:
        import bpy  # type: ignore
    except ImportError:
        print("ERROR: Must be executed inside Blender (`blender --background --python ...`).")
        sys.exit(2)

    args = parse_args()
    ext = os.path.splitext(args.input)[1].lower()

    bpy.ops.wm.read_factory_settings(use_empty=True)

    if ext == ".blend":
        bpy.ops.wm.open_mainfile(filepath=args.input)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=args.input)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=args.input)
    elif ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=args.input)
    else:
        raise ValueError(f"Unsupported input format: {ext}")

    existing_names = {obj.name for obj in bpy.data.objects}
    missing = [node for node in args.require_node if node not in existing_names]
    if missing:
        print(f"ERROR: Missing required semantic component nodes: {missing}")
        sys.exit(1)

    for obj in bpy.data.objects:
        if obj.type != "MESH":
            continue
        bpy.context.view_layer.objects.active = obj
        obj.select_set(True)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

        if 0.05 < args.decimate_ratio < 1.0:
            mod = obj.modifiers.new(name="WebDecimate", type="DECIMATE")
            mod.ratio = args.decimate_ratio
            bpy.ops.object.modifier_apply(modifier=mod.name)

        obj.select_set(False)

    os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=args.output,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    print(f"SUCCESS: Exported optimized Draco GLB to {args.output}")


if __name__ == "__main__":
    main()
