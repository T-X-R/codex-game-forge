using Unity.Burst;
using Unity.Entities;

/// <summary>Adds two energy per update invocation as defined in docs/unity-contract.md.</summary>
/// <example>Add Energy to an entity in a World running SimulationSystemGroup.</example>
[BurstCompile]
[UpdateInGroup(typeof(SimulationSystemGroup))]
public partial struct EnergyRechargeSystem : ISystem
{
    [BurstCompile]
    public void OnUpdate(ref SystemState state)
    {
        state.Dependency = new RechargeJob().ScheduleParallel(state.Dependency);
    }

    [BurstCompile]
    private partial struct RechargeJob : IJobEntity
    {
        private const int RechargeAmount = 2;

        private void Execute(ref Energy energy)
        {
            int maximum = energy.Maximum < 0 ? 0 : energy.Maximum;
            int current = energy.Current < 0 ? 0 :
                energy.Current > maximum ? maximum : energy.Current;
            int remaining = maximum - current;

            energy.Maximum = maximum;
            // The increment never exceeds remaining capacity, even at Int32.MaxValue.
            energy.Current = current + (remaining < RechargeAmount ? remaining : RechargeAmount);
        }
    }
}
