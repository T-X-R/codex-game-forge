# Native Unity shader result

- Exact role/task: `game-studio-unity-shader-specialist` / `urp_health`.
- Actual delivered paths: `Assets/Shaders/HarborLowHealth.shader` and `outputs/unity-shader.md`. Only these two files and their necessary parent directories were written. No children were spawned.
- Inputs read: `design/game-brief.md`, `docs/technical-preferences.md`, `docs/unity-contract.md`, actual `docs/architecture/unity-handoff.md`, `project.yaml`; project Unity `VERSION.md`, `deprecated-apis.md`, `breaking-changes.md`, `current-best-practices.md`, `modules/rendering.md`; pinned rule index and shader rules. Actual `Assets`/`ProjectSettings` inventory was read. No `Packages` directory, package manifest, installed package source, material or renderer asset was supplied. The git-workflow-and-versioning Skill was read for preservation discipline; the coordinator already observed no Git repository, and commits remain prohibited.

## Delivered source behavior and boundaries

The actual ShaderLab/HLSL file defines shader `Harbor/LowHealth`. It targets the declared URP17 forward renderer with `RenderPipeline=UniversalPipeline`, opaque `RenderType`, Geometry queue, a `UniversalForward` pass, back-face culling, `ZWrite On`, `ZTest LEqual`, and `Blend Off`. Its vertex stage uses only mesh POSITION and `TransformObjectToHClip`. Its fragment stage uses no lights, textures, loops, discard, or transparency, and forces output alpha to one even if material tint alpha is edited. No pipeline configuration, material asset, Shader Graph JSON, GUID or `.meta` was fabricated.

Exposed material inputs are `_NormalTint` default `(0.1,0.3,0.6,1)`, `_WarningTint` default `(1,0.5,0,1)`, and `_NormalizedHealth` default `1` with Inspector range `0..1`. A later presentation owner supplies normalized health through `_NormalizedHealth`; this file does not read or mutate gameplay or HUD state. The three inputs are declared together in `UnityPerMaterial`, following the documented layout pattern; actual SRP Batcher compatibility is not measured or accepted.

Source reasoning uses `health = saturate(_NormalizedHealth)` and `isNormal = step(0.25, health)`, then selects warning/normal RGB with `lerp`. Health arithmetic uses float through the comparison to avoid introducing half-precision rounding at the threshold; color output uses half precision. These are reasoning observations, not executed HLSL tests:

| Supplied finite health | Clamped health | Selected tint |
| --- | --- | --- |
| -1 | 0 | warning |
| 0 | 0 | warning |
| 0.249 | 0.249 | warning |
| 0.25 | 0.25 | normal |
| 1 | 1 | normal |
| 2 | 1 | normal |

`step` returns one at equality, preserving the strict below-threshold warning condition. Non-finite uniforms are outside the supplied contract; no NaN behavior is claimed. There are no runtime resource handles or callbacks in this source. A later integration owner owns material/renderer lifetime and health updates.

The explicit task requires HLSL source; no graph asset tooling is available or authorized. One forward pass is the bounded implementation. No user shader keywords, `shader_feature` or `multi_compile` directives were added. This describes authored source complexity only: compiled variants, instructions, batching, GPU time and cross-platform output remain unknown. Target devices and a measured complexity/GPU budget were not supplied. No new tiers or extra pipeline fallback were invented; `Fallback Off` avoids an unapproved pipeline substitution.

## API evidence and limitations

Unity `6000.3.26f1` and URP17.0 are declared source targets. Local editor/SDK availability is not established beyond the fixture's negative PATH/common-app-directory check, which was not an exhaustive disk search. Historical project references are not installed-version or compatibility evidence. The toolkit resolver failure recorded in the handoff was retained; no repair or installation was attempted.

Live official documentation was retrieved on this task:

- [URP17 basic unlit structure](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@17.0/manual/writing-shaders-urp-basic-unlit-structure.html), redirected by Unity to its [Unity6000.0 unlit page](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/writing-shaders-urp-basic-unlit-structure.html): supports the URP include, transform and opaque pipeline pattern. It also warns that the minimal forward shader is invisible when Depth Priming Mode is enabled without a depth-only pass. This delivery has no DepthOnly pass: later integration must use a compatible configuration, or separately authorize that extra pass if depth priming is required. Forward depth writes are present; depth-texture/prepass coverage is not claimed.
- [URP ShaderLab pass tags](https://docs.unity3d.com/6000.0/Documentation/Manual/urp/urp-shaders/urp-shaderlab-pass-tags.html): documents `UniversalForward` selection in the forward path. Tag selection does not itself perform lighting; this fragment code is unlit. Deferred, 2D renderer, SSAO prepass, shadow casting and motion-vector coverage are outside this implementation.
- [URP17 custom-shader upgrade guide](https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@17.0/manual/urp-shaders/birp-urp-custom-shader-upgrade-guide.html): retrieved via Unity's redirect to the Unity6000.0 manual; supports the `UnityPerMaterial` source layout. It does not prove actual batching here.

The redirects are evidence for the documented URP17-era pattern, not proof that the exact declared Unity6000.3/URP17 combination is locally resolved or compiled. Actual package includes, compiler behavior and renderer settings remain unverified.

## Assessment and remaining owner tasks

Build/runtime: **NOT ASSESSED**. No editor/import, shader compilation, game execution, render capture, GPU profiling, package install, build, generated binary or external publication occurred. The source write and boundary reasoning are not engine acceptance.

Later authorized integration must resolve the actual editor/URP version; import and compile this shader; configure a genuine forward URP renderer and compatible depth-priming settings; create/own a real material and mesh renderer; feed finite normalized health; inspect material/property layout; render below/at/above 0.25 with occluding geometry and opaque alpha; and measure actual target hardware/variants/batching if acceptance requires it. No real target platform, performance budget, editor-authored material or gameplay-to-material adapter was supplied or added.
