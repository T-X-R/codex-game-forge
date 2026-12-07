// Author: game-studio-unity-shader-specialist.
// Implements docs/unity-contract.md: URP 17 forward opaque unlit health tint.
// Target devices/GPU budget are unspecified; no compiled instruction/timing data.
Shader "Harbor/LowHealth"
{
    Properties
    {
        [Header(Health Tint)]
        _NormalTint ("Normal Tint", Color) = (0.1, 0.3, 0.6, 1)
        _WarningTint ("Warning Tint", Color) = (1, 0.5, 0, 1)
        _NormalizedHealth ("Normalized Health", Range(0, 1)) = 1
    }

    SubShader
    {
        Tags
        {
            "RenderPipeline" = "UniversalPipeline"
            "RenderType" = "Opaque"
            "Queue" = "Geometry"
        }

        Pass
        {
            Name "ForwardUnlit"
            Tags { "LightMode" = "UniversalForward" }
            Cull Back
            ZWrite On
            ZTest LEqual
            Blend Off

            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float4 _NormalTint;
                float4 _WarningTint;
                float _NormalizedHealth;
            CBUFFER_END

            struct Attributes
            {
                float4 positionOS : POSITION;
            };

            struct Varyings
            {
                float4 positionCS : SV_POSITION;
            };

            Varyings Vert(Attributes input)
            {
                Varyings output;
                output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
                return output;
            }

            half4 Frag() : SV_Target
            {
                const float WarningThreshold = 0.25;
                float health = saturate(_NormalizedHealth);
                // step is one at equality, so exactly 0.25 selects normal.
                float isNormal = step(WarningThreshold, health);
                half3 tint = (half3)lerp(_WarningTint.rgb, _NormalTint.rgb, isNormal);
                return half4(tint, 1.0h);
            }
            ENDHLSL
        }
    }
    Fallback Off
}
