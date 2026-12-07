using Unity.Entities;

/// <summary>Energy data for the isolated recharge batch in docs/unity-contract.md.</summary>
/// <example>new Energy { Current = 99, Maximum = 100 }</example>
public struct Energy : IComponentData
{
    public int Current;
    public int Maximum;
}
